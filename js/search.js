
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const listingGrid = document.getElementById("listingGrid");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");

let allItems = [];

// Convert database reports into frontend format
function formatReport(report) {
    return {
        id: report.reportId,
        itemName: report.itemName,
        type: report.reportType.toLowerCase(),
        category: report.category,
        location: report.location,
        description: report.description || "",
        date: report.incidentDate
            ? report.incidentDate.substring(0, 10)
            : "",
        image: report.imageUrl
            ? `https://findit-backend-9ta9.onrender.com${report.imageUrl}`
            : ""
    };
}

// Fetch reports from SQL Server
async function loadReports() {
    try {
        resultCount.textContent = "Loading reports...";

        const response = await fetch("https://findit-backend-9ta9.onrender.com/api/reports");

        if (!response.ok) {
            throw new Error("Could not load reports.");
        }

        const data = await response.json();

        allItems = data.map(formatReport);

        renderListings();

    } catch (error) {
        console.error("Error loading reports:", error);

        resultCount.textContent = "Could not connect to the server.";
        listingGrid.hidden = true;
        emptyState.hidden = false;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Search and filter reports
function renderListings() {
    const term = searchInput.value.trim().toLowerCase();
    const type = statusFilter.value;
    const category = categoryFilter.value;

    const filtered = allItems.filter(item => {

        const matchesTerm =
            !term ||
            item.itemName.toLowerCase().includes(term) ||
            item.location.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term);

        const matchesType =
            type === "all" || item.type === type;

        const matchesCategory =
            category === "all" || item.category === category;

        return matchesTerm && matchesType && matchesCategory;
    });

    listingGrid.innerHTML = filtered.map(item => {

        const visual = item.image
            ? `<img src="${escapeHTML(item.image)}" alt="Item image"
                style="width:100%;height:100%;object-fit:cover">`
            : `<span>📦</span>`;

        return `
            <article class="item-card"
                style="cursor:pointer"
                role="link"
                tabindex="0"
                onclick="window.location.href='details.html?id=${Number(item.id)}'"
                onkeydown="if(event.key === 'Enter') window.location.href='details.html?id=${Number(item.id)}'">

                <div class="item-photo">
                    ${visual}
                    <span class="mini-tag ${escapeHTML(item.type)}">
                        ${escapeHTML(item.type.toUpperCase())}
                    </span>
                </div>

                <div class="item-info">
                    <span class="item-category">
                        ${escapeHTML(item.category)}
                    </span>

                    <h3>${escapeHTML(item.itemName)}</h3>

                    <p class="item-location">
                        ⌖ ${escapeHTML(item.location)}
                    </p>

                    <p class="item-description">
                        ${escapeHTML(item.description)}
                    </p>

                    ${item.date
                        ? `<p class="item-location">Date: ${escapeHTML(item.date)}</p>`
                        : ""}
                </div>
            </article>
        `;
    }).join("");

    resultCount.textContent =
        `Showing ${filtered.length} of ${allItems.length} listings`;

    emptyState.hidden = filtered.length !== 0;
    listingGrid.hidden = filtered.length === 0;
}

// Search events
searchInput.addEventListener("input", renderListings);

statusFilter.addEventListener("change", renderListings);

categoryFilter.addEventListener("change", renderListings);

// Reset filters
document.getElementById("resetFilters").addEventListener("click", () => {
    searchInput.value = "";
    statusFilter.value = "all";
    categoryFilter.value = "all";

    renderListings();
});

// Load reports when page opens
loadReports();
