
const detailsContainer = document.getElementById("detailsContainer");

// Get report ID from the URL
const params = new URLSearchParams(window.location.search);
const reportId = params.get("id");

// Prevent HTML injection from report text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Format date
function formatDate(date) {
    if (!date) return "Not provided";

    const parts = date.substring(0, 10).split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Format time
function formatTime(time) {
    if (!time) return "Not provided";

    const parts = time.substring(11, 16).split(":");
    let hours = Number(parts[0]);
    const minutes = parts[1];

    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${period}`;
}

// Fetch individual report
async function loadItemDetails() {
    if (!reportId || !/^\d+$/.test(reportId)) {
        detailsContainer.innerHTML = "<p>Invalid report ID.</p>";
        return;
    }

    try {
        const response = await fetch(
            `https://findit-backend-9ta9.onrender.com/api/reports/${reportId}`
        );

        const report = await response.json();

        if (!response.ok) {
            throw new Error(report.message || "Report not found");
        }

        const image = report.imageUrl
            ? `https://findit-backend-9ta9.onrender.com${report.imageUrl}`
            : "";

        const type = report.reportType.toLowerCase();

        detailsContainer.innerHTML = `
            <div class="item-photo" style="height:250px">
                ${image
                ? `<img src="${escapeHTML(image)}"
                        alt="${escapeHTML(report.itemName)}"
                        style="width:100%;height:100%;object-fit:cover">`
                : "<span>📦</span>"
            }
                <span class="mini-tag ${type}">
                    ${escapeHTML(report.reportType)}
                </span>
            </div>

            <div class="item-info">
                <span class="item-category">
                    ${escapeHTML(report.category)}
                </span>

                <h2>${escapeHTML(report.itemName)}</h2>

                <p class="item-location">
                    ⌖ ${escapeHTML(report.location)}
                </p>

                <p style="margin-top:15px">
                    ${escapeHTML(report.description || "No description provided.")}
                </p>

                <p style="margin-top:15px">
                    <strong>Date:</strong>
                    ${formatDate(report.incidentDate)}
                </p>

                <p style="margin-top:8px">
                    <strong>Time:</strong>
                    ${formatTime(report.incidentTime)}
                </p>

                <div style="margin-top:20px;padding:15px;background:var(--surface);border-radius:12px">
                    <h3>Contact Information</h3>

                    <p style="margin-top:10px">
                        <strong>Name:</strong>
                        ${escapeHTML(report.contactName || "Not provided")}
                    </p>

                    <p style="margin-top:8px">
                        <strong>Phone:</strong>
                        ${escapeHTML(report.phoneNumber || "Not provided")}
                    </p>
                </div>

                <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">

                    <a class="btn btn-secondary" href="search.html">
                        ← Browse items
                    </a>

                    <button class="btn btn-secondary" id="editButton">
                        Edit Report
                    </button>

                    <button class="btn btn-primary" id="deleteButton"
                        style="background:#dc2626">
                        Delete Report
                    </button>

                </div>
            </div>
        `;
        
        const editButton = document.getElementById("editButton");

        editButton.addEventListener("click", () => {
            window.location.href = `edit.html?id=${reportId}`;
        });

        const deleteButton = document.getElementById("deleteButton");

        deleteButton.addEventListener("click", async () => {
            const confirmDelete = confirm(
                "Are you sure you want to delete this report?"
            );

            if (!confirmDelete) return;

            try {
                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                const deleteResponse = await fetch(`https://findit-backend-9ta9.onrender.com/api/reports/${reportId}`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                });

                const result = await deleteResponse.json();

                if (!deleteResponse.ok) {
                    throw new Error(result.message || "Failed to delete report");
                }

                alert("Report deleted successfully!");
                window.location.href = "search.html";

            } catch (error) {
                alert(error.message);
                deleteButton.disabled = false;
                deleteButton.textContent = "Delete Report";
            }
        });

    } catch (error) {
        detailsContainer.innerHTML = `
            <p>${escapeHTML(error.message)}</p>
            <a href="search.html">Back to Browse Items</a>
        `;
    }
}

loadItemDetails();
