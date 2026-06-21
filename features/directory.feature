Feature: Employee directory
  Authenticated users must find current employees using directory information.

  Background:
    Given an authenticated user has opened Directory

  @directory @regression @search @smoke
  Scenario Outline: User searches Directory by an available criterion
    Given directory employees exist for the criterion
    When the user searches by "<criterion>"
    Then every returned employee card should match the selected criterion

    Examples:
      | criterion     |
      | Employee Name |
      | Job Title     |
      | Location      |

  @directory @regression @search @filter
  Scenario: Directory search combines and resets filters
    Given an employee has a known name, job title, and location
    When the user searches with all three filters
    Then only matching employee cards should be displayed
    When the user resets the search
    Then all directory filters should return to their defaults

  @directory @regression @negative
  Scenario: Directory returns no result for an unknown employee
    When the user searches for "Directory Unknown 999"
    Then no records should be found

  @directory @regression @authorization
  Scenario: Terminated employees are excluded from Directory
    Given an employee has been terminated
    When the user searches Directory for that employee
    Then the terminated employee should not be displayed

  @directory @regression @pagination
  Scenario: User navigates paginated directory results
    Given Directory contains more results than one page
    When the user moves to the next page
    Then a different set of employee cards should be displayed
    When the user returns to the previous page
    Then the original employee cards should be displayed
