Flash Card Study and Quiz Tool - Milestone 2

CPSC 349 Final Project - Max You and Jared Torii

A website where students make their own flashcard sets, study them one card at a time, rate how well they know each card, take multiple-choice quizzes, and review their results.


How to run

1. Install Node.js version 22.5 or newer from nodejs.org. Check your version with: node -v
2. Unzip the project and open the folder in VS Code.
3. Open a terminal in VS Code and type: npm start
4. Open http://localhost:3000 in a browser.
5. To stop the server, press Ctrl + C in the terminal.

There is no npm install step. The app only uses what comes with Node.

Notes:

- The terminal shows "ExperimentalWarning: SQLite is an experimental feature". This is normal.
- If it says port 3000 is already in use, another server (like the class demo) is still running. Stop it and run npm start again.
- Opening the HTML files with Live Server will not work. The pages need server.js to load and save data.
- The first time the server starts, it creates flashcards.db with two example sets. Delete that file to start over with only the example sets.


Files

- server.js: The back end. Sends out the pages, stores sets, cards and quiz scores in a SQLite database, and answers the pages' data requests.
- package.json: Project settings. Says the app needs Node 22.5 or newer and tells npm start how to start the server.
- common.js: Helper functions every page uses: sending requests to the server, showing messages, reading the page address, drawing progress bars, and shuffling.
- home.html and home.js: Lists all sets with their progress and recent quiz scores. Edit mode deletes sets.
- create.html and create.js: Add or remove card inputs, check the form, and save a new set.
- study.html and study.js: Shows one card at a time. Show or hide the answer, go to the previous or next card, use the arrow keys, shuffle, and save ratings.
- quiz.html and quiz.js: Builds a multiple-choice quiz from the set, tracks how many questions are answered, and grades it.
- results.html and results.js: Shows the score, a table of every answer, a filter for missed questions, and progress bars.
- style.css: All the styling. Milestone 1 styles, plus a Milestone 2 section at the end.


Server routes

- GET /sets: all sets, with card count and how many cards are marked known
- GET /set?id=: one set with its cards
- POST /set: create a set
- DELETE /set?id=: delete a set and its cards
- PUT /card: save a card's rating
- GET /scores: the 10 most recent quiz scores
- GET /score?id=: one quiz result with every answer
- POST /score: save a quiz result
