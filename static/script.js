let allLogs = [];


async function uploadLogs() {

    const fileInput =
        document.getElementById("fileInput");

    if (!fileInput.files.length) {

        alert("Please select a CSV file");

        return;
    }

    const formData = new FormData();

    formData.append(
        "file",
        fileInput.files[0]
    );

    try {

        const response = await fetch(
            "/api/upload",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        document.getElementById(
            "uploadMessage"
        ).innerText =
            data.message ||
            data.error;

        if (response.ok) {

            loadData();

        }

    } catch (error) {

        alert(
            "Upload failed: " +
            error
        );

    }
}


async function loadData() {

    const statsResponse =
        await fetch("/api/stats");

    const stats =
        await statsResponse.json();

    document.getElementById(
        "total"
    ).innerText = stats.total;

    document.getElementById(
        "normal"
    ).innerText = stats.normal;

    document.getElementById(
        "anomalies"
    ).innerText = stats.anomalies;

    document.getElementById(
        "critical"
    ).innerText = stats.critical;


    const response =
        await fetch("/api/logs");

    allLogs =
        await response.json();

    renderLogs(allLogs);
}


function renderLogs(logs) {

    const table =
        document.getElementById(
            "logTable"
        );

    table.innerHTML = "";


    logs.forEach(log => {

        const row =
            document.createElement("tr");

        if (log.is_anomaly) {

            row.classList.add(
                "anomaly"
            );

        }


        row.innerHTML = `

            <td>
                ${log.timestamp}
            </td>

            <td>
                ${log.source}
            </td>

            <td>
                ${log.event_type}
            </td>

            <td>
                ${log.status}
            </td>

            <td>
                ${log.severity}
            </td>

            <td>
                <strong>
                    ${log.anomaly_score}
                </strong>
            </td>

            <td>

                ${
                    log.is_anomaly

                    ?

                    `<span class="badge badge-danger">
                        ⚠ ANOMALY
                    </span>`

                    :

                    `<span class="badge badge-normal">
                        ✓ NORMAL
                    </span>`
                }

            </td>

            <td>

                <button
                    class="view-btn"
                    onclick='showDetails(${JSON.stringify(log)})'
                >
                    View
                </button>

            </td>

        `;

        table.appendChild(row);

    });

}


function filterLogs() {

    const search =
        document.getElementById(
            "search"
        ).value.toLowerCase();

    const filter =
        document.getElementById(
            "filter"
        ).value;


    const filtered =
        allLogs.filter(log => {

            const text =
                JSON.stringify(log)
                .toLowerCase();

            const matchesSearch =
                text.includes(search);


            const matchesFilter =

                filter === "all"

                ||

                (
                    filter === "anomaly"
                    &&
                    log.is_anomaly
                )

                ||

                (
                    filter === "normal"
                    &&
                    !log.is_anomaly
                );


            return (
                matchesSearch
                &&
                matchesFilter
            );

        });


    renderLogs(filtered);

}


function showDetails(log) {

    document.getElementById(
        "modal"
    ).style.display = "block";


    document.getElementById(
        "details"
    ).innerHTML = `

        <h2>
            Log Details
        </h2>

        <div class="detail">
            <strong>Timestamp:</strong>
            ${log.timestamp}
        </div>

        <div class="detail">
            <strong>Source:</strong>
            ${log.source}
        </div>

        <div class="detail">
            <strong>Event:</strong>
            ${log.event_type}
        </div>

        <div class="detail">
            <strong>Status:</strong>
            ${log.status}
        </div>

        <div class="detail">
            <strong>Severity:</strong>
            ${log.severity}
        </div>

        <div class="detail">
            <strong>Message:</strong>
            ${log.message}
        </div>

        <div class="detail">
            <strong>Anomaly Score:</strong>
            ${log.anomaly_score}
        </div>

        <div class="detail">
            <strong>Detection Reason:</strong>
            ${log.anomaly_reason}
        </div>

        ${
            log.is_anomaly

            ?

            `<button
                class="ai-button"
                onclick="getAIExplanation(${log.id})"
            >
                🤖 Generate AI Explanation
            </button>`

            :

            `<p>
                ✓ This log was classified as normal.
            </p>`
        }

        <div id="aiResult"></div>

    `;

}


async function getAIExplanation(id) {

    const result =
        document.getElementById(
            "aiResult"
        );

    result.innerHTML =
        "<p>🤖 AI is analyzing the log...</p>";


    try {

        const response =
            await fetch(
                `/api/anomalies/${id}/explain`,
                {
                    method: "POST"
                }
            );

        const data =
            await response.json();


        if (data.error) {

            result.innerHTML =
                `<p>❌ ${data.error}</p>`;

            return;
        }


        result.innerHTML = `

            <div class="ai-result">

                <h3>
                    🤖 AI Explanation
                </h3>

                <p>
                    ${data.explanation}
                </p>

                <h3>
                    🔎 Likely Root Cause
                </h3>

                <p>
                    ${data.root_cause}
                </p>

                <h3>
                    🛠 Recommended Next Step
                </h3>

                <p>
                    ${data.next_step}
                </p>

            </div>

        `;

    } catch (error) {

        result.innerHTML =
            `<p>❌ AI request failed.</p>`;

    }

}


function closeModal() {

    document.getElementById(
        "modal"
    ).style.display = "none";

}


window.onclick = function(event) {

    const modal =
        document.getElementById(
            "modal"
        );

    if (event.target === modal) {

        modal.style.display = "none";

    }

};


loadData();