Feature: Leave entitlement and request processing
  Employees and managers must manage leave against available entitlements.

  Background:
    Given the administrator is logged in

  @leave @regression @configuration @crud
  Scenario: Administrator maintains a leave type
    When the administrator creates a unique leave type
    Then a success toast should confirm the leave type was saved
    When the administrator updates the leave type
    Then the changed leave type should be listed
    When the administrator confirms deletion of the leave type
    Then the leave type should no longer be listed

  @leave @regression @entitlement
  Scenario Outline: Administrator grants a valid leave entitlement
    Given an active employee and leave type exist
    When the administrator grants "<days>" days for the current leave period
    Then a success toast should confirm the entitlement was saved
    And the employee balance should increase by "<days>" days

    Examples:
      | days |
      | 1    |
      | 0.5  |

  @leave @regression @entitlement @validation
  Scenario Outline: Entitlement rejects invalid values
    When the administrator submits an entitlement with "<condition>"
    Then the entitlement should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition           | result            |
      | employee empty      | Required          |
      | leave type empty    | Required          |
      | entitlement empty   | Required          |
      | nonnumeric entitlement | number validation |

  @leave @regression @request @approval @role-based @smoke
  Scenario Outline: Manager processes an employee leave request
    Given an employee has sufficient leave entitlement
    And the employee submits a valid future leave request
    When the manager "<decision>" the pending request
    Then the request status should become "<status>"
    And the employee should see the same status in My Leave

    Examples:
      | decision | status    |
      | approves | Scheduled |
      | rejects  | Rejected  |

  @leave @regression @request @negative
  Scenario: Employee cannot request leave beyond the available balance
    Given an employee has insufficient leave entitlement
    When the employee requests more leave than the available balance
    Then the request should not be submitted
    And an insufficient-balance message should be displayed

  @leave @regression @request @date-picker @validation
  Scenario Outline: Leave request validates date input
    When the employee submits leave with "<condition>"
    Then the leave request should not be submitted
    And the validation result should be "<result>"

    Examples:
      | condition                 | result                 |
      | from date empty           | Required               |
      | to date empty             | Required               |
      | invalid date format       | valid-date validation  |
      | to date before from date  | date-range validation  |

  @leave @regression @search @filter
  Scenario: Leave List combines and resets filters
    Given leave requests exist across employees, types, statuses, dates, and sub-units
    When the administrator filters Leave List by all supported criteria
    Then every returned request should match all selected filters
    When the administrator resets the search
    Then all leave filters should return to their defaults

  @leave @regression @authorization @role-ess
  Scenario: ESS user cannot assign or approve leave
    Given an ESS user is logged in
    When the user opens administrative leave routes directly
    Then administrative leave data should not be displayed
    And the user should be denied access or redirected
