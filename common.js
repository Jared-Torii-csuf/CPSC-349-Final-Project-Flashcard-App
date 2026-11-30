// =====================================
// common.js
// Helper functions used by every page.
// Load this file before the page's
// own script.
// =====================================



// =====================================
// Send an HTTP request to the server
// (same XMLHttpRequest steps as the
// Student Database demo)
//
// method    - "GET", "POST", "PUT", "DELETE"
// url       - for example "/sets"
// body      - null, a form string, or an object
//             (objects are sent as JSON)
// onSuccess - function that receives the
//             data the server sent back
// =====================================

function sendRequest(method, url, body, onSuccess) {

    const request =
        new XMLHttpRequest();


    request.open(
        method,
        url
    );


    let dataToSend = null;

    if (typeof body === "string") {

        // Form-encoded text, like the demo:
        // "id=3&rating=knew"

        request.setRequestHeader(
            "Content-Type",
            "application/x-www-form-urlencoded"
        );

        dataToSend = body;

    }
    else if (body !== null) {

        // A JavaScript object is sent as JSON

        request.setRequestHeader(
            "Content-Type",
            "application/json"
        );

        dataToSend =
            JSON.stringify(body);
    }


    request.onload =
        function() {

            // Convert the JSON text the
            // server sent into objects

            let data = null;

            try {

                data =
                    JSON.parse(
                        request.responseText
                    );

            }
            catch (error) {

                data = null;

            }


            if (request.status === 200) {

                onSuccess(data);

            }
            else {

                let text =
                    "Something went wrong (error " +
                    request.status + ").";

                if (data !== null && data.error) {

                    text = data.error + ".";

                }

                showPageError(text);
            }

        };


    request.onerror =
        function() {

            showPageError(
                "Can't reach the server. " +
                "Start it with \"node server.js\" and open " +
                "http://localhost:3000"
            );

        };


    request.send(
        dataToSend
    );
}



// =====================================
// Show an error banner at the top of
// <main> on any page
// =====================================

function showPageError(text) {

    let banner =
        document.getElementById(
            "pageError"
        );


    // Create the banner the first time

    if (banner === null) {

        banner =
            document.createElement(
                "p"
            );

        banner.id =
            "pageError";

        banner.className =
            "message error banner";

        const main =
            document.querySelector(
                "main"
            );

        main.insertBefore(
            banner,
            main.firstChild
        );
    }


    banner.textContent =
        text;
}



// =====================================
// Show a message in a <p> element.
// type is "error" or "success"
// =====================================

function showMessage(elementId, text, type) {

    const message =
        document.getElementById(
            elementId
        );

    message.textContent =
        text;

    message.className =
        "message " + type;
}



// =====================================
// Read a value from the query string,
// e.g. getQueryValue("set") returns "2"
// for study.html?set=2
// =====================================

function getQueryValue(name) {

    const parameters =
        new URLSearchParams(
            window.location.search
        );

    return parameters.get(
        name
    );
}



// =====================================
// Update a progress bar
//
// bar   - the .progress-inner element
// done  - how many are finished
// total - how many there are in all
// label - text shown inside the bar
// =====================================

function setProgress(bar, done, total, label) {

    let percent = 0;

    if (total > 0) {

        percent =
            Math.round(
                done / total * 100
            );
    }


    bar.style.width =
        percent + "%";


    // Hide the text when the bar is
    // too short to fit it

    if (percent >= 15) {

        bar.textContent =
            label;

    }
    else {

        bar.textContent =
            "";

    }
}



// =====================================
// Build a new progress bar element
// =====================================

function createProgressBar(done, total, label) {

    const outer =
        document.createElement(
            "div"
        );

    outer.className =
        "progress-outer";


    const inner =
        document.createElement(
            "div"
        );

    inner.className =
        "progress-inner";


    outer.appendChild(
        inner
    );


    setProgress(
        inner,
        done,
        total,
        label
    );

    return outer;
}



// =====================================
// Return a shuffled copy of an array
// (Fisher-Yates shuffle)
// =====================================

function shuffleArray(items) {

    const copy =
        items.slice();


    for (let i = copy.length - 1; i > 0; i--) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );

        const temp =
            copy[i];

        copy[i] =
            copy[j];

        copy[j] =
            temp;
    }

    return copy;
}



// =====================================
// Fill a <select> with every set and
// go to a page for the chosen set
// when the selection changes
// =====================================

function fillSetSelect(selectId, sets, currentId, pageName) {

    const select =
        document.getElementById(
            selectId
        );

    select.innerHTML = "";


    for (let i = 0; i < sets.length; i++) {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            sets[i].id;

        option.textContent =
            sets[i].name;

        if (sets[i].id === currentId) {

            option.selected =
                true;

        }

        select.appendChild(
            option
        );
    }


    select.addEventListener(
        "change",
        function() {

            window.location.href =
                pageName + "?set=" + select.value;

        }
    );
}
