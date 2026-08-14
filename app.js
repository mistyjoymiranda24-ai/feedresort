import {
    db
} from "./firebase-config.js";


import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


/*
==================================================
RATING SYSTEM
==================================================
*/

const ratingButtons =
    document.querySelectorAll(
        ".rating button"
    );

const ratingInput =
    document.getElementById(
        "feedbackRating"
    );


ratingButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            const rating =
                Number(
                    button.dataset.rating
                );

            ratingInput.value =
                rating;


            ratingButtons.forEach(
                star => {

                    const starRating =
                        Number(
                            star.dataset.rating
                        );

                    if (
                        starRating <= rating
                    ) {

                        star.classList.add(
                            "active"
                        );

                    } else {

                        star.classList.remove(
                            "active"
                        );

                    }

                }
            );

        }
    );

});


/*
==================================================
SUBMIT FEEDBACK
==================================================
*/

const feedbackForm =
    document.getElementById(
        "feedbackForm"
    );


feedbackForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const status =
            document.getElementById(
                "feedbackMessageStatus"
            );


        const rating =
            Number(
                ratingInput.value
            );


        if (rating === 0) {

            status.textContent =
                "Please select a rating.";

            status.style.color =
                "#d84335";

            return;

        }


        status.textContent =
            "Submitting feedback...";

        status.style.color =
            "#555";


        try {

            await addDoc(
                collection(
                    db,
                    "feedback"
                ),
                {

                    name:
                        document.getElementById(
                            "feedbackName"
                        ).value,

                    email:
                        document.getElementById(
                            "feedbackEmail"
                        ).value,

                    rating:
                        rating,

                    category:
                        document.getElementById(
                            "feedbackCategory"
                        ).value,

                    message:
                        document.getElementById(
                            "feedbackMessage"
                        ).value,

                    status:
                        "New",

                    createdAt:
                        serverTimestamp()

                }
            );


            status.textContent =
                "✓ Thank you! Your feedback has been submitted.";

            status.style.color =
                "#16815f";


            feedbackForm.reset();


            ratingInput.value = 0;


            ratingButtons.forEach(
                star => {

                    star.classList.remove(
                        "active"
                    );

                }
            );


            loadDashboard();

        }

        catch (error) {

            console.error(error);

            status.textContent =
                "Unable to submit feedback. Please try again.";

            status.style.color =
                "#d84335";

        }

    }
);


/*
==================================================
SUBMIT RESORT REPORT
==================================================
*/

const reportForm =
    document.getElementById(
        "reportForm"
    );


reportForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const status =
            document.getElementById(
                "reportMessageStatus"
            );


        status.textContent =
            "Submitting report...";

        status.style.color =
            "#555";


        try {

            await addDoc(
                collection(
                    db,
                    "reports"
                ),
                {

                    guestName:
                        document.getElementById(
                            "reportName"
                        ).value,

                    roomNumber:
                        document.getElementById(
                            "roomNumber"
                        ).value,

                    reportType:
                        document.getElementById(
                            "reportType"
                        ).value,

                    location:
                        document.getElementById(
                            "issueLocation"
                        ).value,

                    priority:
                        document.getElementById(
                            "priority"
                        ).value,

                    incidentDate:
                        document.getElementById(
                            "incidentDate"
                        ).value,

                    description:
                        document.getElementById(
                            "reportDescription"
                        ).value,

                    status:
                        "Pending",

                    createdAt:
                        serverTimestamp()

                }
            );


            status.textContent =
                "✓ Your report has been submitted successfully.";

            status.style.color =
                "#16815f";


            reportForm.reset();


            loadDashboard();

        }

        catch (error) {

            console.error(error);

            status.textContent =
                "Unable to submit report.";

            status.style.color =
                "#d84335";

        }

    }
);


/*
==================================================
LOAD FEEDBACK
==================================================
*/

async function getFeedback() {

    const feedbackQuery =
        query(
            collection(
                db,
                "feedback"
            ),
            orderBy(
                "createdAt",
                "desc"
            )
        );


    const snapshot =
        await getDocs(
            feedbackQuery
        );


    const feedback = [];


    snapshot.forEach(
        document => {

            feedback.push({

                id:
                    document.id,

                ...document.data()

            });

        }
    );


    return feedback;

}


/*
==================================================
LOAD REPORTS
==================================================
*/

async function getReports() {

    const reportsQuery =
        query(
            collection(
                db,
                "reports"
            ),
            orderBy(
                "createdAt",
                "desc"
            )
        );


    const snapshot =
        await getDocs(
            reportsQuery
        );


    const reports = [];


    snapshot.forEach(
        document => {

            reports.push({

                id:
                    document.id,

                ...document.data()

            });

        }
    );


    return reports;

}


/*
==================================================
DASHBOARD
==================================================
*/

async function loadDashboard() {

    const reportsList =
        document.getElementById(
            "reportsList"
        );


    try {

        const [
            feedback,
            reports
        ] = await Promise.all([
            getFeedback(),
            getReports()
        ]);


        /*
        TOTALS
        */

        document.getElementById(
            "totalFeedback"
        ).textContent =
            feedback.length;


        document.getElementById(
            "totalIssues"
        ).textContent =
            reports.length;


        document.getElementById(
            "totalReports"
        ).textContent =
            feedback.length +
            reports.length;


        /*
        AVERAGE RATING
        */

        if (feedback.length > 0) {

            const total =
                feedback.reduce(
                    (
                        sum,
                        item
                    ) =>
                        sum +
                        Number(
                            item.rating || 0
                        ),
                    0
                );


            const average =
                (
                    total /
                    feedback.length
                ).toFixed(1);


            document.getElementById(
                "averageRating"
            ).textContent =
                average;

        } else {

            document.getElementById(
                "averageRating"
            ).textContent =
                "0";

        }


        /*
        COMBINE
        */

        const combined = [

            ...feedback.map(
                item => ({
                    type:
                        "feedback",
                    data:
                        item
                })
            ),

            ...reports.map(
                item => ({
                    type:
                        "issue",
                    data:
                        item
                })
            )

        ];


        /*
        DISPLAY
        */

        if (
            combined.length === 0
        ) {

            reportsList.innerHTML = `

                <div class="no-reports">

                    No reports have been submitted yet.

                </div>

            `;

            return;

        }


        reportsList.innerHTML = "";


        combined
            .forEach(item => {

                const div =
                    document.createElement(
                        "div"
                    );


                div.className =
                    "report-item";


                if (
                    item.type ===
                    "feedback"
                ) {

                    const data =
                        item.data;


                    div.innerHTML = `

                        <div class="report-top">

                            <div class="report-title">
                                ⭐ Guest Feedback
                            </div>

                            <span class="badge feedback-badge">
                                ${data.rating}/5
                            </span>

                        </div>

                        <p>
                            <strong>Guest:</strong>
                            ${escapeHTML(data.name)}
                        </p>

                        <p>
                            <strong>Category:</strong>
                            ${escapeHTML(data.category)}
                        </p>

                        <p>
                            ${escapeHTML(data.message)}
                        </p>

                        <p>
                            <strong>Status:</strong>
                            ${escapeHTML(data.status)}
                        </p>

                    `;

                }

                else {

                    const data =
                        item.data;


                    div.innerHTML = `

                        <div class="report-top">

                            <div class="report-title">
                                🚨 ${escapeHTML(data.reportType)}
                            </div>

                            <span class="badge issue-badge">
                                ${escapeHTML(data.priority)}
                            </span>

                        </div>

                        <p>
                            <strong>Guest:</strong>
                            ${escapeHTML(data.guestName)}
                        </p>

                        <p>
                            <strong>Room:</strong>
                            ${escapeHTML(data.roomNumber)}
                        </p>

                        <p>
                            <strong>Location:</strong>
                            ${escapeHTML(data.location)}
                        </p>

                        <p>
                            <strong>Description:</strong>
                            ${escapeHTML(data.description)}
                        </p>

                        <p>
                            <strong>Status:</strong>
                            ${escapeHTML(data.status)}
                        </p>

                    `;

                }


                reportsList.appendChild(
                    div
                );

            });

    }

    catch (error) {

        console.error(error);


        reportsList.innerHTML = `

            <div class="no-reports">

                Unable to load reports.

            </div>

        `;

    }

}


/*
==================================================
REFRESH BUTTON
==================================================
*/

document
    .getElementById(
        "refreshReports"
    )
    .addEventListener(
        "click",
        loadDashboard
    );


/*
==================================================
SECURITY
==================================================
*/

function escapeHTML(value) {

    if (!value) {
        return "";
    }


    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value;


    return div.innerHTML;

}


/*
==================================================
INITIAL LOAD
==================================================
*/

loadDashboard();