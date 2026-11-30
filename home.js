// =====================================
// home.js
// Shows the flashcard sets and recent
// quiz scores, and deletes sets in
// edit mode.
// =====================================

let editMode = false;



// =====================================
// Retrieve sets from server
// =====================================

function loadSets() {

    sendRequest(
        "GET",
        "/sets",
        null,
        function(sets) {

            displaySets(sets);

        }
    );
}



// =====================================
// Display one card for each set
// =====================================

function displaySets(sets) {

    const setList =
        document.getElementById(
            "setList"
        );


    // Remove existing elements

    setList.innerHTML = "";


    // No sets yet

    if (sets.length === 0) {

        const empty =
            document.createElement(
                "p"
            );

        empty.textContent =
            "You don't have any flashcard sets yet. " +
            "Click \"Create New Set\" to make your first one.";

        setList.appendChild(
            empty
        );

        return;
    }


    for (let i = 0; i < sets.length; i++) {

        const set =
            sets[i];

        const known =
            set.knownCount || 0;


        // Container

        const setCard =
            document.createElement(
                "article"
            );

        setCard.className =
            "set-card";


        // Checkbox for edit mode

        if (editMode === true) {

            const checkLabel =
                document.createElement(
                    "label"
                );

            checkLabel.className =
                "delete-label";

            const checkBox =
                document.createElement(
                    "input"
                );

            checkBox.type =
                "checkbox";

            checkBox.className =
                "delete-checkbox";

            checkBox.value =
                set.id;

            checkLabel.appendChild(
                checkBox
            );

            checkLabel.appendChild(
                document.createTextNode(
                    " Select to delete"
                )
            );

            setCard.appendChild(
                checkLabel
            );
        }


        // Name

        const name =
            document.createElement(
                "h3"
            );

        name.textContent =
            set.name;


        // Card count and subject

        const details =
            document.createElement(
                "p"
            );

        details.textContent =
            set.cardCount + " cards - " +
            set.subject;


        // Progress bar: cards marked "I knew it"

        const progressBar =
            createProgressBar(
                known,
                set.cardCount,
                known + " / " + set.cardCount
            );

        const progressText =
            document.createElement(
                "p"
            );

        progressText.className =
            "small-text";

        progressText.textContent =
            known + " of " + set.cardCount +
            " cards marked \"I knew it\"";


        // Study and Quiz links for this set

        const links =
            document.createElement(
                "p"
            );

        links.className =
            "links";

        const studyLink =
            document.createElement(
                "a"
            );

        studyLink.className =
            "button";

        studyLink.href =
            "study.html?set=" + set.id;

        studyLink.textContent =
            "Study";

        const quizLink =
            document.createElement(
                "a"
            );

        quizLink.className =
            "button gray";

        quizLink.href =
            "quiz.html?set=" + set.id;

        quizLink.textContent =
            "Quiz";

        links.appendChild(
            studyLink
        );

        links.appendChild(
            quizLink
        );


        // Put the card together

        setCard.appendChild(
            name
        );

        setCard.appendChild(
            details
        );

        setCard.appendChild(
            progressBar
        );

        setCard.appendChild(
            progressText
        );

        setCard.appendChild(
            links
        );

        setList.appendChild(
            setCard
        );
    }
}



// =====================================
// Retrieve recent scores from server
// =====================================

function loadScores() {

    sendRequest(
        "GET",
        "/scores",
        null,
        function(scores) {

            displayScores(scores);

        }
    );
}



// =====================================
// Display one table row per score
// =====================================

function displayScores(scores) {

    const scoreRows =
        document.getElementById(
            "scoreRows"
        );

    const noScores =
        document.getElementById(
            "noScores"
        );


    scoreRows.innerHTML = "";


    if (scores.length === 0) {

        noScores.style.display =
            "block";

        return;
    }

    noScores.style.display =
        "none";


    for (let i = 0; i < scores.length; i++) {

        const score =
            scores[i];

        const row =
            document.createElement(
                "tr"
            );


        const setCell =
            document.createElement(
                "td"
            );

        setCell.textContent =
            score.setName;


        const dateCell =
            document.createElement(
                "td"
            );

        dateCell.textContent =
            score.date;


        const scoreCell =
            document.createElement(
                "td"
            );

        scoreCell.textContent =
            score.correct + " / " + score.total;


        const linkCell =
            document.createElement(
                "td"
            );

        const link =
            document.createElement(
                "a"
            );

        link.href =
            "results.html?score=" + score.id;

        link.textContent =
            "View";

        linkCell.appendChild(
            link
        );


        row.appendChild(
            setCell
        );

        row.appendChild(
            dateCell
        );

        row.appendChild(
            scoreCell
        );

        row.appendChild(
            linkCell
        );

        scoreRows.appendChild(
            row
        );
    }
}



// =====================================
// Edit button: first click enters edit
// mode, second click deletes the
// selected sets
// =====================================

const editButton =
    document.getElementById(
        "editButton"
    );

const cancelButton =
    document.getElementById(
        "cancelButton"
    );


editButton.addEventListener(
    "click",
    function() {

        if (editMode === false) {

            enterEditMode();

        }
        else {

            deleteSelectedSets();

        }

    }
);


cancelButton.addEventListener(
    "click",
    function() {

        exitEditMode();

    }
);



// =====================================
// Enter edit mode
// =====================================

function enterEditMode() {

    editMode = true;

    editButton.textContent =
        "Delete Selected";

    editButton.className =
        "button danger";

    cancelButton.style.display =
        "inline-block";

    showMessage(
        "homeMessage",
        "Check the sets you want to delete, then click \"Delete Selected\".",
        "info"
    );

    loadSets();
}



// =====================================
// Leave edit mode
// =====================================

function exitEditMode() {

    editMode = false;

    editButton.textContent =
        "Edit";

    editButton.className =
        "button gray";

    cancelButton.style.display =
        "none";

    showMessage(
        "homeMessage",
        "",
        ""
    );

    loadSets();
}



// =====================================
// Delete selected sets
// =====================================

function deleteSelectedSets() {

    const checkBoxes =
        document.querySelectorAll(
            ".delete-checkbox"
        );


    // Collect the ids of checked sets

    const ids = [];

    for (let i = 0; i < checkBoxes.length; i++) {

        if (checkBoxes[i].checked === true) {

            ids.push(
                checkBoxes[i].value
            );

        }
    }


    if (ids.length === 0) {

        showMessage(
            "homeMessage",
            "Select at least one set to delete.",
            "error"
        );

        return;
    }


    const sure =
        confirm(
            "Delete " + ids.length +
            (ids.length === 1 ? " set" : " sets") +
            "? This can't be undone."
        );

    if (sure === false) {

        return;
    }


    // Delete each set. When the last
    // request finishes, refresh the list.

    let finished = 0;

    for (let i = 0; i < ids.length; i++) {

        sendRequest(
            "DELETE",
            "/set?id=" + encodeURIComponent(ids[i]),
            null,
            function() {

                finished++;

                if (finished === ids.length) {

                    exitEditMode();

                    showMessage(
                        "homeMessage",
                        "Deleted " + ids.length +
                        (ids.length === 1 ? " set." : " sets."),
                        "success"
                    );
                }

            }
        );
    }
}



// =====================================
// Load data when the page opens
// =====================================

loadSets();

loadScores();
