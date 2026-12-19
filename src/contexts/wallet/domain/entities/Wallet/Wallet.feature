Feature: Wallet balance and transactions
  The balance never goes below zero, and each transaction is recorded once.

  Scenario: Debit part of the balance
    Given a wallet with a balance of 500 pesos
    When 200 pesos are debited from the wallet
    Then the wallet balance is 300 pesos

  Scenario: Debit the whole balance
    Given a wallet with a balance of 500 pesos
    When 500 pesos are debited from the wallet
    Then the wallet balance is 0 pesos

  Scenario Outline: Reject a debit above the balance
    Given a wallet with a balance of 500 pesos
    When <amount> pesos are debited from the wallet
    Then the debit is rejected because the balance is insufficient
    And the wallet balance is 500 pesos

    Examples:
      | amount |
      | 501    |
      | 1000   |

  Scenario: Place a new transaction first
    Given a wallet that already has the transaction "TXN-1"
    When the transaction "TXN-2" is added to the wallet
    Then the wallet transactions are "TXN-2, TXN-1"

  Scenario: Ignore a transaction id that is already recorded
    Given a wallet that already has the transaction "TXN-1"
    When the transaction "TXN-1" is added to the wallet
    Then the wallet transactions are "TXN-1"
