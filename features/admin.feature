Feature: User, organization, and reference-data administration
  Administrators must maintain access and shared HR reference data.

  Background:
    Given the administrator is logged in

  @admin @regression @users @crud @smoke
  Scenario Outline: Administrator manages a system user
    Given an employee without a system account exists
    When the administrator creates an enabled "<role>" user with a unique username
    Then a success toast should confirm the user was saved
    And the user should be found by username, role, employee, and status
    When the administrator changes the user status
    Then a success toast should confirm the user was updated
    When the administrator confirms deletion of the user
    Then a success toast should confirm the user was deleted
    And the user should not be found

    Examples:
      | role  |
      | Admin |
      | ESS   |

  @admin @regression @users @validation
  Scenario Outline: System-user validation prevents invalid accounts
    When the administrator submits a system user with "<condition>"
    Then the account should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition                  | result                 |
      | mandatory fields empty     | Required messages      |
      | an existing username       | Already exists         |
      | mismatched passwords       | Passwords do not match |
      | an employee not selected   | Invalid                |

  @admin @regression @users @search
  Scenario: System-user search combines and resets filters
    Given system users with different roles and statuses exist
    When the administrator searches by username, role, employee, and status
    Then every returned user should match all filters
    When the administrator resets the search
    Then all user filters should return to their defaults

  @admin @regression @reference-data @crud
  Scenario Outline: Administrator maintains shared reference data
    When the administrator creates a unique record in "<catalog>"
    Then a success toast should confirm the record was saved
    When the administrator updates the record
    Then a success toast should confirm the record was updated
    When the administrator confirms deletion of the record
    Then the record should no longer be listed

    Examples:
      | catalog             |
      | Job Titles          |
      | Employment Statuses |
      | Skills              |
      | Education           |
      | Licenses            |
      | Languages           |
      | Memberships         |
      | Nationalities       |

  @admin @regression @reference-data @validation
  Scenario Outline: Reference-data records require a name
    When the administrator adds a record without a name in "<catalog>"
    Then Name should show the message "Required"

    Examples:
      | catalog       |
      | Job Titles    |
      | Skills        |
      | Nationalities |

  @admin @regression @organization @crud
  Scenario: Administrator maintains a location through its lifecycle
    When the administrator creates a location with a unique name and valid address
    Then the location should be found by its search filters
    When the administrator updates the location
    Then the changed location details should be displayed
    When the administrator confirms deletion of the location
    Then the location should not be found

  @admin @regression @authorization @role-ess
  Scenario: ESS user cannot access administration
    Given an ESS user is logged in
    When the user opens an Admin route directly
    Then administrative data should not be displayed
    And the user should be denied access or redirected




    And the user should be denied access or redirected