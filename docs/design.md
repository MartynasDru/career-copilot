# Design

Career Copilot is a calm, dark app for reading and grading one job at a time. The background is warm dark grey, with amber for the few things that should stand out. On a computer, the menu, the list of jobs and the selected job sit side by side. On a phone, they take turns on the screen.

The pictures below show the approved design with made-up jobs. Where a picture and a rule disagree, follow the rule: the company letters, the larger job title and the amber inbox count were decided after the pictures were made.

## Colours

The values are in [`app/globals.css`](../app/globals.css). Use their names, never a raw colour value. There is no light mode.

| Colour          | Meaning                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| Warm dark greys | The layers of a page: the background is darkest, then the main area, then cards, then things to click       |
| Light text      | What you read first, e.g. job titles and descriptions                                                       |
| Muted text      | Less important details, e.g. location, labels and ads that were taken down                                  |
| Amber           | Links, main buttons such as "Save", ticked checkboxes, the keyboard focus outline and the inbox count       |
| Green           | Only skills you have and the word "Relevant"                                                                |
| Light red       | Only error messages                                                                                         |
| Company letters | Each company has a letter in its own colour, so it is easy to spot in a list. The colour means nothing else |

Text must be easy to read against its background (WCAG AA, a standard for text contrast). Colour is never the only way to tell something: there is always a word too.

## Text

- The font is Hanken Grotesk everywhere.
- Text uses Tailwind's own sizes. The title of the selected job is the only special size: it is the largest text on the page, larger than in the pictures, and a little smaller on a phone.
- Long text is about 65 characters wide at most.

## Grade buttons

- "Relevant, keep it" and "Not relevant" look equally strong, so the design doesn't push you towards one. That is why neither is amber or green.
- They are always visible at the bottom of the selected job, however long the ad is.
- On a computer, R means relevant and N means not relevant, with a small hint on each button. The keys do nothing while you type.
- The reason is optional. Its field is under the job text on a computer, and above the grade buttons on a phone, as one line that grows as you type.
- After you grade a job, the next one opens.
- Claude's verdict never shows in the inbox, because it would influence your grade.

## On a phone

- The menu is a bar at the bottom. "Log out" is at the top of the Profile page.
- Tapping a job opens it full screen and hides the menu.
- "‹ Inbox" or "‹ Graded" at the top, or the phone's back button, returns to the list. So does grading the last job.

## Pictures

### Inbox

![Inbox on a computer: the menu, the list of jobs and the selected job side by side](design/inbox-computer.png)

![Inbox on a phone: the list of jobs, with the menu at the bottom](design/inbox-phone.png)

![The selected job on a phone: the reason field and the grade buttons stay at the bottom](design/inbox-phone-open-job.png)

### Graded

![Graded on a computer: filters above the list, and the selected job with its grade](design/graded-computer.png)

![Graded on a phone: filters above the list of graded jobs](design/graded-phone.png)

### Profile

![Profile on a computer: the CV on the left, preferences and companies on the right](design/profile-computer.png)

![Profile on a phone: the same fields below each other, with "Log out" at the top](design/profile-phone.png)

### Login

![Login on a computer: a small card with the logo and a "Sign in with Google" button](design/login-computer.png)

![Login on a phone: the same card](design/login-phone.png)
