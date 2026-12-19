Feature: Record a debit in the wallet
  A debit lowers the balance and is kept only when the API records it.

  Background:
    Given the wallet starts with 1000 pesos

  Scenario: Keep the debit when the API records it
    Given the API records debits
    When the user records a debit of 100 pesos with the id "TXN-1"
    Then the recording succeeds
    And the balance of the wallet is 900 pesos
    And the wallet history is "TXN-1"

  Scenario: Keep the wallet unchanged when the API fails
    Given the API fails to record debits
    When the user records a debit of 100 pesos with the id "TXN-1"
    Then the recording fails because the connection failed
    And the balance of the wallet is 1000 pesos
    And the wallet history is ""

  Scenario: Reject a debit above the balance without calling the API
    Given the API records debits
    When the user records a debit of 1500 pesos with the id "TXN-1"
    Then the recording fails because the balance is insufficient
    And the API is not called
    And the balance of the wallet is 1000 pesos
