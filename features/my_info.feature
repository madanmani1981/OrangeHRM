Feature: Employee self-service profile
  Employees must maintain permitted profile information and attachments.

  Background:
    Given an ESS user is logged in
    And My Info is open

  @my-info @regression @crud @smoke
  Scenario: Employee updates personal and contact information
    When the employee updates valid personal details
    And updates valid contact details
    Then success toasts should confirm both updates
    And the changed profile information should persist

  @my-info @regression @validation
  Scenario Outline: Personal details validate required and date values
    When the employee enters "<condition>" in personal details
    Then the profile should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition                 | result                |
      | first name empty          | Required              |
      | last name empty           | Required              |
      | invalid date of birth     | valid-date validation |
      | invalid license expiry date | valid-date validation |

  @my-info @regression @related-records @crud
  Scenario Outline: Employee maintains a related profile record
    When the employee creates a valid record in "<section>"
    Then a success toast should confirm the record was saved
    When the employee updates the record
    Then a success toast should confirm the record was updated
    When the employee confirms deletion of the record
    Then the record should no longer be listed

    Examples:
      | section            |
      | Emergency Contacts |
      | Dependents         |
      | Immigration        |
      | Qualifications     |
      | Memberships        |

  @my-info @regression @attachments @upload @download
  Scenario Outline: Employee attachment workflow validates files
    When the employee uploads "<file>" to a profile section
    Then the attachment outcome should be "<outcome>"

    Examples:
      | file                         | outcome                    |
      | a supported file             | attachment can be downloaded |
      | an unsupported file type     | file rejected              |
      | a file larger than the limit | size validation displayed  |

  @my-info @regression @authorization
  Scenario: ESS user cannot change administrator-managed employment data
    When the employee opens Job and Salary information
    Then protected employment fields should not be editable
