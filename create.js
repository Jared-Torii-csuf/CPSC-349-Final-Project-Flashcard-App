// =====================================
// create.js
// Adds and removes card inputs, checks
// the form, and saves the new set.
// =====================================

// Gives every card input a unique id
// so each <label for="..."> still works
// after cards are removed

let nextCardNumber = 1;



// =====================================
// Add one Front/Back card input
// =====================================

function addCardInput() {

    const cardList =
        document.getElementById(
            "cardList"
        );

    const number =
        nextCardNumber;

    nextCardNumber++;


    // Container

    const cardDiv =
        document.createElement(
            "div"
        );

    cardDiv.className =
        "card-input";


    // Title row: "Card 1" and Remove button

    const top =
        document.createElement(
            "div"
        );

    top.className =
        "card-top";

    const title =
        document.createElement(
            "strong"
        );

    title.className =
        "card-title";

    const removeButton =
        document.createElement(
            "button"
        );

    removeButton.type =
        "button";

    removeButton.className =
        "button gray small-button";

    removeButton.textContent =
        "Remove";

    removeButton.addEventListener(
        "click",
        function() {

            removeCardInput(
                cardDiv
            );

        }
    );

    top.appendChild(
        title
    );

    top.appendChild(
        removeButton
    );


    // Front and back inputs side by side

    const row =
        document.createElement(
            "div"
        );

    row.className =
        "row";

    row.appendChild(
        createField(
            "front" + number,
            "Front (Term)",
            "front-input"
        )
    );

    row.appendChild(
        createField(
            "back" + number,
            "Back (Definition)",
            "back-input"
        )
    );


    cardDiv.appendChild(
        top
    );

    cardDiv.appendChild(
        row
    );

    cardList.appendChild(
        cardDiv
    );


    updateCardNumbers();

    return cardDiv;
}



// =====================================
// Build a label + text input
// =====================================

function createField(id, labelText, inputClass) {

    const group =
        document.createElement(
            "div"
        );

    group.className =
        "form-group box";


    const label =
        document.createElement(
            "label"
        );

    label.htmlFor =
        id;

    label.textContent =
        labelText;


    const input =
        document.createElement(
            "input"
        );

    input.type =
        "text";

    input.id =
        id;

    input.className =
        "field " + inputClass;


    // Clear the red error style as soon
    // as the user starts typing

    input.addEventListener(
        "input",
        function() {

            input.classList.remove(
                "input-error"
            );

            showMessage(
                "createMessage",
                "",
                ""
            );

        }
    );


    group.appendChild(
        label
    );

    group.appendChild(
        input
    );

    return group;
}



// =====================================
// Remove one card input
// =====================================

function removeCardInput(cardDiv) {

    const cards =
        document.querySelectorAll(
            ".card-input"
        );


    // Always keep at least one card

    if (cards.length === 1) {

        showMessage(
            "createMessage",
            "A set needs at least one card.",
            "error"
        );

        return;
    }

    cardDiv.remove();

    updateCardNumbers();
}



// =====================================
// Renumber "Card 1", "Card 2", ...
// and update the card count
// =====================================

function updateCardNumbers() {

    const titles =
        document.querySelectorAll(
            ".card-title"
        );

    for (let i = 0; i < titles.length; i++) {

        titles[i].textContent =
            "Card " + (i + 1);
    }


    const cardCount =
        document.getElementById(
            "cardCount"
        );

    cardCount.textContent =
        titles.length +
        (titles.length === 1 ? " card" : " cards");
}



// =====================================
// Check the form and save the set
// =====================================

function saveSet() {

    const nameInput =
        document.getElementById(
            "setName"
        );

    const name =
        nameInput.value.trim();

    const subject =
        document.getElementById(
            "subject"
        ).value;

    const shuffle =
        document.getElementById(
            "shuffle"
        ).checked;


    // Clear old error styles

    const errorInputs =
        document.querySelectorAll(
            ".input-error"
        );

    for (let i = 0; i < errorInputs.length; i++) {

        errorInputs[i].classList.remove(
            "input-error"
        );
    }


    // The set needs a name

    if (name === "") {

        nameInput.classList.add(
            "input-error"
        );

        nameInput.focus();

        showMessage(
            "createMessage",
            "Give your set a name.",
            "error"
        );

        return;
    }


    // Collect the cards

    const cardDivs =
        document.querySelectorAll(
            ".card-input"
        );

    const cards = [];

    for (let i = 0; i < cardDivs.length; i++) {

        const frontInput =
            cardDivs[i].querySelector(
                ".front-input"
            );

        const backInput =
            cardDivs[i].querySelector(
                ".back-input"
            );

        const front =
            frontInput.value.trim();

        const back =
            backInput.value.trim();


        // Skip cards that are completely empty

        if (front === "" && back === "") {

            continue;
        }


        // A card with only one side filled in

        if (front === "" || back === "") {

            let emptyInput =
                frontInput;

            if (back === "") {

                emptyInput =
                    backInput;

            }

            emptyInput.classList.add(
                "input-error"
            );

            emptyInput.focus();

            showMessage(
                "createMessage",
                "Card " + (i + 1) +
                " needs both a front and a back.",
                "error"
            );

            return;
        }

        cards.push(
            {
                front: front,
                back: back
            }
        );
    }


    if (cards.length === 0) {

        showMessage(
            "createMessage",
            "Fill in the front and back of at least one card.",
            "error"
        );

        return;
    }


    // Send the new set to the server

    const newSet = {
        name: name,
        subject: subject,
        shuffle: shuffle,
        cards: cards
    };

    sendRequest(
        "POST",
        "/set",
        newSet,
        function(data) {

            showMessage(
                "createMessage",
                "Saved \"" + name + "\" with " + cards.length +
                (cards.length === 1 ? " card." : " cards."),
                "success"
            );


            // Go study the new set

            window.location.href =
                "study.html?set=" + data.id;

        }
    );
}



// =====================================
// Button and form events
// =====================================

const addCardButton =
    document.getElementById(
        "addCardButton"
    );

addCardButton.addEventListener(
    "click",
    function() {

        const cardDiv =
            addCardInput();


        // Move the cursor into the new card

        cardDiv.querySelector(
            ".front-input"
        ).focus();

    }
);


const setNameInput =
    document.getElementById(
        "setName"
    );

setNameInput.addEventListener(
    "input",
    function() {

        setNameInput.classList.remove(
            "input-error"
        );

        showMessage(
            "createMessage",
            "",
            ""
        );

    }
);


const createForm =
    document.getElementById(
        "createForm"
    );

createForm.addEventListener(
    "submit",
    function(event) {

        // Stop the browser from reloading
        // the page; JavaScript saves instead

        event.preventDefault();

        saveSet();

    }
);



// =====================================
// Start with three empty cards
// =====================================

addCardInput();

addCardInput();

addCardInput();
