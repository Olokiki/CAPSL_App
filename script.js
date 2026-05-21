let reports = [
  {
    id: "HSE-2026-128",
    title: "Oil spill near compressor unit 3",
    type: "Environmental",
    location: "Oben Plant",
    severity: "High",
    reporter: "John O.",
    owner: "Aisha Bello",
    status: "Open",
    due: "2026-05-23",
    description: "Oil sheen observed near compressor unit 3 drain channel.",
    action: "Contain spill, clean affected area, inspect seal condition, and upload disposal evidence.",
  },
  {
    id: "HSE-2026-127",
    title: "PPE not worn in work area",
    type: "Unsafe Act",
    location: "Egbaoma",
    severity: "Medium",
    reporter: "Samuel A.",
    owner: "Chidi Okoro",
    status: "In Progress",
    due: "2026-05-24",
    description: "Technician entered marked work area without eye protection.",
    action: "Pause work, re-brief team, issue correct PPE, and attach toolbox talk record.",
  },
  {
    id: "HSE-2026-126",
    title: "Electrical cable exposed",
    type: "Unsafe Condition",
    location: "Oben Plant",
    severity: "High",
    reporter: "Michael A.",
    owner: "Emeka Nwosu",
    status: "Closed",
    due: "2026-05-21",
    description: "Temporary cable insulation exposed near instrument panel.",
    action: "Isolate panel, replace cable sleeve, and confirm supervisor inspection.",
  },
  {
    id: "HSE-2026-125",
    title: "Permit board not updated",
    type: "Permit / Procedure Deviation",
    location: "Sapele West",
    severity: "Low",
    reporter: "James O.",
    owner: "Michael A.",
    status: "Open",
    due: "2026-05-27",
    description: "Permit board still showed yesterday's confined space activity.",
    action: "Update board and confirm permit handover routine with shift supervisor.",
  },
  {
    id: "HSE-2026-124",
    title: "Trip hazard on compressor walkway",
    type: "Unsafe Condition",
    location: "Lagos Workshop",
    severity: "Medium",
    reporter: "Aisha Bello",
    owner: "Samuel A.",
    status: "In Progress",
    due: "2026-05-26",
    description: "Hose crossing main workshop walkway without cable ramp.",
    action: "Install temporary ramp and reroute hose before end of shift.",
  },
];

const people = [
  { name: "Aisha Bello", role: "HSE Lead", initials: "AB" },
  { name: "Chidi Okoro", role: "Maintenance Supervisor", initials: "CO" },
  { name: "Emeka Nwosu", role: "Electrical Lead", initials: "EN" },
  { name: "Michael A.", role: "Operations Supervisor", initials: "MA" },
  { name: "Samuel A.", role: "Field Technician", initials: "SA" },
];

const titles = {
  dashboard: ["Dashboard", "Real-time overview of safety reports, open actions, and close-out performance."],
  report: ["Submit HSE Report", "Capture a safety observation and assign an accountable close-out owner."],
  actions: ["Action Close-Out", "Track who owns each corrective action and what still needs to be completed."],
  analytics: ["Reports & Analytics", "Management-level view of safety trends and close-out performance."],
  people: ["Assigned Personnel", "Monitor HSE responsibility and workload by person."],
  documents: ["Documents", "Audit-ready HSE templates, registers, and evidence packs."],
};

let activeStatusFilter = "All";

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(report) {
  if (report.status === "Closed") return false;
  return new Date(`${report.due}T00:00:00`) < new Date("2026-05-20T00:00:00");
}

function severityClass(severity) {
  return severity.toLowerCase();
}

function statusClass(status) {
  if (status === "Closed") return "closed";
  if (status === "In Progress") return "progress";
  return "open";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function metrics() {
  const total = reports.length;
  const closed = reports.filter((report) => report.status === "Closed").length;
  const open = reports.filter((report) => report.status !== "Closed").length;
  const overdue = reports.filter(isOverdue).length;
  const month = reports.filter((report) => report.id.includes("2026")).length;
  return [
    { label: "Total HSE Reports", value: total, icon: "TR" },
    { label: "Closed Reports", value: closed, icon: "CL" },
    { label: "Open Reports", value: open, icon: "OP" },
    { label: "Overdue Actions", value: overdue, icon: "OD" },
    { label: "Reports This Month", value: month, icon: "MO" },
  ];
}

function filteredReports() {
  const site = document.querySelector("#site-filter")?.value || "All";
  const term = (document.querySelector("#global-search")?.value || "").toLowerCase();
  return reports.filter((report) => {
    const siteMatch = site === "All" || report.location === site;
    const text = `${report.id} ${report.title} ${report.location} ${report.severity} ${report.owner} ${report.status}`.toLowerCase();
    return siteMatch && text.includes(term);
  });
}

function renderMetrics() {
  document.querySelector("#metric-grid").innerHTML = metrics()
    .map(
      (metric) => `
        <article class="metric-card">
          <div class="metric-icon">${metric.icon}</div>
          <div>
            <span class="label">${metric.label}</span>
            <strong>${metric.value}</strong>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderTable() {
  const rows = filteredReports();
  document.querySelector("#reports-table").innerHTML =
    rows
      .map(
        (report) => `
          <tr>
            <td>${report.id}</td>
            <td>${report.title}<br><span class="muted">${report.type}</span></td>
            <td>${report.location}</td>
            <td><span class="status ${severityClass(report.severity)}">${report.severity}</span></td>
            <td>${report.owner}<br><span class="muted">By ${report.reporter}</span></td>
            <td><span class="status ${statusClass(report.status)}">${report.status}</span></td>
            <td>${formatDate(report.due)}</td>
          </tr>
        `,
      )
      .join("") || `<tr><td colspan="7">No reports match your filter.</td></tr>`;
}

function renderCriticalList() {
  const critical = reports.filter((report) => report.severity === "High" && report.status !== "Closed");
  document.querySelector("#critical-list").innerHTML =
    critical
      .map(
        (report) => `
          <article class="stack-item">
            <strong>${report.title}</strong>
            <p>${report.location} - assigned to ${report.owner}. Due ${formatDate(report.due)}.</p>
          </article>
        `,
      )
      .join("") || `<article class="stack-item"><strong>No critical open actions</strong><p>High severity queue is currently clear.</p></article>`;
}

function renderActionBoard() {
  const statuses = ["Open", "In Progress", "Closed"];
  const filtered = activeStatusFilter === "All" ? reports : reports.filter((report) => report.status === activeStatusFilter);
  document.querySelector("#action-board").innerHTML = statuses
    .map((status) => {
      const items = filtered.filter((report) => report.status === status);
      return `
        <section class="action-column">
          <h3>${status} (${items.length})</h3>
          ${
            items
              .map(
                (report) => `
                  <article class="action-card">
                    <strong>${report.title}</strong>
                    <p>${report.action}</p>
                    <div class="card-meta">
                      <span class="status ${severityClass(report.severity)}">${report.severity}</span>
                      <span class="status ${statusClass(report.status)}">${report.status}</span>
                    </div>
                    <p class="muted">${report.id} - ${report.location} - ${report.owner} - Due ${formatDate(report.due)}</p>
                    <div class="card-actions">
                      ${report.status === "Open" ? `<button class="small-button" data-action="accept" data-id="${report.id}">Accept</button>` : ""}
                      ${report.status !== "Closed" ? `<button class="small-button primary" data-action="close" data-id="${report.id}">Close out</button>` : `<span class="pill good">Evidence accepted</span>`}
                    </div>
                  </article>
                `,
              )
              .join("") || `<p class="muted">No items</p>`
          }
        </section>
      `;
    })
    .join("");
}

function renderAnalytics() {
  const counts = ["High", "Medium", "Low"].map((severity) => ({
    severity,
    count: reports.filter((report) => report.severity === severity).length,
  }));
  const max = Math.max(...counts.map((item) => item.count), 1);
  document.querySelector("#severity-bars").innerHTML = counts
    .map(
      (item) => `
        <div class="bar-row">
          <strong>${item.severity}</strong>
          <div class="bar-track"><div class="bar-fill" style="width:${(item.count / max) * 100}%"></div></div>
          <span>${item.count}</span>
        </div>
      `,
    )
    .join("");
  const closed = reports.filter((report) => report.status === "Closed").length;
  document.querySelector("#close-rate").textContent = `${Math.round((closed / reports.length) * 100)}%`;
}

function renderPeople() {
  document.querySelector("#people-grid").innerHTML = people
    .map((person) => {
      const assigned = reports.filter((report) => report.owner === person.name && report.status !== "Closed");
      const high = assigned.filter((report) => report.severity === "High").length;
      return `
        <article class="person-card">
          <div class="person-avatar">${person.initials}</div>
          <strong>${person.name}</strong>
          <span>${person.role}</span>
          <p class="muted">${assigned.length} open action${assigned.length === 1 ? "" : "s"} - ${high} high severity</p>
        </article>
      `;
    })
    .join("");
}

function renderAll() {
  renderMetrics();
  renderTable();
  renderCriticalList();
  renderActionBoard();
  renderAnalytics();
  renderPeople();
}

function switchView(view, pushHash = true) {
  document.querySelectorAll(".view").forEach((section) => section.classList.remove("active"));
  document.querySelector(`#${view}-view`).classList.add("active");
  document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  document.querySelector("#page-title").textContent = titles[view][0];
  document.querySelector("#page-subtitle").textContent = titles[view][1];
  if (pushHash) window.location.hash = view;
}

function nextReportId() {
  const next = Math.max(...reports.map((report) => Number(report.id.split("-").pop()))) + 1;
  return `HSE-2026-${next}`;
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

document.querySelector("#hse-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  reports.unshift({
    id: nextReportId(),
    title: data.get("title"),
    type: data.get("type"),
    location: data.get("location"),
    severity: data.get("severity"),
    reporter: data.get("reporter"),
    owner: data.get("owner"),
    status: "Open",
    due: data.get("due"),
    description: data.get("description"),
    action: data.get("action"),
  });
  renderAll();
  switchView("actions");
  showToast("HSE report assigned. The action owner can now accept and close it out.");
});

document.querySelector("#action-board").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const report = reports.find((item) => item.id === button.dataset.id);
  if (!report) return;
  if (button.dataset.action === "accept") {
    report.status = "In Progress";
    showToast(`${report.owner} accepted ${report.id}.`);
  }
  if (button.dataset.action === "close") {
    report.status = "Closed";
    showToast(`${report.id} closed out with evidence trail.`);
  }
  renderAll();
});

document.querySelectorAll("[data-status-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeStatusFilter = button.dataset.statusFilter;
    document.querySelectorAll("[data-status-filter]").forEach((item) => item.classList.toggle("active", item === button));
    renderActionBoard();
  });
});

document.querySelector("#site-filter").addEventListener("change", renderTable);
document.querySelector("#global-search").addEventListener("input", renderTable);

document.querySelector("#notification-button").addEventListener("click", () => {
  showToast("7 notifications: 2 high severity actions, 3 due soon, 2 document reviews.");
});

document.querySelector("#rebalance-button").addEventListener("click", () => {
  showToast("Suggested rebalance: move one low severity Lagos action from Samuel A. to Michael A.");
});

document.querySelector("#generate-pack").addEventListener("click", () => {
  showToast("Audit pack generated for current HSE register and close-out evidence.");
});

const initialView = window.location.hash.replace("#", "");
if (titles[initialView]) switchView(initialView, false);
window.addEventListener("hashchange", () => {
  const view = window.location.hash.replace("#", "");
  if (titles[view]) switchView(view, false);
});

renderAll();
