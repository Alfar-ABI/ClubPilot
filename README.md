# ClubPilot · Shift console

**[Try the interactive demo](https://clubpilot-demo.vercel.app/)** · English / Русский

A gaming café attendant needs to know which desk needs attention and what to check. ClubPilot puts the floor plan, an illustrated finding and the shift log on one screen.

Демо панели администратора компьютерного клуба. Выбери оранжевый стол, проверь предмет и отметь уборку или ошибку ИИ.

## Walk through a shift

1. Start at PC 04. Locate the cup beside the keyboard and confirm cleanup.
2. Select PC 10 and dismiss the finding as a false alarm. Compare the two decisions in the log.
3. Filter for open tasks, add another example, then reset to replay the shift.

## How it works

- Plain JavaScript keeps current desk states and a separate event history in memory. Closing a task preserves the original finding in the log.
- Inline SVG draws each workstation and highlights the object under review. All twelve desks and all findings are fictional.
- The English and Russian views share the same state. Switching languages keeps the current selection and decisions.

This standalone portfolio edition simulates the review workflow. It contains no camera footage, customer records, production backend, credentials or live AI integrations. Reloading starts a fresh shift.

## Run locally

Open `index.html` in a browser. No build or dependency installation is required.

Run the workflow tests with Node.js 22 or later using `node --test test/demo.test.cjs`.
