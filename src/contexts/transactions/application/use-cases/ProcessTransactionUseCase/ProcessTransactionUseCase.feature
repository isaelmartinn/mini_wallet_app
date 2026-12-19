Feature: Send money
  A transfer needs a recipient and a balance that covers it. The bank confirms or
  rejects the transfer, and the wallet is debited only after a confirmation.

  Background:
    Given the wallet holds 500 pesos

  Scenario: Reject a transfer without a recipient
    When the user sends 100 pesos without a recipient
    Then the transfer fails because the recipient is required
    And no transfer reaches the bank

  Scenario: Reject a transfer above the balance
    When the user sends 600 pesos to "Juan Pérez"
    Then the transfer fails because the balance is insufficient
    And no transfer reaches the bank

  Scenario: Debit the wallet once after the bank confirms the transfer
    Given the bank confirms the transfer with the id "TXN-123"
    When the user sends 100 pesos to "Juan Pérez"
    Then the transfer succeeds with the receipt "TXN-123"
    And the wallet is debited 100 pesos once

  Scenario Outline: Keep the wallet unchanged when the bank rejects the transfer
    Given the bank fails the transfer with "<errorType>"
    When the user sends 100 pesos to "Juan Pérez"
    Then the transfer fails with the error "<errorType>"
    And the wallet is not debited

    Examples:
      | errorType          |
      | INSUFFICIENT_FUNDS |
      | NETWORK_ERROR      |
      | TIMEOUT            |
      | UNKNOWN            |
