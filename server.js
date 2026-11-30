import http from "node:http";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";


// =================================
// Work from this file's folder, so the
// pages and flashcards.db are found even
// when the server is started from
// another folder
// =================================

process.chdir(
    import.meta.dirname
);


// =================================
// Open/Create SQLite database
// =================================

const db = new DatabaseSync(
    "flashcards.db"
);


// =================================
// Create tables
// =================================

db.exec(`
    CREATE TABLE IF NOT EXISTS Sets (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        subject TEXT,

        shuffle INTEGER

    )
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS Cards (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        setId INTEGER,

        front TEXT,

        back TEXT,

        rating TEXT

    )
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS Scores (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        setId INTEGER,

        setName TEXT,

        date TEXT,

        correct INTEGER,

        total INTEGER,

        details TEXT

    )
`);



// =================================
// Add sample sets the first time
// the server runs (empty database)
// =================================

const setCount =
    db.prepare(
        "SELECT COUNT(*) AS count FROM Sets"
    ).get();

if (setCount.count === 0) {

    addSet(
        "CPSC 349 - HTML (Example Set)",
        "Computer Science",
        false,
        [
            { front: "What does HTML stand for?", back: "HyperText Markup Language" },
            { front: "Which tag creates an ordered list?", back: "<ol>" },
            { front: "What does the <th> tag do?", back: "Defines a header cell in a table" },
            { front: "Where does a GET form put its data?", back: "In the URL query string" },
            { front: "Where does a POST form put its data?", back: "In the request body" },
            { front: "Which attribute gives an image its text alternative?", back: "alt" }
        ]
    );

    addSet(
        "CPSC 349 - CSS (Example Set)",
        "Computer Science",
        false,
        [
            { front: "Which property makes an element a flex container?", back: "display: flex" },
            { front: "Which flexbox property centers items on the main axis?", back: "justify-content" },
            { front: "Which flexbox property centers items on the cross axis?", back: "align-items" },
            { front: "How do you select an element with id=\"main\"?", back: "#main" },
            { front: "What applies CSS only when a condition is true?", back: "A media query" }
        ]
    );
}



// =================================
// Insert a set and its cards.
// Returns the id of the new set.
// =================================

function addSet(name, subject, shuffle, cards) {

    const setStatement =
        db.prepare(`
            INSERT INTO Sets (name, subject, shuffle)
            VALUES (?, ?, ?)
        `);

    const result =
        setStatement.run(
            name,
            subject,
            shuffle ? 1 : 0
        );

    const setId =
        Number(result.lastInsertRowid);


    const cardStatement =
        db.prepare(`
            INSERT INTO Cards (setId, front, back, rating)
            VALUES (?, ?, ?, ?)
        `);

    for (let i = 0; i < cards.length; i++) {

        cardStatement.run(
            setId,
            cards[i].front,
            cards[i].back,
            ""
        );
    }

    return setId;
}



// =================================
// Helper: send a JSON response
// =================================

function sendJson(response, statusCode, data) {

    response.writeHead(
        statusCode,
        {
            "Content-Type":
                "application/json"
        }
    );

    response.end(
        JSON.stringify(data)
    );
}



// =================================
// Helper: read the request body
// =================================

function readBody(request, callback) {

    let body = "";

    request.on(
        "data",
        chunk => {

            body +=
                chunk.toString();

        }
    );

    request.on(
        "end",
        () => {

            callback(body);

        }
    );
}



// =================================
// Helper: send a file
// (html, css or js)
// =================================

function sendFile(response, fileName, contentType) {

    fs.readFile(
        fileName,
        (error, data) => {

            if (error) {

                response.statusCode =
                    404;

                response.end(
                    "File not found"
                );

                return;
            }

            response.writeHead(
                200,
                {
                    "Content-Type":
                        contentType
                }
            );

            response.end(
                data
            );

        }
    );
}



// =================================
// Create HTTP server
// =================================

const server = http.createServer(
    (request, response) => {

        console.log(
            request.method,
            request.url
        );


        // Split the URL into a path and
        // its query string (?id=1)

        const url =
            new URL(
                request.url,
                "http://localhost:3000"
            );

        const path =
            url.pathname;



        // =================================
        // GET /
        // Download home.html
        // =================================

        if (request.method === "GET" &&
            path === "/") {

            sendFile(
                response,
                "home.html",
                "text/html"
            );

            return;
        }



        // =================================
        // GET *.html, *.css, *.js
        // Download page files
        // =================================

        if (request.method === "GET" &&
            (path.endsWith(".html") ||
             path.endsWith(".css") ||
             path.endsWith(".js"))) {

            const fileName =
                path.substring(1);

            // Only allow files in this folder

            if (fileName.includes("/") ||
                fileName.includes("..")) {

                response.statusCode =
                    404;

                response.end(
                    "File not found"
                );

                return;
            }

            let contentType =
                "text/html";

            if (path.endsWith(".css")) {

                contentType =
                    "text/css";

            }
            else if (path.endsWith(".js")) {

                contentType =
                    "text/javascript";

            }

            sendFile(
                response,
                fileName,
                contentType
            );

            return;
        }



        // =================================
        // GET /sets
        // Return all sets with card counts
        // =================================

        if (request.method === "GET" &&
            path === "/sets") {

            try {

                const statement =
                    db.prepare(`
                        SELECT Sets.id,
                               Sets.name,
                               Sets.subject,
                               COUNT(Cards.id) AS cardCount,
                               SUM(CASE WHEN Cards.rating = 'knew'
                                        THEN 1 ELSE 0 END) AS knownCount
                        FROM Sets
                        LEFT JOIN Cards
                            ON Cards.setId = Sets.id
                        GROUP BY Sets.id
                        ORDER BY Sets.id
                    `);

                const sets =
                    statement.all();

                sendJson(
                    response,
                    200,
                    sets
                );

            }
            catch (error) {

                console.log(error);

                sendJson(
                    response,
                    500,
                    { error: "Database error" }
                );

            }

            return;
        }



        // =================================
        // GET /set?id=...
        // Return one set with its cards
        // =================================

        if (request.method === "GET" &&
            path === "/set") {

            const id =
                url.searchParams.get(
                    "id"
                );

            try {

                const set =
                    db.prepare(`
                        SELECT *
                        FROM Sets
                        WHERE id = ?
                    `).get(id);

                if (!set) {

                    sendJson(
                        response,
                        404,
                        { error: "Set not found" }
                    );

                    return;
                }

                set.cards =
                    db.prepare(`
                        SELECT *
                        FROM Cards
                        WHERE setId = ?
                        ORDER BY id
                    `).all(id);

                sendJson(
                    response,
                    200,
                    set
                );

            }
            catch (error) {

                console.log(error);

                sendJson(
                    response,
                    500,
                    { error: "Database error" }
                );

            }

            return;
        }



        // =================================
        // POST /set
        // Insert a new set (JSON body)
        // =================================

        if (request.method === "POST" &&
            path === "/set") {

            readBody(
                request,
                body => {

                    try {

                        const set =
                            JSON.parse(body);

                        if (!set.name ||
                            !set.cards ||
                            set.cards.length === 0) {

                            sendJson(
                                response,
                                400,
                                { error: "A set needs a name and at least one card" }
                            );

                            return;
                        }

                        const id =
                            addSet(
                                set.name,
                                set.subject,
                                set.shuffle,
                                set.cards
                            );

                        sendJson(
                            response,
                            200,
                            { id: id }
                        );

                    }
                    catch (error) {

                        console.log(error);

                        sendJson(
                            response,
                            500,
                            { error: "Error adding set" }
                        );

                    }

                }
            );

            return;
        }



        // =================================
        // DELETE /set?id=...
        // Delete a set and its cards
        // =================================

        if (request.method === "DELETE" &&
            path === "/set") {

            const id =
                url.searchParams.get(
                    "id"
                );

            try {

                db.prepare(
                    "DELETE FROM Cards WHERE setId = ?"
                ).run(id);

                const result =
                    db.prepare(
                        "DELETE FROM Sets WHERE id = ?"
                    ).run(id);

                if (result.changes > 0) {

                    sendJson(
                        response,
                        200,
                        { message: "Set deleted" }
                    );

                }
                else {

                    sendJson(
                        response,
                        404,
                        { error: "Set not found" }
                    );

                }

            }
            catch (error) {

                console.log(error);

                sendJson(
                    response,
                    500,
                    { error: "Error deleting set" }
                );

            }

            return;
        }



        // =================================
        // PUT /card
        // Update the rating of one card
        // (form-encoded body: id, rating)
        // =================================

        if (request.method === "PUT" &&
            path === "/card") {

            readBody(
                request,
                body => {

                    const parameters =
                        new URLSearchParams(
                            body
                        );

                    const id =
                        parameters.get(
                            "id"
                        );

                    const rating =
                        parameters.get(
                            "rating"
                        );

                    try {

                        const result =
                            db.prepare(`
                                UPDATE Cards
                                SET rating = ?
                                WHERE id = ?
                            `).run(
                                rating,
                                id
                            );

                        if (result.changes > 0) {

                            sendJson(
                                response,
                                200,
                                { message: "Card updated" }
                            );

                        }
                        else {

                            sendJson(
                                response,
                                404,
                                { error: "Card not found" }
                            );

                        }

                    }
                    catch (error) {

                        console.log(error);

                        sendJson(
                            response,
                            500,
                            { error: "Error updating card" }
                        );

                    }

                }
            );

            return;
        }



        // =================================
        // GET /scores
        // Return the 10 most recent scores
        // =================================

        if (request.method === "GET" &&
            path === "/scores") {

            try {

                const scores =
                    db.prepare(`
                        SELECT id, setId, setName, date, correct, total
                        FROM Scores
                        ORDER BY id DESC
                        LIMIT 10
                    `).all();

                sendJson(
                    response,
                    200,
                    scores
                );

            }
            catch (error) {

                console.log(error);

                sendJson(
                    response,
                    500,
                    { error: "Database error" }
                );

            }

            return;
        }



        // =================================
        // GET /score?id=...
        // Return one quiz result with the
        // answer for every question
        // =================================

        if (request.method === "GET" &&
            path === "/score") {

            const id =
                url.searchParams.get(
                    "id"
                );

            try {

                const score =
                    db.prepare(
                        "SELECT * FROM Scores WHERE id = ?"
                    ).get(id);

                if (!score) {

                    sendJson(
                        response,
                        404,
                        { error: "Score not found" }
                    );

                    return;
                }

                score.details =
                    JSON.parse(
                        score.details
                    );

                sendJson(
                    response,
                    200,
                    score
                );

            }
            catch (error) {

                console.log(error);

                sendJson(
                    response,
                    500,
                    { error: "Database error" }
                );

            }

            return;
        }



        // =================================
        // POST /score
        // Save a quiz result (JSON body)
        // =================================

        if (request.method === "POST" &&
            path === "/score") {

            readBody(
                request,
                body => {

                    try {

                        const score =
                            JSON.parse(body);

                        const result =
                            db.prepare(`
                                INSERT INTO Scores
                                (setId, setName, date, correct, total, details)
                                VALUES (?, ?, ?, ?, ?, ?)
                            `).run(
                                score.setId,
                                score.setName,
                                score.date,
                                score.correct,
                                score.total,
                                JSON.stringify(score.details)
                            );

                        sendJson(
                            response,
                            200,
                            { id: Number(result.lastInsertRowid) }
                        );

                    }
                    catch (error) {

                        console.log(error);

                        sendJson(
                            response,
                            500,
                            { error: "Error saving score" }
                        );

                    }

                }
            );

            return;
        }



        // =================================
        // 404
        // =================================

        response.statusCode =
            404;

        response.end(
            "Page not found"
        );

    }
);



// =================================
// Start server
// =================================

// Explain the most common startup problem:
// another program is already using port 3000

server.on(
    "error",
    error => {

        if (error.code === "EADDRINUSE") {

            console.log(
                "Port 3000 is already in use. Stop the other " +
                "server (or close its terminal) and try again."
            );

        }
        else {

            console.log(error);

        }

        process.exit(1);

    }
);


server.listen(
    3000,
    () => {

        console.log(
            "Server running at " +
            "http://localhost:3000"
        );

    }
);
