Feature: Buzz workplace newsfeed
  Authenticated users must publish and interact with permitted workplace posts.

  Background:
    Given an authenticated user has opened Buzz

  @buzz @regression @post @crud @smoke
  Scenario: User manages a text post through its lifecycle
    When the user publishes a unique text post
    Then the post should appear in Most Recent Posts
    When the user edits the post
    Then the changed post should be displayed
    When the user confirms deletion of the post
    Then the post should no longer be displayed

  @buzz @regression @post @validation
  Scenario: Empty text is not published
    When the user attempts to publish an empty post
    Then a new post should not be created

  @buzz @regression @photo @upload
  Scenario Outline: Photo sharing validates files
    When the user shares "<file>" with a caption
    Then the photo-post outcome should be "<outcome>"

    Examples:
      | file                         | outcome                  |
      | a supported image            | photo post displayed     |
      | an unsupported file type     | file rejected            |
      | a file larger than the limit | size validation displayed |

  @buzz @regression @video
  Scenario Outline: Video sharing validates links
    When the user shares "<link>" as a video post
    Then the video-post outcome should be "<outcome>"

    Examples:
      | link                       | outcome                |
      | a supported video URL      | video preview displayed |
      | an invalid URL             | validation displayed   |

  @buzz @regression @interaction
  Scenario: User interacts with another user's post
    Given another user's post exists
    When the user likes and comments on the post
    Then the like and comment should be displayed
    When the user removes the like and deletes the comment
    Then both interactions should be removed

  @buzz @regression @filter
  Scenario Outline: User changes the Buzz feed ordering
    Given posts with different dates and interactions exist
    When the user selects "<filter>"
    Then posts should be ordered by "<filter>"

    Examples:
      | filter               |
      | Most Recent Posts    |
      | Most Liked Posts     |
      | Most Commented Posts |

  @buzz @regression @authorization
  Scenario: User cannot modify another user's post
    Given another user's post exists
    Then edit and delete actions should not be available for that post
