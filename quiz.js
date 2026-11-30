// =====================================
// quiz.js
// Builds a multiple-choice quiz from the
// cards in a set, tracks answers, grades
// the quiz and saves the result.
// =====================================

let quizSet = null;     // the set the quiz is about
let questions = [];     // { question, correctAnswer, options }



// =====================================
// Find which set to quiz on, then load it
// =====================================

function startQuiz() {

    sendRequest(
        "GET",
        "/sets",
        null,
        function(sets) {

            if (sets.length === 0) {

                showQuizProblem(
                    "No flashcard sets yet",
                    "Create a set first, then come back to take a quiz."
                );

                document.getElementById(
                    "setSelect"
                ).parentElement.style.display =
                    "none";

                return;
            }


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
                "quiz.html"
            );

            loadQuiz(
                setId
            );

        }
    );
}



// =====================================
// Retrieve the set and build questions
// =====================================

function loadQuiz(setId) {

    sendRequest(
        "GET",
        "/set?id=" + setId,
        null,
        function(set) {

            quizSet = set;

            document.getElementById(
                "backLink"
            ).href =
                "study.html?set=" + set.id;


            // Multiple choice needs at least
            // two different answers

            if (set.cards.length < 2) {

                showQuizProblem(
                    "Quiz: " + set.name,
                    "A quiz needs at least 2 cards. Add more cards to this set first."
                );

                return;
            }


            questions =
                buildQuestions(
                    set.cards
                );

            document.getElementById(
                "quizTitle"
            ).textContent =
                "Quiz: " + set.name;

            document.getElementById(
                "quizInfo"
            ).textContent =
                questions.length +
                " questions. Pick the answer that matches each term, then click Submit Quiz.";

            displayQuestions();

            updateAnswered();

        }
    );
}



// =====================================
// Make one question per card.
// The choices are the correct back plus
// up to 3 backs from other cards.
// =====================================

function buildQuestions(cards) {

    const list = [];

    const shuffledCards =
        shuffleArray(cards);


    for (let i = 0; i < shuffledCards.length; i++) {

        const card =
            shuffledCards[i];


        // Wrong answers: other cards' backs
        // (no duplicates, not the right answer)

        const wrongAnswers = [];

        for (let j = 0; j < cards.length; j++) {

            const back =
                cards[j].back;

            if (back !== card.back &&
                wrongAnswers.indexOf(back) === -1) {

                wrongAnswers.push(back);

            }
        }


        const options =
            shuffleArray(
                [card.back].concat(
                    shuffleArray(wrongAnswers).slice(0, 3)
                )
            );


        list.push(
            {
                question: card.front,
                correctAnswer: card.back,
                options: options
            }
        );
    }

    return list;
}



// =====================================
// Create the question elements
// =====================================

function displayQuestions() {

    const questionList =
        document.getElementById(
            "questionList"
        );

    questionList.innerHTML = "";


    for (let i = 0; i < questions.length; i++) {

        const item =
            questions[i];


        const questionDiv =
            document.createElement(
                "div"
            );

        questionDiv.className =
            "question";

        questionDiv.id =
            "question" + i;


        const text =
            document.createElement(
                "p"
            );

        text.textContent =
            (i + 1) + ". " + item.question;

        questionDiv.appendChild(
            text
        );


        // One radio button per choice

        for (let j = 0; j < item.options.length; j++) {

            const radioId =
                "q" + i + "option" + j;

            const radio =
                document.createElement(
                    "input"
                );

            radio.type =
                "radio";

            radio.id =
                radioId;

            radio.name =
                "q" + i;

            radio.value =
                item.options[j];


            const label =
                document.createElement(
                    "label"
                );

            label.htmlFor =
                radioId;

            label.textContent =
                item.options[j];


            questionDiv.appendChild(
                radio
            );

            questionDiv.appendChild(
                label
            );

            questionDiv.appendChild(
                document.createElement("br")
            );
        }

        questionList.appendChild(
            questionDiv
        );
    }
}



// =====================================
// Return the answer chosen for question i
// (or null if it hasn't been answered)
// =====================================

function getAnswer(i) {

    const checked =
        document.querySelector(
            "input[name='q" + i + "']:checked"
        );

    if (checked === null) {

        return null;
    }

    return checked.value;
}



// =====================================
// Update the "answered" progress bar
// =====================================

function updateAnswered() {

    let answered = 0;

    for (let i = 0; i < questions.length; i++) {

        if (getAnswer(i) !== null) {

            answered++;

            // Remove the red outline once
            // the question is answered

            document.getElementById(
                "question" + i
            ).classList.remove(
                "unanswered"
            );
        }
    }

    setProgress(
        document.getElementById("answeredBar"),
        answered,
        questions.length,
        answered + " / " + questions.length + " answered"
    );


    // Clear the "answer every question"
    // warning once everything is answered

    if (answered === questions.length) {

        showMessage(
            "quizMessage",
            "",
            ""
        );
    }
}



// =====================================
// Grade the quiz and save the result
// =====================================

function submitQuiz() {

    // Every question must be answered

    let firstMissing = null;
    let missing = 0;

    for (let i = 0; i < questions.length; i++) {

        if (getAnswer(i) === null) {

            missing++;

            const questionDiv =
                document.getElementById(
                    "question" + i
                );

            questionDiv.classList.add(
                "unanswered"
            );

            if (firstMissing === null) {

                firstMissing =
                    questionDiv;

            }
        }
    }


    if (missing > 0) {

        showMessage(
            "quizMessage",
            "Answer every question before submitting (" +
            missing + " left). They're outlined in red.",
            "error"
        );

        firstMissing.scrollIntoView();

        return;
    }


    // Grade each question

    let correct = 0;

    const details = [];

    for (let i = 0; i < questions.length; i++) {

        const yourAnswer =
            getAnswer(i);

        const isCorrect =
            (yourAnswer === questions[i].correctAnswer);

        if (isCorrect) {

            correct++;

        }

        details.push(
            {
                question: questions[i].question,
                yourAnswer: yourAnswer,
                correctAnswer: questions[i].correctAnswer,
                isCorrect: isCorrect
            }
        );
    }


    // Save the result, then open the
    // Results page for it

    const result = {
        setId: quizSet.id,
        setName: quizSet.name,
        date: new Date().toLocaleDateString(),
        correct: correct,
        total: questions.length,
        details: details
    };

    sendRequest(
        "POST",
        "/score",
        result,
        function(data) {

            window.location.href =
                "results.html?score=" + data.id;

        }
    );
}



// =====================================
// Show a message instead of a quiz
// =====================================

function showQuizProblem(title, text) {

    document.getElementById(
        "quizTitle"
    ).textContent =
        title;

    document.getElementById(
        "quizInfo"
    ).textContent =
        text;

    document.getElementById(
        "quizSection"
    ).style.display =
        "none";
}



// =====================================
// Events
// =====================================

const quizForm =
    document.getElementById(
        "quizForm"
    );


// Any radio button change updates
// the progress bar

quizForm.addEventListener(
    "change",
    function() {

        updateAnswered();

    }
);


quizForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        submitQuiz();

    }
);



// =====================================
// Build the quiz when the page opens
// =====================================

startQuiz();
