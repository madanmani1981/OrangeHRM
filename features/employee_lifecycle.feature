Feature: Cross-module employee lifecycle
  Employee data and access must remain consistent across OrangeHRM modules.

  @end-to-end @regression @onboarding @role-based @smoke
  Scenario: Administrator onboards an employee with self-service access
    Given the administrator is logged in
    And required job and organization reference data exist
    When the administrator creates an employee with enabled ESS login details
    And assigns the employee job, location, sub-unit, and supervisor
    And grants leave entitlement
    And assigns an active project
    Then the employee should be found in PIM
    And the eligible employee should be found in Directory
    When the employee logs in
    Then employee self-service modules should be accessible
    And administration modules should not be accessible

  @end-to-end @regression @leave-workflow @role-based
  Scenario: Employee leave request is approved and updates the balance
    Given an employee has sufficient leave entitlement
    When the employee submits a future leave request
    And the manager approves the request
    Then the request should be Scheduled for both users
    And the employee leave balance should be reduced by the approved duration

  @end-to-end @regression @time-workflow @role-based
  Scenario: Employee timesheet is approved and included in reports
    Given an employee is assigned to an active project and activity
    When the employee records project hours and submits the timesheet
    And the manager approves the timesheet
    Then the employee should see Approved status
    And matching time reports should include the approved hours

  @end-to-end @regression @recruitment-workflow
  Scenario: Hired candidate becomes an employee
    Given a candidate has applied to an active vacancy
    When the recruiter completes the candidate hiring stages
    Then the candidate status should be Hired
    When the administrator creates an employee from the hired person's details
    Then the employee should be found in PIM with the assigned vacancy job details

  @end-to-end @regression @claim-workflow @role-based
  Scenario: Employee claim moves from submission to payment
    Given an employee creates a claim with valid expenses and receipts
    When the employee submits the claim
    And the administrator approves and marks the claim as paid
    Then both users should see Paid status
    And the receipts should remain downloadable

  @end-to-end @regression @offboarding @authorization
  Scenario: Terminated employee loses access while history remains available
    Given an active employee has ESS access and business history
    When the administrator terminates the employee and disables the system user
    Then the employee should be excluded from current Employee List and Directory results
    And authorized administrators should retain access to historical records
    When the terminated employee attempts to log in
    Then authentication should be rejected
