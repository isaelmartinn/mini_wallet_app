Feature: Transaction validation
  A transfer needs a positive amount that the wallet balance covers, and a recipient.

  Scenario Outline: Reject an amount that is not positive
    Given a wallet balance of 500 pesos
    When the user enters an amount of <amount> pesos
    Then the transaction is rejected because the amount is invalid

    Examples:
      | amount |
      | 0      |
      | -50    |

  Scenario Outline: Accept an amount the balance covers
    Given a wallet balance of 500 pesos
    When the user enters an amount of <amount> pesos
    Then the transaction amount is accepted

    Examples:
      | amount |
      | 1      |
      | 500    |

  Scenario: Reject an amount above the transfer limit
    Given a wallet balance of 20000 pesos
    When the user enters an amount of 12001 pesos
    Then the transaction is rejected because the amount exceeds the transfer limit

  Scenario: Reject an amount above the balance
    Given a wallet balance of 500 pesos
    When the user enters an amount of 600 pesos
    Then the transaction is rejected because the balance is insufficient

  Scenario: Reject a recipient without a name
    When the user enters the recipient name "" and account "1234567890"
    Then the recipient is rejected because the name is required

  Scenario: Accept an amount equal to the transfer limit
    Given a wallet balance of 20000 pesos
    When the user enters an amount of 12000 pesos
    Then the transaction amount is accepted

  Scenario: Check the transfer limit before the balance
    Given a wallet balance of 500 pesos
    When the user enters an amount of 12001 pesos
    Then the transaction is rejected because the amount exceeds the transfer limit

  Scenario: Reject a recipient without an account
    When the user enters the recipient name "Juan Pérez" and account ""
    Then the recipient is rejected because the account is required

  Scenario: Reject a recipient name shorter than three characters
    When the user enters the recipient name "Al" and account "1234567890"
    Then the recipient is rejected because the name is too short

  Scenario: Reject an account that is not ten digits
    When the user enters the recipient name "Juan Pérez" and account "123456789"
    Then the recipient is rejected because the account is invalid

  Scenario: Accept an account written with spaces
    When the user enters the recipient name "Juan Pérez" and account "55 1234 5678"
    Then the recipient is accepted
