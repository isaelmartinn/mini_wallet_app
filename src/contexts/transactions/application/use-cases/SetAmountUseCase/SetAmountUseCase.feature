Feature: Set the transfer amount
  The amount is typed as decimal text, read into cents without floats, and checked
  against the wallet balance.

  Background:
    Given the wallet has 500 pesos available

  Scenario Outline: Read a typed amount as cents
    When the user types the amount "<text>"
    Then the amount is <cents> cents

    Examples:
      | text    | cents |
      | 100     | 10000 |
      | 99.5    | 9950  |
      | 0.01    | 1     |
      | 250.75  | 25075 |

  Scenario Outline: Reject a typed amount that is not valid
    When the user types the amount "<text>"
    Then the amount is rejected as not valid

    Examples:
      | text    |
      | 100.555 |
      | abc     |
      | 1.2.3   |

  Scenario: Reject a typed amount above the balance
    When the user types the amount "600"
    Then the amount is rejected because the balance is insufficient
