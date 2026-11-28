(() => {
  "use strict";

  const storageKey = "vayro-workspace-v2";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function todayISO() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function emptyState() {
    return { profileName: "Student", assignments: [], events: [], tasks: [], grades: [], materials: [], sessions: [] };
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey));
      return parsed && typeof parsed === "object" ? { ...emptyState(), ...parsed } : emptyState();
    } catch {
      return emptyState();
    }
  }

  let state = loadState();
  let calendarDate = new Date();
  let selectedDate = todayISO();
  const requestedDate = new URLSearchParams(window.location.search).get("date");
  if (requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    const [year, month, day] = requestedDate.split("-").map(Number);
    const parsedDate = new Date(year, month - 1, day);
    if (parsedDate.getFullYear() === year && parsedDate.getMonth() === month - 1 && parsedDate.getDate() === day) {
      calendarDate = parsedDate;
      selectedDate = requestedDate;
    }
  }
  let remainingSeconds = 25 * 60;
  let timerId = null;
  let timerRunning = false;
  let selectedMinutes = 25;
  let activeFocusAssignment = null;
  const breakMinutes = 5;
  let breakEndsAt = 0;
  let breakTimerId = null;
  const openSteps = new Set();

  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }

  function makeId() {
    return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function fromISO(value) {
    return value ? new Date(`${value}T00:00:00`) : new Date();
  }

  function shortDate(value) {
    return fromISO(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function formatTime(value) {
    if (!value) return "Any time";
    return new Date(`2000-01-01T${value}`).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function gradeAverage() {
    const values = state.grades.map((grade) => {
      const score = Number(grade.score);
      const max = Number(grade.max);
      return max > 0 ? Math.max(0, Math.min(100, score / max * 100)) : null;
    }).filter((value) => value !== null);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  }

  function renderProfile() {
    $$(".profile-name").forEach((node) => node.textContent = state.profileName);
    $$(".avatar").forEach((node) => node.textContent = state.profileName.charAt(0).toUpperCase());
  }

  const companionStages = ["New sprout", "Pocket scout", "Trail finder", "Storykeeper"];
  const companionThresholds = [0, 3, 8, 15];
  let companionCard = null;
  let companionStatus = "Ready when you are.";
  let companionMotionTimer = null;
  let companionResetTimer = null;

  function companionName() {
    return String(state.companion?.name || "Moss").trim().slice(0, 16) || "Moss";
  }

  function companionGrowth() {
    const sessions = Array.isArray(state.sessions) ? state.sessions : [];
    const completed = sessions.filter((session) => session && session.done).length;
    let stage = 0;
    for (let index = 1; index < companionThresholds.length; index += 1) {
      if (completed >= companionThresholds[index]) stage = index;
    }
    const start = companionThresholds[stage];
    const next = companionThresholds[stage + 1];
    const goal = next === undefined ? 0 : next - start;
    const progress = goal ? Math.min(goal, completed - start) : 0;
    return { completed, stage, goal, progress, percent: goal ? Math.round(progress / goal * 100) : 100 };
  }

  function isLateNight() {
    const hour = new Date().getHours();
    return hour >= 22 || hour < 6;
  }

  // What Moss does when no short reaction is playing.
  function companionResting() {
    if (breakEndsAt) return { motion: "sleep", message: companionName() + " is napping while you take a break." };
    if (timerRunning) return { motion: "study", message: companionName() + " is keeping you company. Breaks are always okay." };
    if (isLateNight()) return { motion: "sleep", message: companionName() + " is dozing. It\u2019s late, so be kind to yourself." };
    return { motion: "idle", message: "Ready when you are." };
  }

  function restCompanion() {
    if (companionResetTimer) window.clearTimeout(companionResetTimer);
    companionResetTimer = null;
    const resting = companionResting();
    companionStatus = resting.message;
    $$("[data-companion-motion]").forEach((node) => { node.dataset.motion = resting.motion; });
    $$("[data-companion-message]").forEach((node) => { node.textContent = resting.message; });
  }

  function cheerCompanion(message) {
    setCompanionMood(message, "cheer", 2600);
  }

  function setCompanionMotion(motion, duration) {
    if (companionResetTimer) window.clearTimeout(companionResetTimer);
    $$("[data-companion-motion]").forEach((node) => { node.dataset.motion = motion; });
    companionResetTimer = duration > 0 ? window.setTimeout(restCompanion, duration) : null;
  }

  function setCompanionMood(message, motion, duration) {
    companionStatus = message;
    $$("[data-companion-message]").forEach((node) => { node.textContent = message; });
    setCompanionMotion(motion || "react", duration === undefined ? 1800 : duration);
  }

  function renderCompanion() {
    const sidebar = $(".sidebar");
    if (!companionCard && sidebar) {
      companionCard = document.createElement("section");
      companionCard.className = "companion-card";
      companionCard.setAttribute("aria-label", "Study companion");
      companionCard.innerHTML =
        '<span class="companion-kicker">STUDY BUDDY</span>' +
        '<div class="companion-main">' +
          '<button class="companion-greet" type="button" data-companion-greet aria-label="Say hello to Moss">' +
            '<span class="companion-motion" data-companion-motion data-motion="idle"><span class="companion-art-host" data-companion-art="sidebar"></span></span>' +
          '</button>' +
          '<div class="companion-info"><strong class="companion-name" data-companion-name>Moss</strong><span class="companion-stage" data-companion-stage>New sprout</span><span class="companion-note" data-companion-message>Ready when you are.</span></div>' +
        '</div>' +
        '<div class="companion-growth-copy"><span>Next look</span><span data-companion-progress-label>0 / 3</span></div>' +
        '<div class="companion-progress" data-companion-progress role="progressbar" aria-label="Progress toward a new companion look" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><span></span></div>';
      const profile = $(".profile", sidebar);
      sidebar.insertBefore(companionCard, profile);
    }

    const growth = companionGrowth();
    const name = companionName();
    $$("[data-companion-name]").forEach((node) => { node.textContent = name; });
    $$("[data-companion-stage]").forEach((node) => { node.textContent = companionStages[growth.stage]; });
    $$("[data-companion-art]").forEach((host) => {
      if (host.dataset.stage !== String(growth.stage)) {
        host.innerHTML = window.VayroPet.sprite(growth.stage);
        host.dataset.stage = String(growth.stage);
      }
    });
    $$("[data-companion-greet]").forEach((button) => {
      button.setAttribute("aria-label", "Say hello to " + name);
      if (button.dataset.companionBound) return;
      button.dataset.companionBound = "true";
      button.addEventListener("click", () => {
        const greetings = [name + " found a tiny leaf.", name + " is curious about your next idea.", name + " is ready whenever you are."];
        setCompanionMood(greetings[Math.floor(Math.random() * greetings.length)], "cheer", 1900);
      });
    });
    $$("[data-companion-message]").forEach((node) => { node.textContent = companionStatus; });

    const label = $("[data-companion-progress-label]");
    const bar = $("[data-companion-progress]");
    if (label && bar) {
      if (growth.goal) {
        label.textContent = growth.progress + " / " + growth.goal;
        bar.hidden = false;
        bar.setAttribute("aria-valuemax", String(growth.goal));
        bar.setAttribute("aria-valuenow", String(growth.progress));
        bar.setAttribute("aria-valuetext", growth.progress + " of " + growth.goal + " focus sessions. Growth happens at any pace.");
        $("span", bar).style.width = growth.percent + "%";
      } else {
        label.textContent = "All trail looks found";
        bar.hidden = true;
      }
    }
  }

  function scheduleCompanionWander() {
    if (companionMotionTimer) window.clearTimeout(companionMotionTimer);
    companionMotionTimer = window.setTimeout(() => {
      // Also notices when late night starts or ends while the page is open.
      if (!companionResetTimer) restCompanion();
      if (companionResting().motion === "idle" && !companionResetTimer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setCompanionMotion("explore", 2400);
      }
      scheduleCompanionWander();
    }, 4800 + Math.floor(Math.random() * 4600));
  }

  function updateTime() {
    const now = new Date();
    if ($("#live-date")) $("#live-date").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    if ($("#live-clock")) $("#live-clock").textContent = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    if ($("#today-title")) $("#today-title").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  }

  function currentTheme() {
    return document.documentElement.dataset.theme || "dark";
  }

  function syncThemeButtons() {
    $$("[data-theme-choice]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.themeChoice === currentTheme())));
  }

  function bindTheme() {
    $$("[data-theme-choice]").forEach((button) => button.addEventListener("click", () => {
      document.documentElement.dataset.theme = button.dataset.themeChoice;
      try { localStorage.setItem("vayro-theme", button.dataset.themeChoice); } catch {}
      syncThemeButtons();
    }));
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeButtons);
    syncThemeButtons();
  }

  function renderWeek() {
    const host = $("#week-ruler");
    if (!host) return;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    if ($("#week-range")) {
      const startLabel = start.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      const endLabel = end.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      $("#week-range").textContent = `${startLabel} – ${endLabel}`;
    }
    host.innerHTML = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const eventCount = state.events.filter((event) => event.date === key).length;
      const dueCount = state.assignments.filter((item) => !item.done && item.date === key).length;
      const count = eventCount + dueCount;
      const isToday = key === todayISO();
      return `<div class="week-day${isToday ? " today" : ""}"><span class="tick"></span><span class="dow">${date.toLocaleDateString(undefined, { weekday: "short" })}</span><span class="dnum">${date.getDate()}</span><span class="dcount">${count ? `${count} ${count === 1 ? "item" : "items"}` : ""}</span></div>`;
    }).join("");
    host.querySelectorAll(".week-day").forEach((day, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const spokenDate = date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
      const link = document.createElement("a");
      link.className = day.className;
      link.href = `calendar.html?date=${key}`;
      const itemCount = parseInt(day.querySelector(".dcount").textContent, 10) || 0;
      const itemSummary = itemCount === 1 ? "1 item" : `${itemCount} items`;
      link.setAttribute("aria-label", `${spokenDate}, ${itemCount ? itemSummary : "no items"}`);
      link.innerHTML = day.innerHTML;
      day.replaceWith(link);
    });
  }

  function renderFocusChoices() {
    const select = $("#focus-context");
    if (!select) return;
    const previous = select.value;
    const open = state.assignments.filter((item) => !item.done).sort((a, b) => a.date.localeCompare(b.date));
    select.innerHTML = `<option value="">Choose a task (optional)</option>${open.map((item) => `<option value="${escapeHTML(String(item.id))}" data-title="${escapeHTML(item.title)}">${escapeHTML(item.title)} · ${shortDate(item.date)}</option>`).join("")}`;
    if (open.some((item) => String(item.id) === previous)) select.value = previous;
  }

  function renderOverview() {
    const open = state.assignments.filter((item) => !item.done);
    const average = gradeAverage();
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() + 7);
    const due = open.filter((item) => {
      const date = fromISO(item.date);
      return date >= fromISO(todayISO()) && date <= weekEnd;
    }).length;
    const focusMinutes = state.sessions.filter((session) => session.done).reduce((sum, session) => sum + Number(session.minutes), 0);
    $("#open-count").textContent = open.length;
    $("#due-count").textContent = due;
    $("#average-score").textContent = average === null ? "No data" : `${Math.round(average)}%`;
    $("#focus-count").textContent = `${Math.floor(focusMinutes / 60)}h ${focusMinutes % 60}m`;
    renderFocusChoices();
    const welcomeHeading = $("#welcome-heading");
    const welcomeDetail = $("#welcome-detail");
    if (welcomeHeading && welcomeDetail) {
      const preferences = state.preferences || {};
      welcomeHeading.textContent = preferences.onboarded ? `A ${String(preferences.pace || "steady").toLowerCase()} pace, built around your real week.` : "Plan around the week you have.";
      welcomeDetail.textContent = preferences.onboarded
        ? `${preferences.challenge ? `You chose ${preferences.challenge.toLowerCase()} as a place to start. ` : ""}Your ${preferences.pace || "steady"} pace is saved on this device.`
        : "Set a pace and choose a place to begin. Your answers stay on this device.";
      const welcomeAction = $("#welcome-action");
      if (welcomeAction && preferences.onboarded) {
        const nextStep = preferences.challenge === "Getting started"
          ? { label: "Plan one small step", href: "planner.html" }
          : preferences.challenge === "Staying focused"
            ? { label: "Try a focus session", href: "#timer-display" }
            : { label: "Add your first assignment", href: "assignments.html" };
        welcomeAction.href = nextStep.href;
        welcomeAction.innerHTML = `${nextStep.label} <span aria-hidden="true">→</span>`;
      }
    }

    const agenda = state.events.filter((event) => event.date === todayISO()).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
    const nowTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
    renderWeek();
    $("#today-list").innerHTML = agenda.length ? agenda.map((event) => `<div class="agenda-row${event.time && event.time < nowTime ? " past" : ""}"><time>${formatTime(event.time)}</time><span><strong>${escapeHTML(event.title)}</strong><small>${escapeHTML(event.type)}</small></span></div>`).join("") : `<div class="empty">No events scheduled today.</div>`;

    const upcoming = open.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
    $("#next-assignment-list").innerHTML = upcoming.length ? upcoming.map((item) => `<div class="agenda-row"><time${item.date < todayISO() ? ' class="late"' : ""}>${shortDate(item.date)}${item.date < todayISO() ? ", late" : ""}</time><span><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.subject)}${stepSummary(item) ? ` \u00b7 ${stepSummary(item)}` : ""}</small></span></div>`).join("") : `<div class="empty">No open assignments.</div>`;
  }

  function stepsOf(item) {
    return Array.isArray(item.steps) ? item.steps : [];
  }

  function stepSummary(item) {
    const steps = stepsOf(item);
    return steps.length ? `${steps.filter((step) => step.done).length} of ${steps.length} steps done` : "";
  }

  function stepsRow(item) {
    const steps = stepsOf(item);
    const done = steps.filter((step) => step.done).length;
    const id = escapeHTML(item.id);
    const progress = steps.length ? `<div class="step-progress" role="progressbar" aria-label="Steps done" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${done}"><span style="width:${Math.round(done / steps.length * 100)}%"></span></div>` : "";
    const hint = !steps.length ? "Start with the smallest thing you can do." : done === steps.length ? "All steps done. Mark the assignment complete when you\u2019re ready." : stepSummary(item);
    const checklist = steps.map((step) => `<li${step.done ? ' class="done"' : ""}><label><input type="checkbox" data-step-toggle="${escapeHTML(step.id)}" data-id="${id}"${step.done ? " checked" : ""}><span>${escapeHTML(step.title)}</span></label><button type="button" class="step-remove" data-step-remove="${escapeHTML(step.id)}" data-id="${id}" aria-label="Remove step: ${escapeHTML(step.title)}">\u00d7</button></li>`).join("");
    return `<tr class="steps-row"><td colspan="5"><div class="steps-panel" id="steps-${id}"><p class="steps-hint" role="status">${hint}</p>${progress}<ul class="step-list">${checklist}</ul><form class="step-form" data-id="${id}"><input name="step" maxlength="120" placeholder="Add a small step" aria-label="New step for ${escapeHTML(item.title)}" autocomplete="off" required><button type="submit" class="button secondary">Add step</button></form></div></td></tr>`;
  }

  function assignmentRow(item) {
    const expanded = openSteps.has(item.id);
    const late = !item.done && item.date < todayISO();
    const label = stepSummary(item) || "Break into steps";
    return `<tr><td><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.notes || "No notes")}</small><button type="button" class="steps-toggle" data-steps-open="${escapeHTML(item.id)}" aria-expanded="${expanded}">${label} <span aria-hidden="true">${expanded ? "\u25b4" : "\u25be"}</span></button></td><td>${escapeHTML(item.subject)}</td><td class="mono${late ? " late" : ""}">${shortDate(item.date)}</td><td><span class="tag ${item.done ? "done" : late ? "urgent" : ""}">${item.done ? "Completed" : late ? "Overdue" : "Open"}</span></td><td><div class="row-actions"><button type="button" data-action="toggle-assignment" data-id="${item.id}">${item.done ? "Reopen" : "Complete"}</button><button type="button" data-action="delete-assignment" data-id="${item.id}">Delete</button></div></td></tr>${expanded ? stepsRow(item) : ""}`;
  }

  function focusIn(selector, value, attribute) {
    $$(selector).find((node) => node.getAttribute(attribute) === value)?.focus();
  }

  function bindSteps() {
    const list = $("#assignment-list");
    if (!list) return;
    const find = (id) => state.assignments.find((item) => item.id === id);
    list.addEventListener("click", (event) => {
      const opener = event.target.closest("[data-steps-open]");
      if (opener) {
        const id = opener.dataset.stepsOpen;
        if (openSteps.has(id)) openSteps.delete(id);
        else openSteps.add(id);
        renderAssignments();
        focusIn("[data-steps-open]", id, "data-steps-open");
        return;
      }
      const remove = event.target.closest("[data-step-remove]");
      if (!remove) return;
      const item = find(remove.dataset.id);
      if (!item) return;
      item.steps = stepsOf(item).filter((step) => step.id !== remove.dataset.stepRemove);
      saveState();
      renderAssignments();
      $(`#steps-${CSS.escape(item.id)} input[name="step"]`)?.focus();
    });
    list.addEventListener("change", (event) => {
      const box = event.target.closest("[data-step-toggle]");
      if (!box) return;
      const item = find(box.dataset.id);
      const step = item && stepsOf(item).find((entry) => entry.id === box.dataset.stepToggle);
      if (!step) return;
      step.done = box.checked;
      saveState();
      renderAssignments();
      focusIn("[data-step-toggle]", step.id, "data-step-toggle");
      if (step.done) {
        const all = stepsOf(item).every((entry) => entry.done);
        cheerCompanion(all ? companionName() + " is so proud. Every step is done!" : companionName() + " cheers for that step!");
        if (all) showToast("Every step is done. Nicely done.");
      }
    });
    list.addEventListener("submit", (event) => {
      const form = event.target.closest(".step-form");
      if (!form) return;
      event.preventDefault();
      const item = find(form.dataset.id);
      const title = form.elements.step.value.trim();
      if (!item || !title) return;
      item.steps = [...stepsOf(item), { id: makeId(), title, done: false }];
      saveState();
      renderAssignments();
      $(`#steps-${CSS.escape(item.id)} input[name="step"]`)?.focus();
    });
  }

  function renderAssignments() {
    const list = $("#assignment-list");
    if (!list) return;
    const filter = $(".filter-row button.active")?.dataset.filter || "all";
    const query = ($("#assignment-search")?.value || "").toLowerCase();
    const rows = state.assignments.filter((item) => {
      const filterMatch = filter === "all" || (filter === "done" ? item.done : !item.done);
      return filterMatch && `${item.title} ${item.subject} ${item.notes || ""}`.toLowerCase().includes(query);
    }).sort((a, b) => a.date.localeCompare(b.date));
    list.innerHTML = rows.length ? rows.map(assignmentRow).join("") : `<tr><td colspan="5"><div class="empty">No assignments match this view.</div></td></tr>`;
  }

  function renderCalendar() {
    const grid = $("#calendar-grid");
    if (!grid) return;
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    $("#calendar-title").textContent = calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    const cells = [];
    for (let index = 0; index < 42; index++) {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const events = state.events.filter((event) => event.date === iso).slice(0, 2);
      cells.push(`<button type="button" class="calendar-cell ${date.getMonth() !== month ? "muted" : ""} ${iso === selectedDate ? "selected" : ""} ${iso === todayISO() ? "today" : ""}" data-date="${iso}"><strong>${date.getDate()}</strong>${events.map((event) => `<span class="calendar-dot">${escapeHTML(event.title)}</span>`).join("")}</button>`);
    }
    grid.innerHTML = cells.join("");
    renderSelectedDay();
  }

  function renderSelectedDay() {
    if ($("#selected-date")) $("#selected-date").textContent = fromISO(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    const events = state.events.filter((event) => event.date === selectedDate).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
    if ($("#day-events")) $("#day-events").innerHTML = events.length ? events.map((event) => `<div class="agenda-row"><time>${formatTime(event.time)}</time><span><strong>${escapeHTML(event.title)}</strong><small>${escapeHTML(event.type)}${event.notes ? `, ${escapeHTML(event.notes)}` : ""}</small></span></div>`).join("") : `<div class="empty">No events for this day.</div>`;
  }

  function renderTasks() {
    const list = $("#task-list");
    if (!list) return;
    const tasks = state.tasks.slice().sort((a, b) => (Number(a.done) - Number(b.done)) || (a.date || "9999").localeCompare(b.date || "9999"));
    list.innerHTML = tasks.length ? `<table class="data-table"><tbody>${tasks.map((task) => `<tr><td><strong>${escapeHTML(task.title)}</strong><small>${escapeHTML(task.subject || "No subject")}</small></td><td class="mono">${task.date ? shortDate(task.date) : "No date"}</td><td><span class="tag ${task.done ? "done" : ""}">${task.done ? "Completed" : "Open"}</span></td><td><div class="row-actions"><button type="button" data-action="toggle-task" data-id="${task.id}">${task.done ? "Reopen" : "Complete"}</button><button type="button" data-action="delete-task" data-id="${task.id}">Delete</button></div></td></tr>`).join("")}</tbody></table>` : `<div class="empty">No study tasks yet.</div>`;
  }

  function renderGrades() {
    const list = $("#grade-list");
    if (!list) return;
    const average = gradeAverage();
    if ($("#grade-average")) $("#grade-average").textContent = average === null ? "No data" : `${Math.round(average)}%`;
    if ($("#grade-count")) $("#grade-count").textContent = state.grades.length;
    if ($("#grade-subject-count")) $("#grade-subject-count").textContent = new Set(state.grades.map((grade) => grade.subject)).size;
    list.innerHTML = state.grades.length ? state.grades.slice().sort((a, b) => b.date.localeCompare(a.date)).map((grade) => {
      const percent = Math.round(Number(grade.score) / Number(grade.max) * 100);
      return `<tr><td><strong>${escapeHTML(grade.title)}</strong></td><td>${escapeHTML(grade.subject)}</td><td class="mono">${shortDate(grade.date)}</td><td class="mono">${escapeHTML(String(grade.score))}/${escapeHTML(String(grade.max))} <span class="tag score">${percent}%</span></td><td><div class="row-actions"><button type="button" data-action="delete-grade" data-id="${grade.id}">Delete</button></div></td></tr>`;
    }).join("") : `<tr><td colspan="5"><div class="empty">No grades recorded.</div></td></tr>`;
  }

  function renderMaterials() {
    const list = $("#material-list");
    if (!list) return;
    const query = ($("#material-search")?.value || "").toLowerCase();
    const items = state.materials.filter((item) => `${item.title} ${item.subject} ${item.type} ${item.notes || ""}`.toLowerCase().includes(query));
    if ($("#material-count")) $("#material-count").textContent = `${items.length} resource${items.length === 1 ? "" : "s"}`;
    list.innerHTML = items.length ? items.map((item) => `<article class="resource-card"><p class="eyebrow">${escapeHTML(item.type)}</p><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.subject || "General")}</p><p>${escapeHTML(item.notes || "No notes")}</p><div class="card-actions">${item.url ? `<a class="button secondary" href="${escapeHTML(item.url)}" target="_blank" rel="noreferrer">Open link</a>` : ""}<button type="button" class="button secondary" data-action="delete-material" data-id="${item.id}">Delete</button></div></article>`).join("") : `<div class="empty">No resources match this view.</div>`;
  }

  function renderAnalytics() {
    const total = state.assignments.length;
    const done = state.assignments.filter((item) => item.done).length;
    const rate = total ? Math.round(done / total * 100) : 0;
    const average = gradeAverage();
    const focus = state.sessions.reduce((sum, session) => sum + Number(session.minutes), 0);
    if ($("#completion-rate")) $("#completion-rate").textContent = `${rate}%`;
    if ($("#completion-bar")) $("#completion-bar").style.width = `${rate}%`;
    if ($("#completion-detail")) $("#completion-detail").textContent = `${done} of ${total} assignments`;
    if ($("#focus-total")) $("#focus-total").textContent = `${Math.floor(focus / 60)}h ${focus % 60}m`;
    if ($("#analytics-average")) $("#analytics-average").textContent = average === null ? "No data" : `${Math.round(average)}%`;
    const focusWeek = $("#focus-week");
    if (focusWeek) {
      const days = Array.from({ length: 7 }, (_, index) => {
        const day = new Date();
        day.setHours(0, 0, 0, 0);
        day.setDate(day.getDate() - (6 - index));
        const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
        const minutes = state.sessions.filter((session) => session.done && session.date === key).reduce((sum, session) => sum + Number(session.minutes || 0), 0);
        return { key, day, minutes };
      });
      const maxMinutes = Math.max(25, ...days.map((item) => item.minutes));
      focusWeek.innerHTML = days.map(({ key, day, minutes }) => {
        const height = minutes ? Math.max(5, Math.round(minutes / maxMinutes * 100)) : 2;
        return `<div class="focus-day${key === todayISO() ? " today" : ""}" aria-label="${day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}: ${minutes} minutes"><span class="focus-minutes">${minutes || ""}</span><span class="focus-track"><span style="height:${height}%"></span></span><span class="focus-day-label">${day.toLocaleDateString(undefined, { weekday: "short" })}</span></div>`;
      }).join("");
    }
    const subjects = {};
    state.grades.forEach((grade) => {
      const subject = grade.subject || "Other";
      const score = Number(grade.score) / Number(grade.max) * 100;
      subjects[subject] = subjects[subject] || [];
      subjects[subject].push(score);
    });
    const bars = $("#subject-bars");
    if (!bars) return;
    bars.innerHTML = Object.keys(subjects).length ? Object.entries(subjects).map(([subject, values]) => {
      const value = Math.round(values.reduce((sum, item) => sum + item, 0) / values.length);
      return `<div class="bar-row"><strong>${escapeHTML(subject)}</strong><div class="progress"><span style="width:${value}%"></span></div><span>${value}%</span></div>`;
    }).join("") : `<div class="empty">No subject grades recorded.</div>`;
  }

  function renderTimer() {
    const display = $("#timer-display");
    if (!display) return;
    display.textContent = `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;
    const phase = $("[data-moon-phase]");
    if (phase) {
      const elapsed = Math.max(0, selectedMinutes * 60 - remainingSeconds);
      phase.dataset.phase = String(Math.min(5, Math.floor(elapsed / (selectedMinutes * 60) * 6)));
    }
    if ($("#timer-toggle")) $("#timer-toggle").textContent = timerRunning ? "Pause" : "Start";
  }

  function breakCard() {
    let card = $("#break-card");
    const host = $(".focus-card");
    if (!card && host) {
      card = document.createElement("div");
      card.id = "break-card";
      card.className = "break-card";
      card.hidden = true;
      card.innerHTML =
        '<span class="break-moon" aria-hidden="true"></span>' +
        '<div class="break-copy"><p class="break-message" role="status"></p><span class="break-clock" aria-hidden="true"></span></div>' +
        '<div class="break-actions"><button type="button" class="button primary" data-break="start"></button><button type="button" class="button secondary" data-break="close"></button></div>';
      card.addEventListener("click", (event) => {
        const choice = event.target.closest("[data-break]")?.dataset.break;
        if (choice === "start") startBreak();
        if (choice === "close") { closeBreak(); $("#timer-toggle")?.focus(); }
      });
      host.append(card);
    }
    return card;
  }

  function showBreak(message, startLabel, closeLabel) {
    const card = breakCard();
    if (!card) return;
    $(".break-message", card).textContent = message;
    const start = $('[data-break="start"]', card);
    start.hidden = !startLabel;
    start.textContent = startLabel;
    $('[data-break="close"]', card).textContent = closeLabel;
    $(".break-clock", card).textContent = "";
    card.hidden = false;
  }

  function stopBreakClock() {
    clearInterval(breakTimerId);
    breakTimerId = null;
    breakEndsAt = 0;
  }

  function closeBreak() {
    stopBreakClock();
    const card = $("#break-card");
    if (card) card.hidden = true;
    restCompanion();
  }

  // Uses the finish time, so the break stays accurate in a background tab.
  function tickBreak() {
    const left = Math.max(0, Math.ceil((breakEndsAt - Date.now()) / 1000));
    const clock = $("#break-card .break-clock");
    if (clock) clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (left > 0) return;
    stopBreakClock();
    showBreak("Break\u2019s over. Come back whenever you feel ready.", "", "Okay");
    cheerCompanion(companionName() + " is awake and ready when you are.");
    showToast("Your break is over.");
  }

  function startBreak() {
    stopBreakClock();
    breakEndsAt = Date.now() + breakMinutes * 60 * 1000;
    showBreak("Stretch, sip some water or rest your eyes.", "", "End break");
    breakTimerId = setInterval(tickBreak, 500);
    tickBreak();
    restCompanion();
    $('#break-card [data-break="close"]')?.focus();
  }

  function bindTimer() {
    const toggle = $("#timer-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      if (timerRunning) {
        clearInterval(timerId);
        timerId = null;
        timerRunning = false;
        renderTimer();
        setCompanionMood(companionName() + " is exploring nearby. Your progress is saved.", "explore", 2200);
        return;
      }
      closeBreak();
      timerRunning = true;
      const selected = $("#focus-context")?.selectedOptions[0];
      activeFocusAssignment = selected?.value ? { id: selected.value, title: selected.dataset.title || "" } : null;
      timerId = setInterval(() => {
        remainingSeconds -= 1;
        if (remainingSeconds <= 0) {
          clearInterval(timerId);
          timerId = null;
          timerRunning = false;
          const previousStage = companionGrowth().stage;
          state.sessions.push({ id: makeId(), date: todayISO(), minutes: selectedMinutes, done: true, assignmentId: activeFocusAssignment?.id || "", title: activeFocusAssignment?.title || "Independent study" });
          activeFocusAssignment = null;
          saveState();
          remainingSeconds = selectedMinutes * 60;
          renderCompanion();
          const newStage = companionGrowth().stage;
          const petName = companionName();
          cheerCompanion(newStage > previousStage ? petName + " found a new trail look!" : "That was a lovely study adventure.");
          showBreak(`Lovely work. How about a ${breakMinutes}-minute break?`, "Start break", "Not now");
          showToast(newStage > previousStage ? petName + " found a new look!" : "Focus session saved. Nicely done.");
        }
        renderTimer();
      }, 1000);
      renderTimer();
      restCompanion();
    });
    $$(".preset").forEach((button) => button.addEventListener("click", () => {
      clearInterval(timerId);
      timerId = null;
      timerRunning = false;
      selectedMinutes = Number(button.dataset.minutes);
      remainingSeconds = selectedMinutes * 60;
      $$(".preset").forEach((item) => item.classList.toggle("active", item === button));
      renderTimer();
      closeBreak();
    }));
  }

  function openDialog(type) {
    const dialog = $("#item-dialog");
    if (!dialog) return;
    const form = $("form", dialog);
    if (form) form.reset();
    dialog.showModal();
  }

  function bindDataActions() {
    $$("[data-open]").forEach((button) => button.addEventListener("click", () => openDialog(button.dataset.open)));
    $$("[data-close]").forEach((button) => button.addEventListener("click", () => $("#item-dialog").close()));
    $$(".filter-row button").forEach((button) => button.addEventListener("click", () => {
      $$(".filter-row button").forEach((item) => item.classList.toggle("active", item === button));
      renderAssignments();
    }));
    $("#assignment-search")?.addEventListener("input", renderAssignments);
    $("#material-search")?.addEventListener("input", renderMaterials);
    $("#month-prev")?.addEventListener("click", () => { calendarDate.setMonth(calendarDate.getMonth() - 1); renderCalendar(); });
    $("#month-next")?.addEventListener("click", () => { calendarDate.setMonth(calendarDate.getMonth() + 1); renderCalendar(); });
    $("#calendar-grid")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-date]");
      if (!button) return;
      selectedDate = button.dataset.date;
      renderCalendar();
    });
  }

  function bindRows() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const itemId = button.dataset.id;
      const action = button.dataset.action;
      let finished = false;
      if (action === "toggle-assignment") {
        const item = state.assignments.find((assignment) => assignment.id === itemId);
        if (item) { item.done = !item.done; finished = item.done; }
      }
      if (action === "delete-assignment") state.assignments = state.assignments.filter((item) => item.id !== itemId);
      if (action === "toggle-task") {
        const item = state.tasks.find((task) => task.id === itemId);
        if (item) { item.done = !item.done; finished = item.done; }
      }
      if (action === "delete-task") state.tasks = state.tasks.filter((item) => item.id !== itemId);
      if (action === "delete-grade") state.grades = state.grades.filter((item) => item.id !== itemId);
      if (action === "delete-material") state.materials = state.materials.filter((item) => item.id !== itemId);
      saveState();
      renderAll();
      if (finished) {
        cheerCompanion(companionName() + " cheers. One more thing done!");
        showToast(companionName() + " is cheering for you.");
      }
    });
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vayro-backup-${todayISO()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function bindSettings() {
    if ($("#profile-form")) $("#profile-form").addEventListener("submit", (event) => {
      event.preventDefault();
      state.profileName = ($("#profile-name").value || "").trim() || "Student";
      saveState();
      renderProfile();
      showToast("Profile saved.");
    });
    $("#export-data")?.addEventListener("click", exportBackup);
    $("#import-data")?.addEventListener("click", () => $("#import-file").click());
    $("#import-file")?.addEventListener("change", async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.assignments) || !Array.isArray(parsed.events)) throw new Error("This is not a VAYRO backup.");
        state = parsed;
        saveState();
        renderAll();
        showToast("Backup restored.");
      } catch (error) {
        showToast(error.message);
      } finally {
        event.target.value = "";
      }
    });
    $("#clear-data")?.addEventListener("click", () => {
      if (!confirm("Clear all VAYRO data saved in this browser?")) return;
      state = emptyState();
      saveState();
      renderAll();
      showToast("Workspace cleared.");
    });
  }

  function bindCalendarExport() {
    $$("[data-export-calendar]").forEach((button) => button.addEventListener("click", () => {
      const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//VAYRO//Academic Calendar//EN"];
      state.events.forEach((event) => {
        const date = event.date.replace(/-/g, "");
        lines.push("BEGIN:VEVENT", `UID:${event.id}@vayro.local`, `DTSTART:${date}T${(event.time || "0900").replace(":", "")}00`, `SUMMARY:${event.title}`, "END:VEVENT");
      });
      lines.push("END:VCALENDAR");
      const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vayro-calendar-${todayISO()}.ics`;
      link.click();
      URL.revokeObjectURL(url);
      showToast("Calendar exported.");
    }));
  }

  function bindForms() {
    const eventForm = $("#event-form");
    if (eventForm) eventForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(eventForm));
      state.events.push({ id: makeId(), title: data.title, date: data.date, time: data.time, type: data.type, duration: Number(data.duration), notes: data.notes });
      saveState();
      $("#item-dialog").close();
      renderAll();
      showToast("Event saved.");
    });
    const taskForm = $("#task-form");
    if (taskForm) taskForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(taskForm));
      state.tasks.push({ id: makeId(), title: data.title, subject: data.subject, date: data.date, done: false });
      saveState();
      $("#item-dialog").close();
      renderAll();
      showToast("Task saved.");
    });
    const gradeForm = $("#grade-form");
    if (gradeForm) gradeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(gradeForm));
      state.grades.push({ id: makeId(), title: data.title, subject: data.subject, date: data.date, score: Number(data.score), max: Number(data.max) });
      saveState();
      $("#item-dialog").close();
      renderAll();
      showToast("Grade saved.");
    });
    const materialForm = $("#material-form");
    if (materialForm) materialForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(materialForm));
      state.materials.push({ id: makeId(), title: data.title, subject: data.subject, type: data.type, url: data.url, notes: data.notes });
      saveState();
      $("#item-dialog").close();
      renderAll();
      showToast("Resource saved.");
    });
  }

  function renderAll() {
    renderProfile();
    renderCompanion();
    const page = document.body.dataset.page;
    if (page === "overview") renderOverview();
    if (page === "assignments") renderAssignments();
    if (page === "calendar") renderCalendar();
    if (page === "planner") renderTasks();
    if (page === "grades") renderGrades();
    if (page === "materials") renderMaterials();
    if (page === "analytics") renderAnalytics();
    if (page === "settings") {
      $("#profile-name").value = state.profileName;
    }
  }

  const assignmentForm = $("#assignment-form");
  if (assignmentForm) assignmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(assignmentForm));
    state.assignments.push({ id: makeId(), title: data.title, subject: data.subject, date: data.date, notes: data.notes, done: false });
    saveState();
    $("#item-dialog").close();
    renderAll();
    showToast("Assignment saved.");
  });
  bindForms();
  bindDataActions();
  bindRows();
  bindSteps();
  bindCalendarExport();
  bindTheme();
  bindTimer();
  bindSettings();
  updateTime();
  setInterval(updateTime, 1000);
  renderAll();
  restCompanion();
  scheduleCompanionWander();
})();