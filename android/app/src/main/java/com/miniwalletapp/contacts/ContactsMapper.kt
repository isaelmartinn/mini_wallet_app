package com.miniwalletapp.contacts

internal data class PhoneRow(val contactId: String, val name: String?, val number: String?)

internal data class ContactEntry(val id: String, val name: String, val phoneNumber: String)

internal object ContactsMapper {
    private const val MAX_CONTACTS = 100

    fun toContacts(rows: Sequence<PhoneRow>): List<ContactEntry> {
        val contacts = LinkedHashMap<String, ContactEntry>()
        for (row in rows) {
            if (contacts.size >= MAX_CONTACTS) break
            val number = row.number.orEmpty()
            if (number.isNotEmpty() && !contacts.containsKey(row.contactId)) {
                contacts[row.contactId] = ContactEntry(row.contactId, row.name ?: "Unknown", normalizePhoneNumber(number))
            }
        }
        return contacts.values.toList()
    }

    fun normalizePhoneNumber(rawNumber: String): String = rawNumber.replace(Regex("[^0-9+]"), "")
}
