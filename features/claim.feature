Feature: Employee expense claims
  Employees and administrators must manage claims from configuration through payment.

  Background:
    Given the administrator is logged in

  @claim @regression @configuration @crud
  Scenario Outline: Administrator maintains claim configuration
    When the administrator creates a unique record in Claim "<catalog>"
    Then a success toast should confirm the record was saved
    When the administrator updates the record
    Then a success toast should confirm the record was updated
    When the administrator confirms deletion of the record
    Then the record should no longer be listed

    Examples:
      | catalog       |
      | Events        |
      | Expense Types |

  @claim @regression @configuration @validation
  Scenario Outline: Claim configuration requires a name
    When the administrator adds a Claim "<catalog>" record without a name
    Then Name should show the message "Required"

    Examples:
      | catalog       |
      | Events        |
      | Expense Types |

  @claim @regression @claim-workflow @role-based @smoke
  Scenario Outline: Administrator processes a submitted employee claim
    Given an employee creates a claim with valid expenses and submits it
    When the administrator "<decision>" the submitted claim
    Then the claim status should become "<status>"
    And the employee should see the same status in My Claims

    Examples:
      | decision | status   |
      | approves | Approved |
      | rejects  | Rejected |

  @claim @regression @claim-workflow
  Scenario: Administrator marks an approved claim as paid
    Given an employee claim is Approved
    When the administrator marks the claim as paid
    Then the claim status should become Paid
    And the employee should see Paid status in My Claims

  @claim @regression @expense @validation
  Scenario Outline: Claim expenses validate mandatory and numeric data
    When the employee adds an expense with "<condition>"
    Then the expense should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition           | result            |
      | expense type empty  | Required          |
      | date empty          | Required          |
      | amount empty        | Required          |
      | nonnumeric amount   | number validation |
      | invalid date        | valid-date validation |

  @claim @regression @attachment @upload @download
  Scenario Outline: Claim receipt workflow validates files
    When the employee adds an expense with "<file>" as the receipt
    Then the receipt outcome should be "<outcome>"

    Examples:
      | file                         | outcome                   |
      | a supported file             | receipt can be downloaded |
      | an unsupported file type     | file rejected             |
      | a file larger than the limit | size validation displayed |

  @claim @regression @search @filter
  Scenario: Employee Claims search combines and resets filters
    Given claims exist across employees, events, statuses, and dates
    When the administrator filters claims by all supported criteria
    Then every returned claim should match all selected filters
    When the administrator resets the search
    Then all claim filters should return to their defaults

  @claim @regression @authorization @role-ess
  Scenario: ESS user cannot access another employee's claims
    Given an ESS user is logged in
    When the user opens another employee's claim directly
    Then the other employee's claim details should not be displayed
    And the user should be denied access or redirected
