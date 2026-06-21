Feature: Employee lifecycle management
  Administrators must create, find, maintain, and remove employee records.

  Background:
    Given the administrator is logged in
    And the Employee List is open

  @pim @regression @crud @smoke
  Scenario: Administrator manages an employee through the complete lifecycle
    When the administrator creates an employee with a unique identity
    Then a success toast should confirm the employee was saved
    And the employee should be found by name and employee id
    When the administrator updates the employee personal and job details
    Then the changed employee details should persist
    When the administrator confirms deletion of the employee
    Then the employee should not be found

  @pim @regression @login-details @crud
  Scenario: Administrator creates an employee with ESS login access
    When the administrator creates an employee with enabled login details and a unique username
    Then the employee and system user should be saved
    And the new user should be able to sign in

  @pim @regression @validation
  Scenario Outline: Employee creation rejects invalid identity data
    When the administrator submits an employee with "<condition>"
    Then the employee should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition             | result                 |
      | first name empty      | Required               |
      | last name empty       | Required               |
      | an existing employee id | Already exists       |

  @pim @regression @search @filter
  Scenario: Employee search combines and resets filters
    Given employees exist across job titles, statuses, supervisors, and sub-units
    When the administrator searches by employee name, id, status, supervisor, job title, and sub-unit
    Then every returned employee should match all selected filters
    When the administrator resets the search
    Then all employee filters should return to their defaults

  @pim @regression @upload
  Scenario Outline: Employee photograph upload validates files
    When the administrator adds an employee with "<file>" as the photograph
    Then the photograph outcome should be "<outcome>"

    Examples:
      | file                         | outcome                  |
      | a supported image            | image displayed          |
      | an unsupported file type     | file rejected            |
      | a file larger than the limit | size validation displayed |

  @pim @regression @import @upload @download
  Scenario: Administrator uses the employee data-import workflow
    When the administrator downloads the Data Import template
    Then a CSV template should be downloaded
    When the administrator uploads a valid employee CSV based on the template
    Then the import result should report the processed records
    And imported employees should be available in Employee List

  @pim @regression @import @negative
  Scenario Outline: Employee data import rejects unusable files
    When the administrator imports "<file>"
    Then the file should not create employee records
    And the import result should be "<result>"

    Examples:
      | file                     | result                  |
      | an unsupported file type | file-type validation    |
      | an empty CSV             | no records imported     |
      | a malformed CSV          | invalid records reported |
