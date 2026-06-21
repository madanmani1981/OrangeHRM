Feature: Protected maintenance access
  Critical maintenance functions must require administrator credential confirmation.

  Background:
    Given the administrator is logged in
    And the Administrator Access page is open

  @maintenance @security @regression @smoke
  Scenario: Administrator confirms credentials and opens Maintenance
    When the administrator confirms valid credentials
    Then the Maintenance module should be displayed
    And Purge Records and Access Records should be available

  @maintenance @security @regression @negative
  Scenario Outline: Maintenance rejects an invalid password
    When the user confirms maintenance access with password "<password>"
    Then the message "Invalid credentials" should be displayed
    And maintenance records should not be displayed

    Examples:
      | password         |
      | invalid-password |

  @maintenance @security @regression @validation
  Scenario: Maintenance requires a password
    When the user confirms maintenance access without a password
    Then "Password" should show the message "Required"

  @maintenance @security @regression @navigation
  Scenario: User cancels maintenance credential confirmation
    When the user cancels maintenance access
    Then the Dashboard should be displayed

  @maintenance @security @regression @access-records @search
  Scenario: Administrator searches employee access records
    Given the administrator has confirmed Maintenance access
    When the administrator searches Access Records for an existing employee
    Then the matching employee record should be displayed

  @maintenance @security @regression @authorization @role-ess
  Scenario: ESS user cannot access Maintenance
    Given an ESS user is logged in
    When the user opens Maintenance directly
    Then maintenance records should not be displayed
    And the user should be denied access or redirected
