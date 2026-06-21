Feature: Performance measurement and review
  Administrators and employees must manage KPIs, trackers, and review cycles.

  Background:
    Given the administrator is logged in

  @performance @regression @kpi @crud
  Scenario: Administrator manages a KPI
    Given a job title exists
    When the administrator creates a unique KPI with valid ratings
    Then a success toast should confirm the KPI was saved
    When the administrator updates the KPI
    Then the changed KPI should be listed
    When the administrator confirms deletion of the KPI
    Then the KPI should no longer be listed

  @performance @regression @kpi @validation
  Scenario Outline: KPI creation validates rating input
    When the administrator submits a KPI with "<condition>"
    Then the KPI should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition                     | result            |
      | name empty                    | Required          |
      | job title empty               | Required          |
      | minimum rating empty          | Required          |
      | maximum rating empty          | Required          |
      | nonnumeric rating             | number validation |
      | minimum greater than maximum  | range validation  |

  @performance @regression @tracker @crud @role-based
  Scenario: Administrator creates a tracker and employee records a log
    Given an active employee and reviewer exist
    When the administrator creates a performance tracker
    Then the tracker should be available to its assigned employee
    When the employee adds a tracker log with a rating and comment
    Then the log should appear in tracker history

  @performance @regression @review @workflow @smoke
  Scenario: Employee performance review reaches completion
    Given KPIs and reviewers are configured for an employee
    When the administrator activates a review with valid dates
    And each assigned participant completes the required review actions
    Then the review status should become Completed
    And the completed review should be found by employee and status

  @performance @regression @review @date-picker @validation
  Scenario Outline: Performance review validates dates
    When the administrator creates a review with "<condition>"
    Then the review should not be activated
    And the validation result should be "<result>"

    Examples:
      | condition                 | result                |
      | review period start empty | Required              |
      | review period end empty   | Required              |
      | due date empty            | Required              |
      | invalid date format       | valid-date validation |
      | end before start          | date-range validation |

  @performance @regression @review @search @filter
  Scenario: Employee-review search combines and resets filters
    Given reviews exist across employees, jobs, sub-units, statuses, and dates
    When the administrator filters reviews by all supported criteria
    Then every returned review should match all selected filters
    When the administrator resets the search
    Then all review filters should return to their defaults

  @performance @regression @authorization @role-ess
  Scenario: ESS user accesses only assigned performance work
    Given an ESS user is logged in
    When the user opens Performance
    Then only assigned reviews and trackers should be accessible
    And KPI and tracker administration should not be available
