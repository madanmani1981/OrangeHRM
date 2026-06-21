Feature: Authentication and session security
  OrangeHRM must authenticate users and protect access to business data.

  Background:
    Given the OrangeHRM login page is open

  @authentication @regression @smoke
  Scenario: User signs in and signs out successfully
    When the user signs in with valid credentials
    Then the Dashboard should be displayed
    When the user signs out
    Then the login page should be displayed
    And a protected page should redirect to login

  @authentication @regression @negative
  Scenario Outline: Login rejects invalid credentials
    When the user signs in with username "<username>" and password "<password>"
    Then the message "Invalid credentials" should be displayed
    And the user should remain on the login page

    Examples:
      | username     | password         |
      | unknown-user | admin123         |
      | Admin        | invalid-password |
      | unknown-user | invalid-password |

  @authentication @regression @validation
  Scenario Outline: Login requires both credentials
    When the user signs in with username "<username>" and password "<password>"
    Then "<field>" should show the message "Required"

    Examples:
      | username | password | field    |
      |          | admin123 | Username |
      | Admin    |          | Password |

  @authentication @regression @password-reset
  Scenario: User requests and cancels password reset
    When the user opens Forgot your password
    And submits the request without a username
    Then Username should show the message "Required"
    When the user cancels the request
    Then the login page should be displayed

  @authentication @regression @session @security
  Scenario: Logged-out browser history does not restore protected content
    Given the user has signed in and signed out
    When the user navigates back in browser history
    Then protected content should not be displayed
    And the login page should be displayed

