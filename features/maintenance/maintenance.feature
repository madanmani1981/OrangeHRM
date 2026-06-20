@maintenance @security @regression
Feature: Protected maintenance access
  Critical maintenance functions must require administrator credential confirmation.

  Background:
    Given the administrator is logged in
    And the Administrator Access page is open

  @smoke
  Scenario: Administrator confirms credentials and opens Maintenance
    When the administrator confirms valid credentials
    Then the Maintenance module should be displayed
    And Purge Records and Access Records should be available

  @negative
  Scenario Outline: Maintenance rejects an invalid password
    When the user confirms maintenance access with password "<password>"
    Then the message "Invalid credentials" should be displayed
    And maintenance records should not be displayed

    Examples:
      | password         |
      | invalid-password |

  @validation
  Scenario: Maintenance requires a password
    When the user confirms maintenance access without a password
    Then "Password" should show the message "Required"

  @navigation
  Scenario: User cancels maintenance credential confirmation
    When the user cancels maintenance access
    Then the Dashboard should be displayed

  @access-records @search @wip
  Scenario: Administrator searches employee access records
    Given the administrator has confirmed Maintenance access
    When the administrator searches Access Records for an existing employee
    Then the matching employee record should be displayed

  @authorization @role-ess @wip
  Scenario: ESS user cannot access Maintenance
    Given an ESS user is logged in
    When the user opens Maintenance directly
    Then maintenance records should not be displayed
    And the user should be denied access or redirected
