# Design

Career Copilot is a calm, dark app for reading and grading one job at a time. The background is warm dark grey, with amber for the few things that should stand out. On a computer, the menu, the list of jobs and the selected job sit side by side. On a phone, they take turns on the screen.

The pictures below show the approved design with made-up jobs. Where a picture and a rule disagree, follow the rule: the company letters, the larger job title, the amber inbox count, the account button and the penguin logo were decided after the pictures were made.

## Logo

The logo is a penguin with pilot goggles on an amber square, always to the left of the name "Career Copilot"; the browser tab shows only the penguin.

## Colours

The values are in [`app/globals.css`](../app/globals.css). Use their names, never a raw colour value. There is no light mode.

| Colour          | Meaning                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Warm dark greys | The layers of a page: the background is darkest, then the main area, then cards, then things to click                                  |
| Light text      | What you read first, e.g. job titles and descriptions                                                                                  |
| Muted text      | Less important details, e.g. location, labels and ads that were taken down                                                             |
| Amber           | Links, main buttons such as "Save", ticked checkboxes, the keyboard focus outline, the inbox count and the job stack on the login page |
| Green           | Only skills you have and the word "Relevant"                                                                                           |
| Light red       | Only error messages                                                                                                                    |
| Company letters | Each company has a letter in its own colour, so it is easy to spot in a list. The colour means nothing else                            |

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

## Account button

- It shows your initial in a grey circle and your name, at the bottom of the menu on a computer. A phone shows only the circle.
- A click opens a small popup with your email and "Log out". It opens upwards on a computer and downwards on a phone.
- A click outside or Escape closes it.
- "Log out" doesn't ask "Are you sure?", because it already takes two clicks and logging back in is easy.

## Login page

The login page is playable, so visitors see what the app does before they log in.

- The visitor grades three silly made-up jobs. The page then says what the ones they kept have in common, e.g. "Got it. You like working with animals.", and finds three more like them.
- When the matching jobs have landed, the text changes to "Now imagine this with jobs that actually exist." and says what the app does. If none were kept, the first text stays for about 2 seconds.
- The card keeps the same height in every step.
- The Google button is always visible below the game and works at any moment. Nobody has to play. The "G" on it is the only place with colours that aren't ours, because Google's logo must keep its own.
- "Try the demo" is a quiet link under the Google button, also always visible. It is small, because everything has to fit on a small phone.
- Tiny job ads drift slowly behind the card and move aside for the mouse. They are faint, and fade near the card, so the card stays easy to read.
- Kept jobs glide into a stack with job titles, and rejected ones slide away. Then ads from the background turn amber and join the stack. Only the game adds to it.
- The stack is beside the card on a computer and below it on a phone. Everything fits on a small phone (375 x 667) without scrolling.
- With "reduce motion" on (a device setting that switches off animations), the background is a still picture and the game works without movement. The first text still stays for about 2 seconds, so there is time to read it.
- The jobs are always made up. Never use real jobs or companies here.

## Demo

The demo looks the same as the real app, with three differences:

- A short note says that the jobs are made up. It is above the account button on a computer and at the top of the page on a phone, where an open job covers it.
- "Open ad" looks the same but does nothing, and there is no "+ Add ad".
- "Log out" only opens the login page.

## On a phone

- The menu is a bar at the bottom. The account button is a circle at the top right of the Profile page.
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

![Login on a computer: the end of the game in the card, with the "Sign in with Google" button below it and the stack of matching jobs beside it](design/login-computer.png)

![Login on a phone: the same card, with the stack below it](design/login-phone.png)
