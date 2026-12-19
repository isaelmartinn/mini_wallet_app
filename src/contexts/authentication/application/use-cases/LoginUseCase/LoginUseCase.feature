Feature: Log in
  The identifier is an email or a +52 phone number. The auth service decides whether
  the user is known.

  Scenario: Log in with a known email
    Given the auth service knows the user "Juan Pérez" with the identifier "juan@example.com"
    When the user logs in with "juan@example.com"
    Then the login succeeds for "Juan Pérez"

  Scenario: Send the identifier without surrounding spaces
    Given the auth service knows the user "Juan Pérez" with the identifier "+523314530322"
    When the user logs in with "  +523314530322  "
    Then the auth service receives the identifier "+523314530322"

  Scenario Outline: Reject an identifier that is not valid without calling the auth service
    When the user logs in with "<identifier>"
    Then the login fails with the message "<message>"
    And the auth service is not called

    Examples:
      | identifier | message                                          |
      |            | Este campo es requerido                          |
      | invalid    | El formato del email no es válido                |
      | +52331     | El teléfono debe tener 10 dígitos después de +52 |

  Scenario: Show the credentials error for an unknown user
    Given the auth service does not know the user
    When the user logs in with "nadie@example.com"
    Then the login fails because the credentials are invalid

  Scenario: Show the connection error when the auth service cannot be reached
    Given the auth service cannot be reached
    When the user logs in with "juan@example.com"
    Then the login fails because the connection failed
