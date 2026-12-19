package com.miniwalletapp.contacts

import org.junit.Assert.assertEquals
import org.junit.Test

class ContactsMapperTest {

    @Test
    fun normalizesPhoneNumberToDigitsAndPlus() {
        assertEquals("+525512345678", ContactsMapper.normalizePhoneNumber("+52 (55) 1234-5678"))
    }

    @Test
    fun usesUnknownWhenNameIsNull() {
        val contacts = ContactsMapper.toContacts(sequenceOf(PhoneRow("1", null, "5512345678")))

        assertEquals(listOf(ContactEntry("1", "Unknown", "5512345678")), contacts)
    }

    @Test
    fun skipsRowsWithoutPhoneNumber() {
        val contacts = ContactsMapper.toContacts(sequenceOf(PhoneRow("1", "Ana", null)))

        assertEquals(emptyList<ContactEntry>(), contacts)
    }

    @Test
    fun keepsFirstPhoneNumberPerContact() {
        val contacts = ContactsMapper.toContacts(
            sequenceOf(PhoneRow("1", "Ana", "5512345678"), PhoneRow("1", "Ana", "5587654321"))
        )

        assertEquals(listOf(ContactEntry("1", "Ana", "5512345678")), contacts)
    }

    @Test
    fun limitsResultToOneHundredContacts() {
        val rows = (1..150).asSequence().map { PhoneRow(it.toString(), "Contact $it", "55000000$it") }

        assertEquals(100, ContactsMapper.toContacts(rows).size)
    }
}
