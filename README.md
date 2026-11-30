# Flash Card Study & Quiz Tool - Milestone 2

CPSC 349 Final Project - Max You & Jared Torii

## How to run

1. Install Node.js **22.5 or newer** (the current LTS from nodejs.org works).
   Check with `node -v`. Nothing else needs to be installed; there is no
   `npm install` step.
2. Unzip the project, open the folder in VS Code and open a terminal.
3. Run:

   ```
   npm start
   ```

   (`node server.js` also works on Node 22.13 or newer.)

4. Open **http://localhost:3000** in a browser.
5. To stop the server, press `Ctrl + C` in the terminal.

The terminal shows "ExperimentalWarning: SQLite is an experimental feature".
That's normal: Node prints it for every program that uses `node:sqlite`,
including the class demo.

If it says **port 3000 is already in use**, another server (for example the
class demo) is still running. Stop it and run `npm start` again.

Opening the HTML files with Live Server won't work anymore. The pages now load
and save data through `server.js`, the same way as the Student Database demo.

The first time the server starts, it creates `flashcards.db` (SQLite) with two
example sets, marked "(Example Set)" in their names. Delete that file to start
over with only the examples. If you ran an older copy of the project, delete
`flashcards.db` once so the example sets get their new names.

## Files

| File | What it does |
|------|--------------|
| `server.js` | Node HTTP server. Serves the pages and stores sets, cards and scores in SQLite |
| `common.js` | Helpers used by every page (XMLHttpRequest, messages, progress bars, query string) |
| `home.html` / `home.js` | Lists sets with progress, recent scores, Edit mode to delete sets |
| `create.html` / `create.js` | Add/remove card inputs, check the form, save a new set |
| `study.html` / `study.js` | One card at a time, show/hide answer, Previous/Next, arrow keys, shuffle, save ratings |
| `quiz.html` / `quiz.js` | Builds a multiple-choice quiz from the set, tracks answered questions, grades it |
| `results.html` / `results.js` | Score, answer review table, "only missed" filter, progress bars |
| `style.css` | Milestone 1 styles plus a Milestone 2 section at the end |

## Server routes

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `/sets` | All sets with card count and "known" count |
| GET | `/set?id=` | One set with its cards |
| POST | `/set` | Create a set (JSON) |
| DELETE | `/set?id=` | Delete a set and its cards |
| PUT | `/card` | Save a card's rating (form-encoded `id`, `rating`) |
| GET | `/scores` | 10 most recent quiz scores |
| GET | `/score?id=` | One quiz result with every answer |
| POST | `/score` | Save a quiz result (JSON) |
