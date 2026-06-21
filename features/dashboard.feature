Feature: Authenticated application navigation
  Users must reach authorized OrangeHRM modules from the application shell.

  Background:
    Given the administrator is logged in

  @dashboard @navigation @regression
  Scenario Outline: Administrator navigates to an available module
    When the administrator opens "<module>" from the side navigation
    Then the "<landing-page>" page should be displayed

    @smoke
    Examples: Critical administration route
      | module | landing-page |
      | Admin  | System Users |

    Examples: Business module routes
      | module      | landing-page         |
      | PIM         | Employee List        |
      | Leave       | Leave List           |
      | Recruitment | Candidates           |
      | Maintenance | Administrator Access |

  @dashboard @navigation @regression @search
  Scenario Outline: Side navigation search finds matching modules
    When the administrator searches the side navigation for "<search>"
    Then "<module>" should be available in the filtered navigation

    Examples:
      | search | module      |
      | adm    | Admin       |
      | rec    | Recruitment |
      | dir    | Directory   |

  @dashboard @navigation @regression @negative
  Scenario: Side navigation search handles an unknown module
    When the administrator searches the side navigation for "Unknown Module 999"
    Then no module should match the search

  @dashboard @navigation @regression @workflow
  Scenario: Administrator starts a business task from Quick Launch
    When the administrator opens Assign Leave from Quick Launch
    Then the Assign Leave page should be displayed
