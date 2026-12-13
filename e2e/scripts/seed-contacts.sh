#!/usr/bin/env bash
set -euo pipefail

SEED_NAME="Ana Seed"
SEED_FIRST="Ana"
SEED_LAST="Seed"
SEED_PHONE="+525500000001"

seed_android() {
  local existing raw_id
  existing=$(adb shell "content query --uri content://com.android.contacts/data --projection data1 --where \"data1='${SEED_NAME}'\"" || true)

  if [[ "${existing}" == *"data1=${SEED_NAME}"* ]]; then
    echo "Seed contact already present on the emulator"
    return 0
  fi

  adb shell "content insert --uri content://com.android.contacts/raw_contacts --bind account_name:s:null --bind account_type:s:null" > /dev/null
  raw_id=$(adb shell "content query --uri content://com.android.contacts/raw_contacts --projection _id --sort '_id DESC LIMIT 1'" | grep -o '_id=[0-9]*' | cut -d= -f2)

  adb shell "content insert --uri content://com.android.contacts/data --bind raw_contact_id:i:${raw_id} --bind mimetype:s:vnd.android.cursor.item/name --bind data1:s:'${SEED_NAME}'" > /dev/null
  adb shell "content insert --uri content://com.android.contacts/data --bind raw_contact_id:i:${raw_id} --bind mimetype:s:vnd.android.cursor.item/phone_v2 --bind data1:s:${SEED_PHONE} --bind data2:i:2" > /dev/null

  echo "Seed contact added to the emulator"
}

insert_ios_contact() {
  python3 - "$1" "${SEED_FIRST}" "${SEED_LAST}" "${SEED_PHONE}" <<'PY'
import sqlite3
import sys
import time
import uuid

CORE_DATA_EPOCH_OFFSET = 978307200
MOBILE_LABEL = '_$!<Mobile>!$_'
PHONE_PROPERTY = 3

db_path, first, last, phone = sys.argv[1:5]
db = sqlite3.connect(db_path, isolation_level=None)
db.create_function('ab_update_value_from_trigger', 3, lambda value, column, rowid: value)
now = int(time.time()) - CORE_DATA_EPOCH_OFFSET

db.execute('BEGIN')
person_id = db.execute(
    'INSERT INTO ABPerson (First, Last, Kind, StoreID, CreationDate, ModificationDate, guid) '
    'VALUES (?, ?, 0, (SELECT MIN(ROWID) FROM ABStore), ?, ?, ?)',
    (first, last, now, now, str(uuid.uuid4()).upper()),
).lastrowid
label_id = db.execute('SELECT ROWID FROM ABMultiValueLabel WHERE value = ?', (MOBILE_LABEL,)).fetchone()[0]
db.execute(
    'INSERT INTO ABMultiValue (record_id, property, identifier, label, value, guid) VALUES (?, ?, -1, ?, ?, ?)',
    (person_id, PHONE_PROPERTY, label_id, phone, str(uuid.uuid4()).upper()),
)
db.execute('COMMIT')
PY
}

seed_ios() {
  local udid db
  udid="${1:-$(xcrun simctl list devices booted | grep -oE '[0-9A-F-]{36}' | head -1)}"
  if [[ -z "${udid}" ]]; then
    echo "No booted simulator found. Pass the simulator UDID." >&2
    exit 1
  fi
  db="${HOME}/Library/Developer/CoreSimulator/Devices/${udid}/data/Library/AddressBook/AddressBook.sqlitedb"

  if [[ -n "$(sqlite3 "${db}" "SELECT 1 FROM ABPerson WHERE First='${SEED_FIRST}' AND Last='${SEED_LAST}' LIMIT 1")" ]]; then
    echo "Seed contact already present on the simulator"
    return 0
  fi

  xcrun simctl shutdown "${udid}"
  insert_ios_contact "${db}"
  xcrun simctl boot "${udid}"

  echo "Seed contact added to the simulator"
}

case "${1:-}" in
  android) seed_android ;;
  ios) seed_ios "${2:-}" ;;
  *)
    echo "Usage: $0 android | ios [udid]" >&2
    exit 1
    ;;
esac
