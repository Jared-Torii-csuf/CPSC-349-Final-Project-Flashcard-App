// =====================================
// study.js
// Shows one card at a time, reveals the
// answer, moves between cards, and saves
// how well the user knew each card.
// =====================================

let currentSet = null;      // the set with its cards
let order = [];             // order the cards are shown in
let position = 0;           // which card in "order" is showing
let answerShown = false;    // is the back of the card visible?



// =====================================
// Find which set to study, then load it
// =====================================

function startStudy() {

    sendRequest(
        "GET",
        "/sets",
        null,
        function(sets) {

            if (sets.length === 0) {

                showNoSets();

                return;
            }


            // Use ?set= from the URL, or the
            // first set if there isn't one

            let setId =
                Number(
                    getQueryValue("set")
                );

            let found = false;

            for (let i = 0; i < sets.length; i++) {

                if (sets[i].id === setId) {

                    found = true;

                }
            }

            if (found === false) {

                setId =
                    sets[0].id;

            }


            fillSetSelect(
                "setSelect",
                sets,
                setId,
                "study.html"
            );

            loadSet(
                setId
            );

        }
    );
}



// =====================================
// Retrieve one set with its cards
// =====================================

function loadSet(setId) {

    sendRequest(
        "GET",
        "/set?id=" + setId,
        null,
        function(set) {

            currentSet = set;


            // Card order: shuffled if the set
            // was saved with "Shuffle" checked

            order = [];

            for (let i = 0; i < set.cards.length; i++) {

                order.push(i);

            }

            if (set.shuffle === 1) {

                order =
                    shuffleArray(order);

            }

            position = 0;


            document.getElementById(
                "setTitle"
            ).textContent =
                set.name;

            document.getElementById(
                "quizLink"
            ).href =
                "quiz.html?set=" + set.id;


            if (set.cards.length === 0) {

                document.getElementById(
                    "cardSection"
                ).style.display =
                    "none";

                document.getElementById(
                    "ratingSection"
                ).style.display =
                    "none";

                return;
            }


            showCard();

            updateSummary();

        }
    );
}



// =====================================
// Show the card at the current position
// =====================================

function showCard() {

    const card =
        currentSet.cards[order[position]];

    const total =
        order.length;


    // Front of the card

    document.getElementById(
        "frontText"
    ).textContent =
        card.front;


    // Back starts hidden

    answerShown = false;

    showAnswer(false);


    // Progress tracker

    document.getElementById(
        "progressText"
    ).textContent =
        "Progress: Card " + (position + 1) +
        " of " + total;

    setProgress(
        document.getElementById("progressBar"),
        position + 1,
        total,
        (position + 1) + " / " + total
    );

    document.getElementById(
        "cardCounter"
    ).textContent =
        "Card " + (position + 1) + " / " + total;


    // Turn off Previous on the first card
    // and Next on the last card

    document.getElementById(
        "prevButton"
    ).disabled =
        (position === 0);

    document.getElementById(
        "nextButton"
    ).disabled =
        (position === total - 1);


    // Check the radio button that matches
    // this card's saved rating

    const radios =
        document.querySelectorAll(
            "input[name='rating']"
        );

    for (let i = 0; i < radios.length; i++) {

        radios[i].checked =
            (radios[i].value === card.rating);
    }

    showMessage(
        "ratingMessage",
        "",
        ""
    );
}



// =====================================
// Show or hide the back of the card
// =====================================

function showAnswer(visible) {

    const card =
        currentSet.cards[order[position]];

    const backText =
        document.getElementById(
            "backText"
        );

    const backHint =
        document.getElementById(
            "backHint"
        );

    const flipButton =
        document.getElementById(
            "flipButton"
        );

    const backCard =
        document.getElementById(
            "backCard"
        );


    if (visible === true) {

        backText.textContent =
            card.back;

        backHint.textContent =
            "Click to hide";

        flipButton.textContent =
            "Hide Answer";

        backCard.classList.remove(
            "hidden-answer"
        );

    }
    else {

        backText.textContent =
            "?";

        backHint.textContent =
            "Click to show the answer";

        flipButton.textContent =
            "Show Answer";

        backCard.classList.add(
            "hidden-answer"
        );

    }
}



function toggleAnswer() {

    answerShown =
        !answerShown;

    showAnswer(
        answerShown
    );
}



// =====================================
// Move to the previous / next card
// =====================================

function previousCard() {

    if (position > 0) {

        position--;

        showCard();

    }
}


function nextCard() {

    if (position < order.length - 1) {

        position++;

        showCard();

    }
}



// =====================================
// Shuffle the cards and start over
// =====================================

function shuffleCards() {

    order =
        shuffleArray(order);

    position = 0;

    showCard();

    showMessage(
        "ratingMessage",
        "Cards shuffled. Starting from the first card.",
        "info"
    );
}



// =====================================
// Save the rating for the current card
// =====================================

function saveRating() {

    const checked =
        document.querySelector(
            "input[name='rating']:checked"
        );


    if (checked === null) {

        showMessage(
            "ratingMessage",
            "Pick how well you knew this card first.",
            "error"
        );

        return;
    }


    const card =
        currentSet.cards[order[position]];

    const rating =
        checked.value;

    const body =
        "id=" + encodeURIComponent(card.id) +
        "&rating=" + encodeURIComponent(rating);


    sendRequest(
        "PUT",
        "/card",
        body,
        function() {

            // Update the card in memory too

            card.rating =
                rating;

            updateSummary();


            if (position < order.length - 1) {

                // Go to the next card

                nextCard();

                showMessage(
                    "ratingMessage",
                    "Saved. Here's the next card.",
                    "success"
                );

            }
            else {

                showMessage(
                    "ratingMessage",
                    "Saved. That was the last card - try the quiz!",
                    "success"
                );

            }

        }
    );
}



// =====================================
// Count the ratings for the whole set
// =====================================

function updateSummary() {

    let knew = 0;
    let almost = 0;
    let didnt = 0;
    let notRated = 0;


    for (let i = 0; i < currentSet.cards.length; i++) {

        const rating =
            currentSet.cards[i].rating;

        if (rating === "knew") {

            knew++;

        }
        else if (rating === "almost") {

            almost++;

        }
        else if (rating === "didnt") {

            didnt++;

        }
        else {

            notRated++;

        }
    }


    document.getElementById(
        "ratingSummary"
    ).textContent =
        "This set: " + knew + " knew it, " +
        almost + " almost, " +
        didnt + " didn't know, " +
        notRated + " not rated yet.";
}



// =====================================
// No sets exist yet
// =====================================

function showNoSets() {

    document.getElementById(
        "setTitle"
    ).textContent =
        "No flashcard sets yet";

    document.getElementById(
        "progressText"
    ).textContent =
        "Create a set first, then come back to study it.";

    document.getElementById(
        "setSelect"
    ).parentElement.style.display =
        "none";

    document.getElementById(
        "cardSection"
    ).style.display =
        "none";

    document.getElementById(
        "ratingSection"
    ).style.display =
        "none";
}



// =====================================
// Events
// =====================================

document.getElementById(
    "prevButton"
).addEventListener(
    "click",
    previousCard
);

document.getElementById(
    "nextButton"
).addEventListener(
    "click",
    nextCard
);

document.getElementById(
    "flipButton"
).addEventListener(
    "click",
    toggleAnswer
);

document.getElementById(
    "backCard"
).addEventListener(
    "click",
    toggleAnswer
);

document.getElementById(
    "shuffleButton"
).addEventListener(
    "click",
    shuffleCards
);

document.getElementById(
    "ratingForm"
).addEventListener(
    "submit",
    function(event) {

        // Save with JavaScript instead of
        // reloading the page

        event.preventDefault();

        saveRating();

    }
);


// Left / right arrow keys move between cards

document.addEventListener(
    "keydown",
    function(event) {

        if (currentSet === null ||
            currentSet.cards.length === 0) {

            return;
        }

        // Don't move while choosing from the dropdown

        if (event.target.tagName === "SELECT") {

            return;
        }

        if (event.key === "ArrowLeft") {

            previousCard();

        }
        else if (event.key === "ArrowRight") {

            nextCard();

        }
    }
);



// =====================================
// Load the set when the page opens
// =====================================

startStudy();
