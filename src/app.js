const seed = {
  currentUserId: "emp-1",
  selectedEmployeeId: "emp-1",
  activeQuarter: "Q1",
  cycles: [
    ["Phase 1 - Goal Setting", "1 May", "Goal Creation, Submission & Approval"],
    ["Q1 Check-in", "July", "Progress Update - Planned vs. Actual"],
    ["Q2 Check-in", "October", "Progress Update - Planned vs. Actual"],
    ["Q3 Check-in", "January", "Progress Update - Planned vs. Actual"],
    ["Q4 / Annual", "March / April", "Final Achievement Capture"]
  ],
  users: [
    { id: "emp-1", name: "Aarav Mehta", role: "Employee", department: "Sales", managerId: "mgr-1" },
    { id: "emp-2", name: "Nisha Rao", role: "Employee", department: "Sales", managerId: "mgr-1" },
    { id: "emp-3", name: "Ishaan Bose", role: "Employee", department: "Operations", managerId: "mgr-2" },
    { id: "mgr-1", name: "Priya Shah", role: "Manager", department: "Sales", managerId: "admin-1" },
    { id: "mgr-2", name: "Kabir Sethi", role: "Manager", department: "Operations", managerId: "admin-1" },
    { id: "admin-1", name: "Meera Iyer", role: "Admin / HR", department: "HR", managerId: null }
  ],
  goals: [
    goal("g-1", "emp-1", "Revenue Growth", "Expand enterprise pipeline", "Create new qualified enterprise opportunities in priority accounts.", "Min", 120, "120 qualified leads", 35, "On Track", "Submitted", false, null, "emp-1", { Q1: 42, Q2: "", Q3: "", Q4: "" }),
    goal("g-2", "emp-1", "Customer Success", "Improve renewal readiness", "Complete renewal risk review for strategic customers.", "Min", 95, "95% readiness", 25, "On Track", "Submitted", false, null, "emp-1", { Q1: 80, Q2: "", Q3: "", Q4: "" }),
    goal("g-3", "emp-1", "Compliance", "Complete account plans before deadline", "Submit all named account plans by 30 September.", "Timeline", "2026-09-30", "30 Sep 2026", 20, "Not Started", "Submitted", false, null, "emp-1", { Q1: "", Q2: "", Q3: "", Q4: "" }),
    goal("g-4", "emp-1", "Team", "Mentor new sales associate", "Run onboarding clinics and review first customer calls.", "Min", 10, "10 mentoring sessions", 10, "On Track", "Submitted", false, null, "emp-1", { Q1: 3, Q2: "", Q3: "", Q4: "" }),
    goal("g-5", "emp-2", "Revenue Growth", "Improve proposal conversion", "Lift proposal-to-win conversion for mid-market deals.", "Min", 32, "32% conversion", 50, "Completed", "Approved", true, null, "emp-2", { Q1: 35, Q2: "", Q3: "", Q4: "" }),
    goal("g-6", "emp-2", "Customer Success", "Reduce response TAT", "Lower first response time for customer queries.", "Max", 6, "6 hours", 30, "On Track", "Approved", true, null, "emp-2", { Q1: 5, Q2: "", Q3: "", Q4: "" }),
    goal("g-7", "emp-2", "Learning", "Complete product certification", "Earn product specialist certification.", "Timeline", "2026-10-31", "31 Oct 2026", 20, "On Track", "Approved", true, null, "emp-2", { Q1: "", Q2: "", Q3: "", Q4: "" }),
    goal("g-8", "emp-3", "Safety", "Maintain zero safety incidents", "Run floor readiness and daily safety audits.", "Zero", 0, "0 incidents", 40, "On Track", "Approved", true, "sg-1", "emp-3", { Q1: 0, Q2: "", Q3: "", Q4: "" }),
    goal("g-9", "emp-1", "Safety", "Maintain zero safety incidents", "Department KPI pushed by Operations.", "Zero", 0, "0 incidents", 10, "On Track", "Submitted", false, "sg-1", "emp-3", { Q1: 0, Q2: "", Q3: "", Q4: "" })
  ],
  audit: [
    entry("System", "Cycle opened", "Phase 1 goal setting window opened."),
    entry("Priya Shah", "Approved goals", "Locked Nisha Rao's goal sheet."),
    entry("Kabir Sethi", "Shared goal pushed", "Safety KPI linked across goal sheets.")
  ]
};

const thrustAreas = ["Revenue Growth", "Customer Success", "Compliance", "Team", "Learning", "Safety", "Operations Excellence"];
const uoms = ["Min", "Max", "Timeline", "Zero"];
const statuses = ["Not Started", "On Track", "Completed"];
const storeKey = "atomquest-goal-portal-static-v2";
let state = load();
let view = "goals";

function goal(id, ownerId, thrustArea, title, description, uom, target, targetLabel, weightage, status, approval, locked, sharedGroupId, primaryOwnerId, actuals) {
  return { id, ownerId, thrustArea, title, description, uom, target, targetLabel, weightage, status, approval, locked, sharedGroupId, primaryOwnerId, actuals, comments: [] };
}

function uid() {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function entry(actor, action, detail) {
  return { id: uid(), at: new Date().toLocaleString("en-IN"), actor, action, detail };
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(storeKey)) || structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}

function save(message = "") {
  localStorage.setItem(storeKey, JSON.stringify(state));
  render();
  if (message) toast(message);
}

function toast(message) {
  const node = document.querySelector(".toast");
  if (!node) return;
  node.textContent = message;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 2400);
}

function audit(action, detail) {
  state.audit.unshift(entry(currentUser().name, action, detail));
}

function currentUser() {
  return state.users.find((u) => u.id === state.currentUserId);
}

function employees() {
  return state.users.filter((u) => u.role === "Employee");
}

function visibleEmployeeId() {
  return currentUser().role === "Employee" ? currentUser().id : state.selectedEmployeeId;
}

function visibleEmployee() {
  return state.users.find((u) => u.id === visibleEmployeeId());
}

function goalsFor(employeeId = visibleEmployeeId()) {
  return state.goals.filter((g) => g.ownerId === employeeId);
}

function score(g, quarter = state.activeQuarter) {
  const actual = g.actuals[quarter];
  if (actual === "" || actual === null || actual === undefined) return null;
  if (g.uom === "Zero") return Number(actual) === 0 ? 100 : 0;
  if (g.uom === "Timeline") return new Date(actual) <= new Date(g.target) ? 100 : 0;
  const a = Number(actual);
  const t = Number(g.target);
  if (!a || !t) return null;
  return Math.max(0, Math.min(150, Math.round((g.uom === "Max" ? t / a : a / t) * 100)));
}

function validate(goals) {
  if (!goals.length) return "Add at least one goal.";
  if (goals.length > 8) return "Maximum 8 goals allowed.";
  if (goals.some((g) => Number(g.weightage) < 10)) return "Minimum 10% weightage per goal.";
  const total = goals.reduce((sum, g) => sum + Number(g.weightage || 0), 0);
  return total === 100 ? "" : `Total weightage must be 100%. Current total: ${total}%.`;
}

function pill(text, tone = "neutral") {
  return `<span class="pill ${tone}">${text}</span>`;
}

function options(items, selected) {
  return items.map((item) => `<option ${item === selected ? "selected" : ""}>${item}</option>`).join("");
}

function render() {
  const user = currentUser();
  const employee = visibleEmployee();
  const g = goalsFor();
  const approved = employees().filter((e) => goalsFor(e.id).length && goalsFor(e.id).every((goalItem) => goalItem.approval === "Approved")).length;
  const pending = employees().filter((e) => goalsFor(e.id).some((goalItem) => goalItem.approval === "Submitted")).length;
  const checkins = state.goals.filter((goalItem) => goalItem.comments.some((c) => c.quarter === state.activeQuarter)).length;
  const scores = state.goals.map((goalItem) => score(goalItem)).filter((value) => value !== null);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  document.querySelector("#root").innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark">◎</div><div><strong>AtomQuest</strong><span>Goal Portal</span></div></div>
        <label class="field compact"><span>Demo login</span><select data-action="switch-user">${state.users.map((u) => `<option value="${u.id}" ${u.id === user.id ? "selected" : ""}>${u.name} - ${u.role}</option>`).join("")}</select></label>
        <nav>
          ${navButton("goals", "Goal sheet")}
          ${navButton("checkins", "Check-ins")}
          ${navButton("reports", "Reports")}
          ${navButton("admin", "Governance")}
        </nav>
        <div class="persona"><span>Signed in as</span><strong>${user.name}</strong>${pill(user.role, user.role.includes("Admin") ? "admin" : user.role.toLowerCase())}</div>
      </aside>
      <main>
        <header class="topbar">
          <div><span class="eyebrow">In-house Goal Setting & Tracking Portal</span><h1>${headline()}</h1></div>
          <label class="quarter-picker"><span>Active period</span><select data-action="quarter">${["Q1", "Q2", "Q3", "Q4"].map((q) => `<option ${q === state.activeQuarter ? "selected" : ""}>${q}</option>`).join("")}</select></label>
        </header>
        <div class="toast"></div>
        <section class="metrics">
          ${metric("Approved sheets", `${approved}/${employees().length}`, "✓", "green")}
          ${metric("Pending approval", pending, "⌛", "amber")}
          ${metric("Check-ins logged", checkins, "✎", "blue")}
          ${metric("Avg active score", `${avg}%`, "↗", "violet")}
        </section>
        <section class="readiness">
          <div>
            <strong>Demo-ready scope</strong>
            <span>Employee creation, L1 approval, quarterly tracking, HR governance, CSV export, and audit logging are wired into one browser flow.</span>
          </div>
          <button data-action="reset-demo">Reset demo data</button>
        </section>
        ${user.role !== "Employee" ? employeeStrip() : ""}
        ${view === "goals" ? goalsView(employee, g, user) : ""}
        ${view === "checkins" ? checkinsView(employee, g, user) : ""}
        ${view === "reports" ? reportsView() : ""}
        ${view === "admin" ? adminView() : ""}
      </main>
    </div>
  `;
}

function navButton(id, label) {
  return `<button class="${view === id ? "active" : ""}" data-view="${id}">${label}</button>`;
}

function headline() {
  return {
    goals: "Goal creation and approval",
    checkins: "Quarterly achievement tracking",
    reports: "Completion and analytics dashboard",
    admin: "Audit-ready governance"
  }[view];
}

function metric(label, value, icon, tone) {
  return `<article class="metric"><div class="metric-icon ${tone}">${icon}</div><div><strong>${value}</strong><span>${label}</span></div></article>`;
}

function employeeStrip() {
  const team = currentUser().role.includes("Admin") ? employees() : employees().filter((e) => e.managerId === currentUser().id);
  if (!team.some((e) => e.id === state.selectedEmployeeId)) state.selectedEmployeeId = team[0]?.id || employees()[0].id;
  return `<div class="employee-strip"><span>Employee view</span><div>${team.map((e) => `<button class="${e.id === state.selectedEmployeeId ? "active" : ""}" data-employee="${e.id}">${e.name}</button>`).join("")}</div></div>`;
}

function goalsView(employee, goals, user) {
  const total = goals.reduce((sum, g) => sum + Number(g.weightage || 0), 0);
  const issue = validate(goals);
  return `<section class="workspace">
    <div class="section-head">
      <div><h2>${employee.name}'s goals</h2><p>${goals.length}/8 goals, total weightage ${total}%</p></div>
      <div class="actions">
        ${issue ? pill(issue, "warning") : pill("Ready for approval", "success")}
        ${user.role === "Employee" ? `<button data-action="add-goal">+ Add goal</button><button class="primary" data-action="submit">Submit</button>` : ""}
        ${user.role === "Manager" ? `<button data-action="return">Return</button><button class="primary" data-action="approve">Approve & lock</button>` : ""}
      </div>
    </div>
    <div class="goal-list">${goals.map(goalCard).join("")}</div>
  </section>`;
}

function goalCard(g) {
  const lockedForUser = g.locked && !currentUser().role.includes("Admin");
  const sharedReadOnly = g.sharedGroupId && g.ownerId !== g.primaryOwnerId;
  const contentReadOnly = lockedForUser || sharedReadOnly;
  const uomReadOnly = lockedForUser || sharedReadOnly;
  return `<article class="goal-card" data-goal="${g.id}">
    <div class="goal-title-row">${pill(g.approval, g.approval === "Approved" ? "success" : g.approval === "Returned" ? "warning" : "neutral")}${pill(g.locked ? "Locked" : "Editable")}${g.sharedGroupId ? pill("Shared KPI", "blue") : ""}</div>
    <div class="goal-grid">
      ${selectField("thrustArea", "Thrust area", thrustAreas, g.thrustArea, contentReadOnly)}
      ${inputField("title", "Goal title", g.title, contentReadOnly, "wide")}
      ${textField("description", "Description", g.description, contentReadOnly, "wide")}
      ${selectField("uom", "UoM", uoms, g.uom, uomReadOnly)}
      ${inputField("target", "Target", g.target, contentReadOnly)}
      ${inputField("targetLabel", "Display target", g.targetLabel, contentReadOnly)}
      ${inputField("weightage", "Weightage", g.weightage, lockedForUser, "", "number")}
    </div>
  </article>`;
}

function inputField(field, label, value, disabled, wide = "", type = "text") {
  return `<label class="field ${wide}"><span>${label}</span><input type="${type}" data-field="${field}" value="${value}" ${disabled ? "disabled" : ""}></label>`;
}

function textField(field, label, value, disabled, wide = "") {
  return `<label class="field ${wide}"><span>${label}</span><textarea data-field="${field}" ${disabled ? "disabled" : ""}>${value}</textarea></label>`;
}

function selectField(field, label, items, value, disabled) {
  return `<label class="field"><span>${label}</span><select data-field="${field}" ${disabled ? "disabled" : ""}>${options(items, value)}</select></label>`;
}

function checkinsView(employee, goals, user) {
  return `<section class="workspace">
    <div class="section-head"><div><h2>${state.activeQuarter} check-in for ${employee.name}</h2><p>Employees update actual achievement; managers record structured discussion notes.</p></div></div>
    <div class="table-wrap"><table><thead><tr><th>Goal</th><th>Planned target</th><th>Actual achievement</th><th>Status</th><th>Score</th><th>Manager comment</th></tr></thead>
    <tbody>${goals.map((g) => {
      const progress = score(g);
      return `<tr data-goal="${g.id}"><td><strong>${g.title}</strong><span>${g.thrustArea}</span></td><td>${g.targetLabel}</td>
        <td><input data-actual="${state.activeQuarter}" value="${g.actuals[state.activeQuarter] ?? ""}" ${user.role === "Manager" ? "disabled" : ""} placeholder="${g.uom === "Timeline" ? "YYYY-MM-DD" : "Actual"}"></td>
        <td><select data-field="status">${options(statuses, g.status)}</select></td>
        <td>${progress === null ? pill("Pending") : pill(`${progress}%`, progress >= 90 ? "success" : progress >= 60 ? "warning" : "danger")}</td>
        <td>${user.role === "Manager" ? `<div class="comment-box"><textarea data-comment placeholder="Document check-in discussion"></textarea><button data-action="comment">Save</button></div>` : g.comments.find((c) => c.quarter === state.activeQuarter)?.text || "No comment yet"}</td></tr>`;
    }).join("")}</tbody></table></div>
  </section>`;
}

function reportsView() {
  const rows = employees().map((e) => {
    const goals = goalsFor(e.id);
    const approved = goals.length && goals.every((g) => g.approval === "Approved");
    const checkin = goals.some((g) => g.comments.some((c) => c.quarter === state.activeQuarter));
    const values = goals.map((g) => score(g)).filter((v) => v !== null);
    const avg = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
    return `<article class="person-card"><div><strong>${e.name}</strong><span>${e.department}</span></div><div class="progress-bar"><span style="width:${Math.min(avg, 100)}%"></span></div><div class="person-footer">${pill(approved ? "Goals approved" : "Approval pending", approved ? "success" : "warning")}${pill(checkin ? "Check-in done" : "Check-in open", checkin ? "success" : "neutral")}</div></article>`;
  }).join("");
  return `<section class="workspace"><div class="section-head"><div><h2>Achievement report</h2><p>Planned target vs. actual achievement across employees.</p></div><button class="primary" data-action="export">Export CSV</button></div><div class="dashboard-grid">${rows}</div><div class="analytics"><h3>Goal distribution</h3>${thrustAreas.map((area) => {
    const count = state.goals.filter((g) => g.thrustArea === area).length;
    return `<div class="dist-row"><span>${area}</span><div><i style="width:${count * 12}%"></i></div><strong>${count}</strong></div>`;
  }).join("")}</div></section>`;
}

function adminView() {
  return `<section class="workspace split"><div><div class="section-head"><div><h2>Cycle management</h2><p>Quarterly windows and exception handling.</p></div><button data-action="shared">Push shared KPI</button></div><div class="cycle-list">${state.cycles.map((c) => `<article><strong>${c[0]}</strong><span>Opens: ${c[1]}</span><p>${c[2]}</p></article>`).join("")}</div><div class="table-wrap"><table><thead><tr><th>Employee</th><th>Manager</th><th>Goals</th><th>Status</th><th>Exception</th></tr></thead><tbody>${employees().map((e) => {
    const goals = goalsFor(e.id);
    const manager = state.users.find((u) => u.id === e.managerId);
    const locked = goals.length && goals.every((g) => g.locked);
    return `<tr><td><strong>${e.name}</strong><span>${e.department}</span></td><td>${manager?.name || ""}</td><td>${goals.length}</td><td>${pill(locked ? "Locked" : "Open", locked ? "success" : "warning")}</td><td><button data-unlock="${e.id}">Unlock</button></td></tr>`;
  }).join("")}</tbody></table></div></div><div class="audit-panel"><h2>Audit trail</h2>${state.audit.map((a) => `<article><span>${a.at}</span><strong>${a.action}</strong><p>${a.actor}: ${a.detail}</p></article>`).join("")}</div></section>`;
}

document.addEventListener("change", (event) => {
  const row = event.target.closest("[data-goal]");
  if (row) {
    const g = state.goals.find((item) => item.id === row.dataset.goal);
    if (event.target.dataset.field) {
    const field = event.target.dataset.field;
    g[field] = field === "weightage" ? Number(event.target.value) : event.target.value;
    audit("Goal updated", `${visibleEmployee().name}: ${g.title}`);
    save();
    }
    if (event.target.dataset.actual) {
    g.actuals[event.target.dataset.actual] = event.target.value;
    if (g.sharedGroupId && g.ownerId === g.primaryOwnerId) {
      state.goals.filter((item) => item.sharedGroupId === g.sharedGroupId).forEach((item) => item.actuals = { ...g.actuals });
    }
    audit("Achievement updated", `${g.title} updated for ${event.target.dataset.actual}.`);
    save();
    }
  }
  if (event.target.dataset.action === "switch-user") {
    state.currentUserId = event.target.value;
    if (currentUser().role !== "Employee") state.selectedEmployeeId = employees()[0].id;
    save(`Switched to ${currentUser().name}`);
  }
  if (event.target.dataset.action === "quarter") {
    state.activeQuarter = event.target.value;
    save(`Active period set to ${state.activeQuarter}`);
  }
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.view) {
    view = button.dataset.view;
    render();
  }
  if (button.dataset.employee) {
    state.selectedEmployeeId = button.dataset.employee;
    save();
  }
  const action = button.dataset.action;
  if (action === "add-goal") addGoal();
  if (action === "submit") submitGoals();
  if (action === "approve") approveGoals();
  if (action === "return") returnGoals();
  if (action === "comment") saveComment(button);
  if (action === "export") exportCsv();
  if (action === "shared") pushSharedGoal();
  if (action === "reset-demo") resetDemo();
  if (button.dataset.unlock) unlock(button.dataset.unlock);
});

function addGoal() {
  if (goalsFor().length >= 8) return toast("Maximum 8 goals are allowed.");
  state.goals.push(goal(uid(), visibleEmployeeId(), "Revenue Growth", "New goal", "Describe the goal outcome.", "Min", 100, "100 units", 10, "Not Started", "Draft", false, null, visibleEmployeeId(), { Q1: "", Q2: "", Q3: "", Q4: "" }));
  audit("Goal added", `${visibleEmployee().name} added a draft goal.`);
  save("Draft goal added.");
}

function submitGoals() {
  const issue = validate(goalsFor());
  if (issue) return toast(issue);
  goalsFor().forEach((g) => g.approval = "Submitted");
  audit("Submitted goals", `${visibleEmployee().name} submitted goals for approval.`);
  save("Goal sheet submitted to manager.");
}

function approveGoals() {
  const issue = validate(goalsFor());
  if (issue) return toast(issue);
  goalsFor().forEach((g) => {
    g.approval = "Approved";
    g.locked = true;
  });
  audit("Approved goals", `${visibleEmployee().name}'s goals were locked.`);
  save("Goal sheet approved and locked.");
}

function returnGoals() {
  goalsFor().forEach((g) => {
    g.approval = "Returned";
    g.locked = false;
  });
  audit("Returned goals", `${visibleEmployee().name}'s goals were returned for rework.`);
  save("Returned to employee for rework.");
}

function saveComment(button) {
  const row = button.closest("[data-goal]");
  const text = row.querySelector("[data-comment]").value.trim();
  if (!text) return toast("Add a check-in comment first.");
  const g = state.goals.find((item) => item.id === row.dataset.goal);
  g.comments.unshift({ quarter: state.activeQuarter, managerId: currentUser().id, text, at: new Date().toLocaleString("en-IN") });
  audit("Check-in recorded", `${g.title}: ${text}`);
  save("Check-in comment saved.");
}

function unlock(employeeId) {
  goalsFor(employeeId).forEach((g) => {
    g.locked = false;
    g.approval = "Draft";
  });
  audit("Admin unlock", `${state.users.find((u) => u.id === employeeId).name}'s goals were unlocked.`);
  save("Goal sheet unlocked by Admin.");
}

function pushSharedGoal() {
  const groupId = uid();
  employees().filter((e) => e.department === "Sales").forEach((e, index) => {
    state.goals.push(goal(uid(), e.id, "Customer Success", "Department NPS improvement", "Shared Sales KPI pushed by Admin.", "Min", 60, "60 NPS", index === 0 ? 10 : 20, "Not Started", "Draft", false, groupId, "emp-1", { Q1: "", Q2: "", Q3: "", Q4: "" }));
  });
  audit("Shared goal pushed", "Department NPS improvement pushed to Sales employees.");
  save("Shared departmental KPI pushed to Sales.");
}

function resetDemo() {
  state = structuredClone(seed);
  view = "goals";
  localStorage.removeItem(storeKey);
  save("Demo data reset.");
}

function exportCsv() {
  const rows = [["Employee", "Department", "Manager", "Goal", "Thrust Area", "UoM", "Target", "Weightage", "Status", "Approval", "Q1 Actual", "Q2 Actual", "Q3 Actual", "Q4 Actual", "Active Score"]];
  state.goals.forEach((g) => {
    const owner = state.users.find((u) => u.id === g.ownerId);
    const manager = state.users.find((u) => u.id === owner.managerId);
    rows.push([owner.name, owner.department, manager?.name || "", g.title, g.thrustArea, g.uom, g.targetLabel, g.weightage, g.status, g.approval, g.actuals.Q1, g.actuals.Q2, g.actuals.Q3, g.actuals.Q4, score(g) ?? ""]);
  });
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "achievement-report.csv" });
  link.click();
  URL.revokeObjectURL(url);
}

render();
