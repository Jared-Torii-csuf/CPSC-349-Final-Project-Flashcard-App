// =====================================
// results.js
// Shows the score for one quiz, the
// answer to every question, and the
// user's progress on the set.
// =====================================



// =====================================
// Find which result to show, then load it
// =====================================

function startResults() {

    const scoreId =
        getQueryValue(
            "score"
        );


    if (scoreId !== null) {

        loadResult(
            scoreId
        );

        return;
    }


    // No ?score= in the URL: show the
    // most recent quiz instead

    sendRequest(
        "GET",
        "/scores",
        null,
        function(scores) {

            if (scores.length === 0) {

                showNoResults();

                return;
            }

            loadResult(
                scores[0].id
            );

        }
    );
}



// =====================================
// Retrieve one quiz result
// =====================================

function loadResult(scoreId) {

    sendRequest(
        "GET",
        "/score?id=" + encodeURIComponent(scoreId),
        null,
        function(score) {

            displayScore(score);

            displayReview(score.details);

            loadSetProgress(score);

        }
    );
}



// =====================================
// Score box and message
// =====================================

function displayScore(score) {

    const percent =
        Math.round(
            score.correct / score.total * 100
        );

    const missed =
        score.total - score.correct;


    document.getElementById(
        "resultTitle"
    ).textContent =
        "Quiz: " + score.setName;

    document.getElementById(
        "scorePercent"
    ).textContent =
        percent + "%";

    document.getElementById(
        "scoreCount"
    ).textContent =
        score.correct + " / " + score.total + " correct";


    // Pick a message and a color
    // based on the score

    let message = "";
    let color = "";

    if (percent >= 90) {

        message = "Excellent!";
        color = "mediumseagreen";

    }
    else if (percent >= 70) {

        message = "Nice work!";
        color = "mediumseagreen";

    }
    else if (percent >= 50) {

        message = "Getting there.";
        color = "orange";

    }
    else {

        message = "Keep studying.";
        color = "crimson";

    }


    if (missed === 0) {

        message =
            message + " You got every question right.";

    }
    else if (missed === 1) {

        message =
            message + " Review the question you missed below.";

    }
    else {

        message =
            message + " Review the " + missed +
            " questions you missed below.";

    }


    // Change the colors of the score box

    document.getElementById(
        "scoreBox"
    ).style.borderColor =
        color;

    document.getElementById(
        "scorePercent"
    ).style.color =
        color;

    document.getElementById(
        "scoreMessage"
    ).textContent =
        message;


    // Quiz score bar

    setProgress(
        document.getElementById("scoreBar"),
        score.correct,
        score.total,
        percent + "%"
    );


    // Buttons go back to the same set

    document.getElementById(
        "retakeLink"
    ).href =
        "quiz.html?set=" + score.setId;

    document.getElementById(
        "studyLink"
    ).href =
        "study.html?set=" + score.setId;
}



// =====================================
// One table row per question
// =====================================

function displayReview(details) {

    const reviewRows =
        document.getElementById(
            "reviewRows"
        );

    reviewRows.innerHTML = "";


    for (let i = 0; i < details.length; i++) {

        const item =
            details[i];

        const row =
            document.createElement(
                "tr"
            );


        // Remember if this row was missed,
        // for the "show only missed" filter

        if (item.isCorrect === false) {

            row.className =
                "missed-row";

        }


        const values = [
            i + 1,
            item.question,
            item.yourAnswer,
            item.correctAnswer
        ];

        for (let j = 0; j < values.length; j++) {

            const cell =
                document.createElement(
                    "td"
                );

            cell.textContent =
                values[j];

            row.appendChild(
                cell
            );
        }


        const resultCell =
            document.createElement(
                "td"
            );

        if (item.isCorrect) {

            resultCell.textContent =
                "Correct";

            resultCell.className =
                "correct";

        }
        else {

            resultCell.textContent =
                "Wrong";

            resultCell.className =
                "wrong";

        }

        row.appendChild(
            resultCell
        );

        reviewRows.appendChild(
            row
        );
    }
}



// =====================================
// "Show only the questions I missed"
// hides the correct rows
// =====================================

function filterRows() {

    const missedOnly =
        document.getElementById(
            "missedOnly"
        ).checked;

    const rows =
        document.querySelectorAll(
            "#reviewRows tr"
        );


    for (let i = 0; i < rows.length; i++) {

        if (missedOnly === true &&
            rows[i].className !== "missed-row") {

            rows[i].style.display =
                "none";

        }
        else {

            rows[i].style.display =
                "";

        }
    }
}



// =====================================
// "Cards you know" bar for this set
// =====================================

function loadSetProgress(score) {

    sendRequest(
        "GET",
        "/sets",
        null,
        function(sets) {

            for (let i = 0; i < sets.length; i++) {

                if (sets[i].id === score.setId) {

                    const known =
                        sets[i].knownCount || 0;

                    setProgress(
                        document.getElementById("knownBar"),
                        known,
                        sets[i].cardCount,
                        known + " / " + sets[i].cardCount
                    );

                    return;
                }
            }


            // The set was deleted after the quiz

            document.getElementById(
                "knownBar"
            ).parentElement.parentElement.style.display =
                "none";

        }
    );
}



// =====================================
// No quizzes taken yet
// =====================================

function showNoResults() {

    document.getElementById(
        "resultTitle"
    ).textContent =
        "No quiz results yet";

    document.getElementById(
        "scoreBox"
    ).style.display =
        "none";

    document.getElementById(
        "scoreMessage"
    ).textContent =
        "Take a quiz and your results will show up here.";

    document.getElementById(
        "reviewSection"
    ).style.display =
        "none";

    document.getElementById(
        "progressSection"
    ).style.display =
        "none";

    document.getElementById(
        "retakeLink"
    ).textContent =
        "Take a Quiz";
}



// =====================================
// Events
// =====================================

document.getElementById(
    "missedOnly"
).addEventListener(
    "change",
    filterRows
);



// =====================================
// Load the result when the page opens
// =====================================

startResults();
