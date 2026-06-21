Feature: Project time, timesheets, and attendance
  Employees must record time while managers control projects and approvals.

  Background:
    Given the administrator is logged in

  @time @regression @project @crud
  Scenario: Administrator manages a customer, project, and activity
    When the administrator creates a unique customer
    And creates a project and activity for that customer
    Then the project activity should be available for time entry
    When the administrator updates the project activity
    Then a success toast should confirm the project was updated
    When the administrator deletes the project and customer
    Then they should no longer be listed

  @time @regression @project @validation
  Scenario Outline: Project creation validates mandatory data
    When the administrator creates a project with "<field>" empty
    Then "<field>" should show the message "Required"
    And the project should not be saved

    Examples:
      | field                 |
      | Customer Name         |
      | Project Name          |
      | Project Administrator |

  @time @regression @timesheet @approval @role-based @smoke
  Scenario Outline: Manager processes an employee timesheet
    Given an employee records project hours and submits a timesheet
    When the manager "<decision>" the submitted timesheet with a comment
    Then the timesheet status should become "<status>"
    And the employee should see the manager comment

    Examples:
      | decision | status   |
      | approves | Approved |
      | rejects  | Rejected |

  @time @regression @timesheet @validation
  Scenario Outline: Timesheet rejects invalid hour entries
    When the employee enters "<hours>" for one day
    Then the time entry outcome should be "<outcome>"

    Examples:
      | hours       | outcome                |
      | nonnumeric  | number validation      |
      | negative    | value rejected         |
      | valid decimal | value accepted       |

  @time @regression @attendance @role-ess
  Scenario: Employee completes a punch-in and punch-out cycle
    Given the employee is punched out
    When the employee punches in with a valid timestamp and note
    Then the employee should be Punched In
    When the employee punches out with a later timestamp and note
    Then the employee should be Punched Out
    And attendance records should contain both timestamps and the duration

  @time @regression @attendance @validation
  Scenario: Punch-out cannot precede punch-in
    Given the employee is punched in
    When the employee enters a punch-out time before punch-in
    Then the attendance record should not be completed
    And a date-time validation message should be displayed

  @time @regression @reports @filter
  Scenario Outline: Administrator generates a time report
    Given matching time records exist
    When the administrator runs "<report>" with valid filters
    Then every result should match the selected filters
    And the displayed totals should match the time records

    Examples:
      | report             |
      | Project Report     |
      | Employee Report    |
      | Attendance Summary |

  @time @regression @authorization @role-ess
  Scenario: ESS user cannot approve another employee's time
    Given an ESS user is logged in
    When the user opens manager time routes directly
    Then other employees' time data should not be displayed
    And the user should be denied access or redirected
