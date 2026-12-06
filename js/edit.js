if (!localStorage.getItem("token")) {
    alert("Please login before editing a report.");
    window.location.href = "login.html";
}
const editForm = document.getElementById("report-form");

const params = new URLSearchParams(window.location.search);
const reportId = params.get("id");

// Load existing report details
async function loadReport() {
    try {
        const response = await fetch(
            `https://findit-backend-9ta9.onrender.com/api/reports/${reportId}`
        );

        const report = await response.json();

        if (!response.ok) {
            throw new Error(report.message || "Report not found");
        }

        document.getElementById("item-name").value = report.itemName;
        document.getElementById("category").value = report.category;
        document.getElementById("location").value = report.location;
        document.getElementById("date").value =
            report.incidentDate.substring(0, 10);

        document.getElementById("time").value =
            report.incidentTime
                ? report.incidentTime.substring(11, 16)
                : "";

        document.getElementById("description").value =
            report.description || "";

        document.getElementById("contactName").value =
            report.contactName || "";

        document.getElementById("phoneNumber").value =
            report.phoneNumber || "";

        document.querySelector(
            `input[name="type"][value="${report.reportType}"]`
        ).checked = true;

    } catch (error) {
        alert(error.message);
    }
}

// Save edited report
editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const updatedReport = {
        reportType: document.querySelector(
            'input[name="type"]:checked'
        )?.value,
        itemName: document.getElementById("item-name").value.trim(),
        category: document.getElementById("category").value,
        location: document.getElementById("location").value.trim(),
        incidentDate: document.getElementById("date").value,
        incidentTime: document.getElementById("time").value || null,
        description: document.getElementById("description").value.trim(),
        contactName: document.getElementById("contactName").value.trim(),
        phoneNumber: document.getElementById("phoneNumber").value.trim()
    };

    try {
        const response = await fetch(
            `https://findit-backend-9ta9.onrender.com/api/reports/${reportId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(updatedReport)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update report");
        }

        alert("Report updated successfully!");
        window.location.href = `details.html?id=${reportId}`;

    } catch (error) {
        alert(error.message);
    }
});

loadReport();
