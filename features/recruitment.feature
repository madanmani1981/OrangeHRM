Feature: Vacancy and candidate recruitment
  Recruiters must manage vacancies and move candidates through the hiring workflow.

  Background:
    Given the administrator is logged in

  @recruitment @regression @vacancy @crud
  Scenario: Administrator manages a vacancy through its lifecycle
    Given a job title and hiring manager exist
    When the administrator creates a vacancy with a unique name
    Then the vacancy should be found by its search filters
    When the administrator updates the vacancy
    Then a success toast should confirm the vacancy was updated
    When the administrator confirms deletion of the vacancy
    Then the vacancy should not be found

  @recruitment @regression @vacancy @validation
  Scenario Outline: Vacancy creation validates business data
    When the administrator submits a vacancy with "<condition>"
    Then the vacancy should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition                    | result            |
      | vacancy name empty           | Required          |
      | job title empty              | Required          |
      | hiring manager empty         | Required          |
      | nonnumeric position count    | number validation |

  @recruitment @regression @candidate @crud @upload
  Scenario: Recruiter manages a candidate application
    Given an active vacancy exists
    When the recruiter adds a candidate with valid contact details and a supported resume
    Then the candidate should have Applied status
    And the resume should be downloadable
    When the recruiter updates the candidate details
    Then a success toast should confirm the candidate was updated
    When the recruiter confirms deletion of the candidate
    Then the candidate should not be found

  @recruitment @regression @candidate @validation
  Scenario Outline: Candidate creation rejects invalid data
    When the recruiter submits a candidate with "<condition>"
    Then the candidate should not be saved
    And the validation result should be "<result>"

    Examples:
      | condition                  | result                  |
      | first name empty           | Required                |
      | last name empty            | Required                |
      | email empty                | Required                |
      | invalid email              | email-format validation |
      | unsupported resume type    | file rejected           |
      | resume larger than the limit | size validation       |

  @recruitment @regression @candidate @search @filter
  Scenario: Candidate search combines and resets filters
    Given candidates exist across vacancies, statuses, dates, and application methods
    When the recruiter filters candidates by all supported criteria
    Then every returned candidate should match all selected filters
    When the recruiter resets the search
    Then all candidate filters should return to their defaults

  @recruitment @regression @candidate @workflow @smoke
  Scenario: Recruiter completes the successful hiring workflow
    Given a candidate is in Applied status
    When the recruiter shortlists the candidate
    And schedules an interview with an interviewer and future date
    And marks the interview as passed
    And offers the job
    And hires the candidate
    Then the candidate status should be Hired
    And candidate history should show the completed stages

  @recruitment @regression @candidate @workflow @negative
  Scenario: Recruiter rejects a candidate
    Given a candidate is in an actionable recruitment stage
    When the recruiter rejects the candidate
    Then the candidate status should be Rejected
    And actions that conflict with Rejected status should not be available
