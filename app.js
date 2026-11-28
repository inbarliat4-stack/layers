/* Layers — collaborative project management dashboard (working demo).
   Follows Liat Inbar's Figma screens. Everything is stored in this browser.
   Usability-test fixes built in: one clear "Tasks" view with My / New / Done tabs
   (testers mixed up "New" and "Open"), priority filter chips always visible,
   a visible "Add member" action, and Chat (private) kept apart from the Feed (project-wide). */
(() => {
  "use strict";
  const KEY = "layers:v2";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const go = (h) => { location.hash = h; };
  const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const NOW = new Date(); const TODAY = iso(NOW);
  const D = (n) => iso(addDays(NOW, n));
  const short = (s) => s === TODAY ? "Today" : parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const hhmm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  /* ---------- icons (stroke, 24px) ---------- */
  const ic = (p, w = 24) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    dash: ic('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5"/><rect x="13.5" y="11" width="7" height="9.5" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/>'),
    check: ic('<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.8-5"/>'),
    bell: ic('<path d="M6 16.5V11a6 6 0 0 1 9-5.2"/><path d="M18 11v5.5l1.5 2H4.5l1.5-2"/><path d="M10 21h4"/><circle cx="18.5" cy="6" r="2" fill="currentColor"/>'),
    proj: ic('<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9h17M9 9v10.5"/><path d="m11.5 14 2-2-2-2"/>'),
    team: ic('<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15 14.2a4.5 4.5 0 0 1 6 4.3"/>'),
    ins: ic('<path d="M3 17l5-5 4 3 5-6 4 3"/><path d="M17 3l.6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6z" fill="currentColor"/>'),
    client: ic('<circle cx="10" cy="7.5" r="3"/><path d="M4 18.5a6 6 0 0 1 10.5-4"/><path d="m18 13 1.2 2.4 2.6.4-1.9 1.8.5 2.6L18 19l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>'),
    chat: ic('<path d="M4 18.5V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8z"/><path d="M8.5 9h7M8.5 12.5h4"/>'),
    help: ic('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.7-.9 1.3v.6M12 16.8h.01"/>'),
    down: ic('<path d="m6 9 6 6 6-6"/>', 18),
    left: ic('<path d="m15 6-6 6 6 6"/>', 18),
    right: ic('<path d="m9 6 6 6-6 6"/>', 18),
    plus: ic('<path d="M12 5v14M5 12h14"/>', 18),
    filter: ic('<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>', 22),
    upload: ic('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 15v4.5h14V15"/>', 22),
    cal: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h8"/>'),
    notes: ic('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5V6h6V3.5M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>'),
    doc: '<svg viewBox="0 0 40 50" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3h24l10 10v34H3z"/><path d="M27 3v10h10M10 22h20M10 29h20M10 36h20"/></svg>',
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>', 20),
    star: ic('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>', 18),
    trash: ic('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>', 18),
    mail: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 6.5 8 6 8-6"/>', 18),
    archive: ic('<rect x="3.5" y="4" width="17" height="5" rx="1"/><path d="M5 9v10.5h14V9M10 13h4"/>', 18),
    clock: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 18),
    send: ic('<path d="M4 12 20 4l-6 16-2.5-6.5z"/>', 18),
    share: ic('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>', 18),
    tick: '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 6.3 2.4 2.4 4.6-5"/></svg>',
    group: ic('<circle cx="9" cy="9" r="2.6"/><path d="M4.5 17a4.5 4.5 0 0 1 9 0"/><circle cx="16" cy="9.5" r="2.2"/><path d="M14.5 13.6A4 4 0 0 1 20 17"/>', 20),
  };

  /* ---------- seed data (from the design) ---------- */
  const PEOPLE = {
    maya: { name: "Maya Levy", role: "Project Manager", handle: "@Maya.Levy" },
    mihai: { name: "Mihai Vilson", role: "Developer", handle: "@Mihai.Vilson" },
    liat: { name: "Liat Inbar", role: "Graphic Designer", handle: "@Liat.Inbar" },
    matias: { name: "Matias Omar", role: "CS Manager", handle: "@matias.Omar" },
    lory: { name: "Lory Ming", role: "Marketing Manager", handle: "@Lory.Ming" },
    sarah: { name: "Sarah Gold", role: "UX/UI Designer", handle: "@Sarah.Gold" },
    alex: { name: "Alex Penn", role: "Marketing Manager", handle: "@Alex.Penn" },
    yoav: { name: "Yoav Ben", role: "SEO Manager", handle: "@Yoav.Ben" },
  };
  const ME = "maya";
  const PROJECTS = [
    { id: "pg", name: "P&G", sub: "Strategy consulting", full: "P&G Strategy", g: "linear-gradient(180deg,#b3a8f7,#7a6cf0)" },
    { id: "loop", name: "LOOP", sub: "Rebranding", full: "LOOP Rebranding", g: "linear-gradient(180deg,#f0954f,#f2c88e)" },
    { id: "hm", name: "H&M", sub: "Annual Magazine", full: "H&M Annual Magazine", g: "linear-gradient(180deg,#ff3ec8,#ef8ad8)" },
    { id: "hrp", name: "HRP", sub: "Finance Consulting", full: "HRP Finance", g: "linear-gradient(180deg,#38aec4,#86cbea)" },
    { id: "pws", name: "PWS", sub: "Redesign web", full: "PWS Web Redesign", g: "linear-gradient(180deg,#f5e000,#d4c000)" },
  ];
  const T = (title, project, who, start, due, priority, status, comment, fresh = false) => ({ id: uid("t"), title, project, who, start: D(start), due: D(due), priority, status, comment, fresh, done: status === "done" });
  function seed() {
    return {
      v: 2, collapsed: false, space: "My space",
      team: { pg: ["maya", "mihai", "liat", "matias", "lory", "sarah", "alex"], loop: ["maya", "liat", "sarah", "yoav"], hm: ["maya", "lory", "alex"], hrp: ["maya", "matias"], pws: ["maya", "liat", "yoav", "mihai"] },
      tasks: [
        T("Draft P&G brief", "pg", "liat", -1, 0, "high", "progress", "Advise PM"),
        T("Schedule kick-off meeting", "pg", "liat", -5, -1, "low", "todo", "After holiday"),
        T("Share timeline", "pg", "liat", 0, 2, "medium", "progress", "Add team member"),
        T("Research client's history", "pg", "maya", 0, 1, "high", "todo", "", true),
        T("Touch-base with P&G client", "pg", "maya", 0, 0, "high", "todo", "Advise PM", true),
        T("Write meeting topics", "pg", "maya", 2, 4, "low", "todo", "", true),
        T("Approve budget", "pg", "maya", -3, 3, "medium", "progress", "Waiting for finance"),
        T("Competitor deck", "pg", "sarah", -6, -2, "medium", "progress", "Needs 2 more brands"),
        T("Wireframe landing page", "pws", "sarah", -2, 5, "high", "progress", ""),
        T("Share PWS brand guidelines", "pws", "yoav", -8, -4, "medium", "done", "Advise PM"),
        T("Logo concepts round 2", "loop", "liat", -4, 2, "high", "progress", ""),
        T("Magazine flat-plan", "hm", "lory", -3, 6, "medium", "todo", ""),
        T("Q4 forecast review", "hrp", "matias", -7, -3, "low", "done", "Sent"),
        T("Draft P&G survey", "pg", "mihai", -9, -5, "high", "done", ""),
        T("Set up analytics", "pws", "mihai", -1, 4, "medium", "todo", ""),
      ],
      files: [
        ...["loop","hm","hrp","pws"].flatMap((p) => [["Brief","stake"],["Weekly Report","progress"],["Budget","fin"],["Timeline","progress"],["Client feedback","post"],["Status summary","exec"]].map(([n,f],k) => ({ id: uid("f"), name: n, folder: f, project: p, at: D(-k) }))),
        ...["Weekly Report", "Meeting Summary", "Project overview", "Brief", "Strategy", "Marketing Plan", "Budget", "P&G", "Project Timeline"].map((n, k) => ({ id: uid("f"), name: n, folder: ["progress", "progress", "exec", "stake", "exec", "post", "fin", "fin", "progress"][k], project: "pg", at: D(-k) })),
      ],
      feed: [
        { id: uid("p"), who: "sarah", text: "Uploaded the new competitor deck to Files, @Maya.Levy have a look", at: "09:12", project: "pg" },
        { id: uid("p"), who: "mihai", text: "Survey is live, 30 answers so far", at: "Yesterday", project: "pg" },
      ],
      inbox: [
        { id: uid("m"), from: "alex", subject: "New incoming project", body: "Dear Marketing Team, a new project from H&M is coming in next week. Please review the brief and book a kick-off.", at: "10:24", unread: true, star: false, box: "in" },
        { id: uid("m"), from: "matias", subject: "Client feedback: HRP", body: "Hi Maya, HRP loved the dashboard draft. They asked for a monthly view of the forecast.", at: "09:02", unread: true, star: true, box: "in" },
        { id: uid("m"), from: "lory", subject: "Magazine print dates", body: "Print house confirmed the dates. Files are due on the 20th.", at: "Mon", unread: false, star: false, box: "in" },
        { id: uid("m"), from: "yoav", subject: "SEO audit ready", body: "The PWS audit is in the Reports folder.", at: "Sun", unread: false, star: false, box: "in" },
        { id: uid("m"), from: "maya", to: "sarah", subject: "Re: competitor deck", body: "Great work, let's present it Thursday.", at: "Mon", unread: false, star: false, box: "sent" },
      ],
      chats: [
        { id: "c1", with: "pg-team", name: "P&G strategy team", last: "Thanks team, great work!", at: "11:27", unread: 0, msgs: [{ who: "sarah", text: "Deck is uploaded", at: "11:20" }, { who: "maya", text: "Thanks team, great work!", at: "11:27" }] },
        { id: "c2", with: "yoav", name: "Yoav Ben", last: "Seeee you at lunch", at: "13:35", unread: 1, msgs: [{ who: "yoav", text: "Seeee you at lunch", at: "13:35" }] },
        { id: "c3", with: "alex", name: "Alex Penn", last: "Did you manage to fix that bug?", at: "16:12", unread: 1, msgs: [{ who: "alex", text: "Did you manage to fix that bug?", at: "16:12" }] },
        { id: "c4", with: "sarah", name: "Sarah Gold", last: "Awesome design on that chat", at: "18:15", unread: 0, msgs: [{ who: "sarah", text: "Awesome design on that chat", at: "18:15" }] },
        { id: "c5", with: "lory", name: "Lory Ming", last: "I told ya .....", at: "Yesterday", unread: 0, msgs: [{ who: "lory", text: "I told ya .....", at: "Yesterday" }] },
      ],
      meetings: [
        { id: uid("e"), day: TODAY, time: "09:30", title: "Marketing Team", where: "Meeting Room 02" },
        { id: uid("e"), day: TODAY, time: "11:20", title: "Client briefing", where: "Zoom P&G client" },
        { id: uid("e"), day: TODAY, time: "13:00", title: "Lunch meeting", where: "BBB TS" },
        { id: uid("e"), day: D(1), time: "10:00", title: "Design review", where: "Room 04" },
        { id: uid("e"), day: D(3), time: "15:00", title: "HRP sync", where: "Zoom" },
      ],
      notes: [
        { id: uid("n"), title: "Marketing meeting", text: "Don't forget to catch-up with Mr Morgan" },
        { id: uid("n"), title: "Bank account", text: "Contact Jim at the bank" },
        { id: uid("n"), title: "IT issues", text: "Contact Jim at IT about my mobile" },
      ],
    };
  }
  let S = load();
  function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 2) return d; } catch (e) { /* ignore */ } return seed(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  const UI = { open: { projects: false, teams: false, insights: false }, drawer: null, chat: null, taskTab: "mine", prio: "", status: "", proj: "", folder: "", mailBox: "in", mail: null, feedOpen: true, calDay: TODAY, calWeek: 0 };

  /* ---------- helpers ---------- */
  const proj = (id) => PROJECTS.find((p) => p.id === id);
  const person = (id) => PEOPLE[id];
  const av = (id, cls = "") => `<span class="av ${cls}" title="${esc(person(id)?.name || "")}"><img src="assets/people/${id}.png" alt="${esc(person(id)?.name || "")}"></span>`;
  const status = (t) => t.done ? "done" : t.due < TODAY ? "overdue" : t.status;
  const ST = { todo: "Not started", progress: "In progress", overdue: "Overdue", done: "Completed" };
  const PR = { high: "High", medium: "Medium", low: "Low" };
  const STC = { todo: "#7a0bd1", progress: "#ef5ee0", overdue: "#e5262e", done: "#4bb5d6" };
  const openCount = () => S.tasks.filter((t) => t.who === ME && !t.done).length;
  const unreadMail = () => S.inbox.filter((m) => m.box === "in" && m.unread).length;
  const mention = (s) => esc(s).replace(/@([\w.]+)/g, '<span class="mention">@$1</span>');

  let toastT;
  function toast(msg, undo) {
    document.querySelectorAll(".toast").forEach((n) => n.remove());
    const n = document.createElement("div"); n.className = "toast"; n.setAttribute("role", "status");
    n.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-act="undo">Undo</button>' : ""}`;
    document.body.appendChild(n); clearTimeout(toastT); toastT = setTimeout(() => n.remove(), 3200);
    UNDO = undo || null;
  }
  let UNDO = null;
  const ov = $("#overlay");
  function modal(html) { ov.innerHTML = `<div class="scrim" data-act="close"></div><div class="modal" role="dialog" aria-modal="true"><button class="icon-btn x" data-act="close" aria-label="Close">${I.x}</button>${html}</div>`; const f = ov.querySelector(".modal input, .modal select, .modal textarea, .modal .pick button"); f && f.focus(); }
  const closeModal = () => { ov.innerHTML = ""; };

  /* =================== sidebar =================== */
  function side() {
    const cur = location.hash.replace(/^#\/?/, "").split("/");
    const a = (h, icon, label, extra = "", match = h) => `<a href="#/${h}" ${cur[0] === match && !(match === "project" && cur[1] !== h.split("/")[1]) ? 'aria-current="page"' : ""} title="${label}">${icon}<span class="lbl">${label}</span>${extra}</a>`;
    const grp = (k, icon, label, items) => `<button class="${UI.open[k] ? "open" : ""}" data-act="grp" data-k="${k}" aria-expanded="${UI.open[k]}" title="${label}">${icon}<span class="lbl">${label}</span>${`<span class="chev">${I.down}</span>`}</button>${UI.open[k] ? `<div class="sub">${items}</div>` : ""}`;
    $("#side").innerHTML = `
      <button class="collapse" data-act="collapse" aria-label="${S.collapsed ? "Expand" : "Collapse"} menu">${I.left}</button>
      <a class="brand" href="#/dashboard"><img src="assets/icon.svg" alt=""><span>Layers</span></a>
      <div class="create-row"><button class="icon-btn" data-act="settings" aria-label="Settings">${I.gear}</button><button class="btn btn-pri" data-act="create">${I.plus}<span class="btn-txt">Create</span></button></div>
      <nav class="nav" aria-label="Main">
        ${a("dashboard", I.dash, "Dashboard")}
        ${a("tasks", I.check, "Tasks", `<span class="badge">${openCount()}</span>`)}
        ${a("inbox", I.bell, "Inbox", `<span class="badge">${unreadMail()}</span>`)}
      </nav>
      <div class="nav-gap"></div>
      <nav class="nav" aria-label="Workspace">
        ${a("projects", I.proj, "Projects")}
        ${grp("teams", I.team, "Teams", PROJECTS.map((p) => `<a href="#/project/${p.id}/team"><i style="background:${p.g}"></i>${p.name} team</a>`).join(""))}
        ${grp("insights", I.ins, "Insights", PROJECTS.map((p) => `<a href="#/project/${p.id}/insights"><i style="background:${p.g}"></i>${p.name}</a>`).join(""))}
        <a href="#/clients" ${cur[0] === "clients" ? 'aria-current="page"' : ""} title="Clients">${I.client}<span class="lbl">Clients</span></a>
      </nav>
      <div class="nav-gap" style="max-height:60px"></div>
      <div class="side-foot"><span class="me">${av(ME).replace('class="av "', 'class="av" style="width:100%;height:100%;box-shadow:none"')}</span><button class="btn btn-pri" data-act="chat">${I.chat}<span>Chat</span></button></div>`;
    $("#shell").classList.toggle("collapsed", !!S.collapsed);
  }
  function rail() {
    $("#rail").innerHTML = `<button class="icon-btn" data-act="drawer" data-k="schedule" aria-label="Schedule" aria-pressed="${UI.drawer === "schedule"}" title="Schedule">${I.cal}</button><button class="icon-btn" data-act="drawer" data-k="notes" aria-label="Notes" aria-pressed="${UI.drawer === "notes"}" title="Notes">${I.notes}</button>`;
  }
  const top = (title) => `<header class="top"><h1>${title}</h1><div class="top-r"><button class="btn btn-pri" data-act="help">${I.help}Help</button><button class="space" data-act="space" aria-haspopup="menu">${esc(S.space)} ${I.down}</button></div></header>`;

  /* =================== shared blocks =================== */
  function taskTable(list, { project = true } = {}) {
    if (!list.length) return `<div class="empty">No tasks here. <button class="more" style="display:inline;color:var(--pri)" data-act="new-task">Create one</button></div>`;
    return `<table class="tbl"><thead><tr><th class="ck"><span class="sr">Done</span></th><th>Task</th>${project ? '<th class="opt">Project</th>' : ""}<th>Assignee</th><th>Due date</th><th>Priority</th><th>Status</th><th class="opt">Comment</th></tr></thead><tbody>
      ${list.map((t) => { const st = status(t); return `<tr class="row" data-act="task" data-id="${t.id}">
        <td class="ck"><button class="chk ${t.done ? "on" : ""}" data-act="toggle" data-id="${t.id}" aria-label="${t.done ? "Reopen" : "Complete"} ${esc(t.title)}">${t.done ? I.tick : ""}</button></td>
        <td class="${t.done ? "done-t" : ""}">${esc(t.title)}</td>
        ${project ? `<td class="opt">${esc(proj(t.project).name)}</td>` : ""}
        <td>${esc(person(t.who).name)}</td>
        <td>${short(t.start)}–${short(t.due)}</td>
        <td><span class="pill ${t.priority}">${PR[t.priority]}</span></td>
        <td><span class="st ${st}"><i></i>${ST[st]}</span></td>
        <td class="opt">${esc(t.comment)}</td></tr>`; }).join("")}
    </tbody></table>`;
  }
  const projCards = (cls = "", withAdd = false) => `<div class="projects">${PROJECTS.map((p) => `<a class="proj ${cls}" href="#/project/${p.id}" style="background:${p.g}"><b>${p.name}</b><span>${p.sub}</span></a>`).join("")}${withAdd ? '<button class="proj add" data-act="new-project"><b>+</b><span>New project</span></button>' : ""}</div>`;
  const teamStrip = (pid = "pg") => { const t = S.team[pid]; return `<div class="card team-strip"><div class="card-h"><span class="t">${I.team}Team</span><a class="more" href="#/project/${pid}/team">Manage</a></div><div class="card-b"><div class="faces">${t.slice(0, 4).map((id) => av(id)).join("")}${t.length > 4 ? `<span class="more-n">+${t.length - 4}</span>` : ""}<button class="btn btn-ghost btn-sm add-m" data-act="add-member" data-p="${pid}">${I.plus}Add</button></div></div></div>`; };
  function feed(pid) {
    const posts = S.feed.filter((p) => p.project === pid);
    return `<section class="feed"><button class="toggle-h" data-act="feed-toggle" aria-expanded="${UI.feedOpen}">${I.down}Updated feed <span class="hint" style="margin-left:6px">· posts everyone on the project can see (private messages are in Chat)</span></button>
      ${UI.feedOpen ? `<div class="feed-box">
        ${posts.map((p) => `<div class="post">${av(p.who)}<div><b>${esc(person(p.who).name)}</b><p>${mention(p.text)}</p></div><time>${esc(p.at)}</time></div>`).join("") || '<p class="hint">No posts yet.</p>'}
        <form class="composer" data-form="post" data-p="${pid}">${av(ME)}<input name="text" placeholder="Write an update… use @ to mention someone" aria-label="Write an update" autocomplete="off"><button class="btn btn-pri btn-sm" type="submit">Post</button></form>
        <div class="invite"><div class="faces">${S.team[pid].slice(0, 4).map((id) => av(id)).join("")}</div><span>Invite your teammates and start collaborating on this project</span><button class="btn btn-pri btn-sm" data-act="add-member" data-p="${pid}" style="margin-left:auto">Invite</button></div>
      </div>` : ""}</section>`;
  }
  function filters() {
    const c = (g, v, l, dot) => `<button class="chip" data-act="filt" data-g="${g}" data-v="${v}" aria-pressed="${UI[g] === v}">${dot ? `<i style="background:${dot}"></i>` : ""}${l}</button>`;
    return `<div class="filters" role="group" aria-label="Filter tasks"><span class="hint">Priority</span>${c("prio", "high", "High", "var(--high)")}${c("prio", "medium", "Medium", "var(--med)")}${c("prio", "low", "Low", "var(--low)")}<span class="hint" style="margin-left:8px">Status</span>${c("status", "overdue", "Overdue")}${c("status", "progress", "In progress")}${c("status", "todo", "Not started")}${UI.prio || UI.status ? '<button class="more" data-act="filt-clear" style="color:var(--pri)">Clear</button>' : ""}</div>`;
  }
  const applyFilters = (list) => list.filter((t) => (!UI.prio || t.priority === UI.prio) && (!UI.status || status(t) === UI.status));

  /* =================== charts (SVG from live data) =================== */
  function pie(list) {
    const c = { todo: 0, progress: 0, overdue: 0, done: 0 }; list.forEach((t) => c[status(t)]++);
    const tot = list.length || 1; let a = -Math.PI / 2; const R = 82, cx = 100, cy = 100;
    const lbl = { todo: "Not started", progress: "In progress", overdue: "Overdue", done: "Done" };
    const col = { todo: "#8f5be8", progress: "#ef5ee0", overdue: "#f2d200", done: "#7ea62f" };
    const segs = Object.keys(c).filter((k) => c[k]).map((k) => {
      const f = c[k] / tot, b = a + f * Math.PI * 2, large = f > .5 ? 1 : 0;
      const p = f >= .999 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col[k]}"/>` : `<path d="M${cx} ${cy}L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)}Z" fill="${col[k]}" stroke="#fff" stroke-width="1.5"/>`;
      const m = (a + b) / 2, tx = cx + R * .58 * Math.cos(m), ty = cy + R * .58 * Math.sin(m); a = b;
      return `${p}<text x="${tx}" y="${ty}" text-anchor="middle" font-size="10" fill="#fff" font-family="Inter">${lbl[k]}</text><text x="${tx}" y="${ty + 12}" text-anchor="middle" font-size="10" font-weight="600" fill="#fff" font-family="Inter">${c[k]}</text>`;
    }).join("");
    return `<div class="chart"><h3>Task status</h3><svg viewBox="0 0 200 200" width="100%" role="img" aria-label="Task status: ${Object.entries(c).map(([k, v]) => `${v} ${lbl[k]}`).join(", ")}">${segs}</svg></div>`;
  }
  function workload(pid) {
    const ids = S.team[pid].filter((id) => S.tasks.some((t) => t.project === pid && t.who === id)).slice(0, 5);
    const max = Math.max(1, ...ids.map((id) => S.tasks.filter((t) => t.project === pid && t.who === id).length));
    return `<div class="chart"><div class="legend">${Object.entries(ST).map(([k, l]) => `<span><i style="background:${STC[k]}"></i>${l}</span>`).join("")}</div><div class="wl">${ids.map((id) => {
      const mine = S.tasks.filter((t) => t.project === pid && t.who === id);
      return `<div class="wl-row">${av(id)}<div class="wl-bar" aria-label="${esc(person(id).name)}: ${mine.length} tasks">${["todo", "progress", "overdue", "done"].map((k) => { const n = mine.filter((t) => status(t) === k).length; return n ? `<span style="width:${(n / max) * 100}%;background:${STC[k]}" title="${n} ${ST[k]}"></span>` : ""; }).join("")}</div></div>`;
    }).join("") || '<p class="hint">Nobody has tasks yet.</p>'}</div></div>`;
  }
  function gantt(pid) {
    const list = S.tasks.filter((t) => t.project === pid).slice(0, 7);
    const start = addDays(NOW, -7), span = 28;
    const pos = (s) => Math.max(0, Math.min(1, (parse(s) - start) / (span * 864e5)));
    const col = ["#a3d016", "#7ea62f", "#7ea62f", "#6865f6", "#ef5ee0", "#7cc4e6", "#7cc4e6"];
    return `<div class="chart" style="padding:10px 0 10px 10px;overflow:hidden"><table class="gantt"><thead><tr><th></th>${[1, 2, 3, 4].map((w) => `<th>Week ${w}</th>`).join("")}</tr></thead><tbody>
      ${list.map((t, k) => { const a = pos(t.start), b = Math.max(pos(t.due), a + .04); return `<tr><td class="n" style="font-weight:${k % 3 === 0 ? 600 : 400}">${k + 1}. ${esc(t.title)}</td><td colspan="4" style="padding:0"><span class="g" style="left:${a * 100}%;width:${(b - a) * 100}%;background:${col[k % col.length]}" title="${short(t.start)}–${short(t.due)}"></span></td></tr>`; }).join("")}
    </tbody></table></div>`;
  }

  /* =================== views =================== */
  const V = {};
  V.dashboard = () => {
    const mine = S.tasks.filter((t) => t.who === ME || t.project === "pg");
    const c = { n: S.tasks.filter((t) => t.fresh && !t.done).length, p: S.tasks.filter((t) => status(t) === "progress").length, d: S.tasks.filter((t) => t.done).length, o: S.tasks.filter((t) => status(t) === "overdue").length };
    return `${top("Dashboard")}<div class="wrap">
      <div class="grid-dash"><div style="display:grid;gap:18px;min-width:0">
        <section class="card"><div class="card-h"><span class="t">${I.ins}Insights</span></div><div class="card-b"><div class="kpis">
          <a class="kpi" href="#/projects"><div class="n" style="text-align:center">${PROJECTS.length}</div><div class="l" style="text-align:center">Projects</div><div style="display:flex;justify-content:space-between;margin-top:8px"><span class="s">${PROJECTS.length - 2}<br><b>On-going</b></span><span class="s" style="text-align:right">2<br><b>New</b></span></div></a>
          <a class="kpi" href="#/tasks"><div style="display:flex;justify-content:space-between"><div class="s" style="line-height:1.6">${c.n} <b>New</b><br>${c.p} <b>In process</b><br>${c.d} <b>Completed</b><br>${c.o} <b style="color:var(--late)">Overdue</b></div><div style="text-align:right"><div class="n">${S.tasks.length}</div><div class="l">Tasks</div></div></div></a>
          <a class="kpi" href="#/project/pg/insights"><div class="s"><span style="font-size:14px;color:var(--ink)">$36K</span> / <span style="font-size:14px;color:var(--ink)">$44K</span> target per month</div><div class="bar" style="width:82%"></div><div class="l" style="text-align:center;margin:8px 0">Resources</div><div class="s"><span class="up">↑ 18%</span> vs last month</div></a>
        </div></div></section>
        <section class="card"><div class="card-h"><span class="t">${I.proj}Your recent projects</span><a class="more" href="#/projects">More projects ${I.right}</a></div><div class="card-b">${projCards("", true)}</div></section>
      </div>
      <section class="card" id="sched-card">${schedule()}</section></div>
      <section class="card"><div class="card-h"><span class="t">${I.check}Tasks</span><a class="more" href="#/tasks">All tasks ${I.right}</a></div><div class="card-b" style="display:grid;gap:10px">${filters()}${taskTable(applyFilters(mine.filter((t) => !t.done)).slice(0, 6))}</div></section>
      ${teamStrip("pg")}
    </div>`;
  };
  V.projects = () => `${top("Projects Overview")}<div class="wrap">
      <section class="card"><div class="card-h"><span class="t">${I.proj}Your recent projects</span><button class="btn btn-ghost btn-sm" data-act="new-project">${I.plus}New project</button></div><div class="card-b">${projCards("big", true)}</div></section>
      <section class="card"><div class="card-h"><span class="t">${I.check}Tasks</span><a class="more" href="#/tasks">All tasks ${I.right}</a></div><div class="card-b" style="display:grid;gap:10px">${filters()}${taskTable(applyFilters(S.tasks.filter((t) => !t.done)).slice(0, 5))}</div></section>
      <div class="two">
        <section class="card"><div class="card-h"><span class="t">${I.notes}Project Files</span><a class="more" href="#/project/pg/files">Open ${I.right}</a></div><div class="card-b"><div class="docs">${S.files.slice(0, 6).map(docIcon).join("")}</div></div></section>
        <section class="card"><div class="card-h"><span class="t">${I.notes}Project Reports</span><a class="more" href="#/project/pg/insights">Insights ${I.right}</a></div><div class="card-b"><div class="docs">${["Project Timeline", "Budget", "Resources Reports", "Client feedback", "Annual Reports", "Finance"].map((n) => `<button class="doc" data-act="open-doc" data-n="${esc(n)}">${I.doc}${n}</button>`).join("")}</div></div></section>
      </div>
      ${teamStrip("pg")}
    </div>`;
  const docIcon = (f) => `<button class="doc ${f.new ? "new" : ""}" data-act="open-doc" data-n="${esc(f.name)}">${I.doc}${esc(f.name)}</button>`;

  /* project page with sub-views */
  const TABS = [["", "Overview"], ["tasks", "Tasks"], ["files", "Files"], ["team", "Team"], ["insights", "Insights"]];
  V.project = (pid = "pg", sub = "") => {
    const p = proj(pid) || proj("pg"); pid = p.id;
    const title = { "": "Project Page", tasks: "Project Tasks", files: "Project Files", team: "Team", insights: "Project Insights" }[sub] || "Project Page";
    const head = `<div class="phead"><div class="pm">${av("maya")}<div><span>Maya Levy</span><b>Project Manager</b></div></div><h2>${esc(p.full)}</h2><button class="btn btn-pri" data-act="share" data-p="${pid}">${I.share}Share</button></div>
      <div class="seg" role="tablist" aria-label="Project sections">${TABS.map(([k, l]) => `<button role="tab" aria-pressed="${sub === k}" data-act="go" data-h="#/project/${pid}${k ? "/" + k : ""}">${l}</button>`).join("")}</div>`;
    let body = "";
    const pt = S.tasks.filter((t) => t.project === pid);
    if (!sub) body = `
      <section class="card"><div class="card-h"><span class="t">${I.proj}Project areas</span></div><div class="card-b"><div class="projects">
        ${[["tasks", "Tasks", "linear-gradient(180deg,#ff3ec8,#ef8ad8)"], ["files", "Files", "linear-gradient(180deg,#f0954f,#f2c88e)"], ["team", "Team", "linear-gradient(180deg,#b3a8f7,#7a6cf0)"], ["insights", "Insights", "linear-gradient(180deg,#38aec4,#86cbea)"]].map(([k, l, g]) => `<a class="proj tile" href="#/project/${pid}/${k}" style="background:${g}"><b>${l}</b><span>${k === "tasks" ? `${pt.filter((t) => !t.done).length} open` : k === "files" ? `${S.files.filter((f) => f.project === pid).length} files` : k === "team" ? `${S.team[pid].length} members` : "Reports & charts"}</span></a>`).join("")}
        <button class="proj tile" data-act="weekly" style="background:linear-gradient(180deg,#f5e000,#d4c000)"><b style="font-size:26px">Weekly Report</b><span>Generate now</span></button>
      </div></div></section>
      <div class="charts">${pie(pt)}${workload(pid)}${gantt(pid)}</div>
      ${feed(pid)}${teamStrip(pid)}`;
    if (sub === "tasks") body = `<section class="card"><div class="card-h"><span class="t">${I.check}Tasks on ${esc(p.name)}</span><button class="btn btn-pri btn-sm" data-act="new-task" data-p="${pid}">${I.plus}New task</button></div><div class="card-b" style="display:grid;gap:10px">${filters()}${taskTable(applyFilters(pt), { project: false })}</div></section>${feed(pid)}`;
    if (sub === "files") {
      const FOLDERS = [["progress", "Progress Reports"], ["fin", "Financial Reports"], ["stake", "Stakeholder Reports"], ["post", "Post-Implementation"], ["exec", "Executive Summary"]];
      const list = S.files.filter((f) => f.project === pid && (!UI.folder || f.folder === UI.folder));
      body = `<section class="card"><div class="card-h"><span class="t" style="color:var(--pri)">Project Files</span><span style="display:flex;gap:6px"><button class="icon-btn" data-act="folder-clear" aria-label="Show all files" title="All files">${I.filter}</button><button class="icon-btn" data-act="upload" data-p="${pid}" aria-label="Upload a file" title="Upload">${I.upload}</button></span></div><div class="card-b" style="display:grid;gap:18px">
        <div class="folders">${FOLDERS.map(([k, l]) => `<button class="folder" data-act="folder" data-k="${k}" aria-pressed="${UI.folder === k}">${l}<small>${((n) => `${n} file${n === 1 ? "" : "s"}`)(S.files.filter((f) => f.project === pid && f.folder === k).length)}</small></button>`).join("")}</div>
        <div><p class="hint" style="margin-bottom:10px">${UI.folder ? `${FOLDERS.find(([k]) => k === UI.folder)[1]} · <button class="more" style="display:inline;color:var(--pri)" data-act="folder-clear">show all</button>` : "Latest opened files"}</p><div class="docs">${list.map(docIcon).join("") || '<span class="hint">This folder is empty. Use the upload button to add a file.</span>'}</div></div>
      </div></section>${feed(pid)}`;
    }
    if (sub === "team") {
      const t = S.team[pid];
      body = `<section class="card"><div class="card-h"><span class="t" style="color:var(--pri)">Project Team</span><button class="btn btn-pri btn-sm" data-act="add-member" data-p="${pid}">${I.plus}Add team member</button></div><div class="card-b" style="padding:0"><div class="team-grid">
        <div class="members">${t.map((id) => { const m = person(id), mt = S.tasks.filter((x) => x.who === id); return `<div class="member">${id !== "maya" ? `<button class="rm" data-act="rm-member" data-p="${pid}" data-id="${id}" aria-label="Remove ${esc(m.name)} from ${esc(p.name)}">${I.x}</button>` : ""}${av(id)}<b>${esc(m.name.split(" ")[0])} ${esc(m.name.split(" ")[1][0])}.</b><span class="role">${esc(m.role)}</span><div class="handle">${esc(m.handle)}</div><div class="stats"><span><b>${Object.keys(S.team).filter((k) => S.team[k].includes(id)).length}</b>Projects</span><span><b>${mt.filter((x) => !x.done).length}</b>Open tasks</span><span><b>${mt.filter((x) => status(x) === "overdue").length}</b>Overdue</span></div></div>`; }).join("")}
          <button class="member add" data-act="add-member" data-p="${pid}"><span>+</span>Add team member</button></div>
        <div class="roster"><h3>Total team members <b>${t.length}</b></h3><ul>${t.map((id) => `<li><div>${esc(person(id).name)}<br><span>${esc(person(id).role)}</span></div><span>${esc(person(id).handle)}</span></li>`).join("")}</ul></div>
      </div></div></section>${feed(pid)}`;
    }
    if (sub === "insights") {
      const done = pt.filter((t) => t.done).length, pct = pt.length ? Math.round((done / pt.length) * 100) : 0;
      const ring = (v, l, col) => { const r = 34, c = 2 * Math.PI * r; return `<div class="ring"><svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="${r}" fill="none" stroke="#e7e6ff" stroke-width="12"/><circle cx="48" cy="48" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-dasharray="${(v / 100) * c} ${c}" transform="rotate(-90 48 48)" stroke-linecap="round"/><text x="48" y="54" text-anchor="middle" font-size="18" font-family="Poppins" fill="#3b3a3a">${v}%</text></svg>${l}</div>`; };
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], vals = [42, 55, 48, 66, 72, 60, 78, 70, 84, 76, 88, 92];
      const ontime = pt.filter((t) => t.done || t.due >= TODAY).length;
      body = `<section class="card"><div class="card-h"><span class="t" style="color:var(--pri)">Project Insights</span><button class="more" data-act="weekly">Weekly report ${I.right}</button></div><div class="card-b" style="display:grid;gap:16px">
        <div class="ins">${ring(pct, "Completed", "#6865f6")}${ring(pt.length ? Math.round((ontime / pt.length) * 100) : 0, "On schedule", "#ef5ee0")}${ring(82, "Budget used", "#38aec4")}
          <div class="chart" style="min-height:0"><h3>Tasks closed per month</h3><svg viewBox="0 0 360 120" width="100%" role="img" aria-label="Tasks closed per month">${vals.map((v, k) => `<rect x="${k * 30 + 6}" y="${110 - v}" width="18" height="${v}" rx="3" fill="${k === NOW.getMonth() ? "#6865f6" : "#c3c2ff"}"><title>${months[k]}: ${v}</title></rect><text x="${k * 30 + 15}" y="119" font-size="7" text-anchor="middle" fill="#696565">${months[k]}</text>`).join("")}</svg></div></div>
        <div class="charts" style="grid-template-columns:220px 1fr 1fr">${pie(pt)}${workload(pid)}<div class="chart"><h3>Resources vs target ($K)</h3><svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Spend against target"><polyline fill="none" stroke="#c3c2ff" stroke-width="2" stroke-dasharray="4 4" points="0,40 300,40"/><polyline fill="rgba(104,101,246,.12)" stroke="#6865f6" stroke-width="2" points="0,140 0,110 40,96 80,100 120,80 160,74 200,62 240,58 280,52 300,48 300,140"/><text x="4" y="34" font-size="9" fill="#696565">Target $44K</text></svg></div></div>
      </div></section>${feed(pid)}`;
    }
    return `${top(title)}<div class="wrap">${head}${body}</div>`;
  };

  /* tasks page — one list with clear tabs (usability fix) */
  V.tasks = () => {
    const tabs = [["mine", "My open tasks", S.tasks.filter((t) => t.who === ME && !t.done)], ["new", "Assigned to me this week", S.tasks.filter((t) => t.who === ME && t.fresh && !t.done)], ["team", "Whole team", S.tasks.filter((t) => !t.done)], ["done", "Completed", S.tasks.filter((t) => t.done)]];
    const cur = tabs.find(([k]) => k === UI.taskTab) || tabs[0];
    return `${top("Tasks")}<div class="wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div class="seg" role="tablist">${tabs.map(([k, l, list]) => `<button role="tab" aria-pressed="${UI.taskTab === k}" data-act="task-tab" data-k="${k}">${l} (${list.length})</button>`).join("")}</div><button class="btn btn-pri" data-act="new-task">${I.plus}New task</button></div>
      <section class="card"><div class="card-h"><span class="t">${cur[1]}</span><span class="hint">Tick the circle to complete a task · click a row to edit</span></div><div class="card-b" style="display:grid;gap:10px">${filters()}${taskTable(applyFilters(cur[2]))}</div></section>
      ${teamStrip("pg")}
    </div>`;
  };

  /* inbox */
  V.inbox = () => {
    const list = S.inbox.filter((m) => m.box === UI.mailBox);
    const open = S.inbox.find((m) => m.id === UI.mail);
    return `${top("Inbox")}<div class="wrap">
      <section class="card"><div class="card-h"><div class="tabs2"><button data-act="mailbox" data-k="in" aria-pressed="${UI.mailBox === "in"}">My Inbox ${unreadMail() ? `(${unreadMail()})` : ""}</button><button data-act="mailbox" data-k="sent" aria-pressed="${UI.mailBox === "sent"}">Sent</button></div><button class="btn btn-pri btn-sm" data-act="compose">${I.plus}New message</button></div>
        <div class="card-b">${list.length ? `<table class="mail"><tbody>${list.map((m) => `<tr class="${m.unread ? "unread" : ""}" data-act="mail" data-id="${m.id}">
          <td style="width:36px"><button class="star ${m.star ? "on" : ""}" data-act="star" data-id="${m.id}" aria-label="${m.star ? "Unstar" : "Star"}">${I.star}</button></td>
          <td style="width:150px">${m.box === "sent" ? "To: " + esc(person(m.to).name) : esc(person(m.from).name)}</td><td style="width:200px">${esc(m.subject)}</td><td style="color:var(--ink-2);font-weight:400">${esc(m.body.slice(0, 60))}…</td><td style="width:60px;font-weight:400">${esc(m.at)}</td>
          <td style="width:110px"><div class="acts"><button data-act="mail-read" data-id="${m.id}" aria-label="Mark ${m.unread ? "read" : "unread"}" title="Mark ${m.unread ? "read" : "unread"}">${I.mail}</button><button data-act="mail-del" data-id="${m.id}" aria-label="Delete" title="Delete">${I.trash}</button></div></td></tr>`).join("")}</tbody></table>` : '<div class="empty">Nothing here.</div>'}
        ${open ? `<div class="compose" style="margin-top:10px"><p style="margin:0 0 4px;font-weight:600">${esc(open.subject)}</p><p class="hint" style="margin:0 0 10px">${open.box === "sent" ? "To " + esc(person(open.to).name) : "From " + esc(person(open.from).name)} · ${esc(open.at)}</p><p style="margin:0 0 12px">${esc(open.body)}</p>${open.box === "in" ? `<form data-form="reply" data-id="${open.id}"><textarea name="text" placeholder="Write a reply…" aria-label="Reply"></textarea><div class="bar"><span class="hint">Reply to ${esc(person(open.from).name)}</span><button class="btn btn-pri btn-sm" type="submit">${I.send}Send</button></div></form>` : ""}</div>` : ""}
        </div></section>
      ${teamStrip("pg")}
    </div>`;
  };
  V.clients = () => `${top("Clients")}<div class="wrap"><section class="card"><div class="card-h"><span class="t">${I.client}Clients</span></div><div class="card-b"><div class="projects">${PROJECTS.map((p) => `<a class="proj big" href="#/project/${p.id}" style="background:${p.g}"><b>${p.name}</b><span>${S.tasks.filter((t) => t.project === p.id && !t.done).length} open tasks · ${S.team[p.id].length} people</span></a>`).join("")}</div></div></section></div>`;

  /* schedule (dashboard card + drawer) */
  function schedule() {
    const base = addDays(NOW, UI.calWeek * 7 - NOW.getDay());
    const days = Array.from({ length: 7 }, (_, k) => addDays(base, k));
    const list = S.meetings.filter((m) => m.day === UI.calDay).sort((a, b) => a.time.localeCompare(b.time));
    return `<div class="card-h"><span class="t">${I.cal}Schedule</span></div><div class="card-b">
      <div class="cal-h"><button data-act="week" data-d="-1" aria-label="Previous week">◀</button>${base.toLocaleDateString("en-GB", { month: "short", year: "numeric" })}<button data-act="week" data-d="1" aria-label="Next week">▶</button></div>
      <div class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span>${d}</span>`).join("")}${days.map((d) => `<button data-act="day" data-d="${iso(d)}" aria-pressed="${iso(d) === UI.calDay}" class="${S.meetings.some((m) => m.day === iso(d)) ? "has" : ""}" aria-label="${d.toDateString()}">${d.getDate()}</button>`).join("")}</div>
      <div class="slots">${list.map((m) => `<div class="slot"><time>${m.time}</time><div><b>${esc(m.title)}</b>${m.time} · ${esc(m.where)}</div><button class="icon-btn" data-act="del-meet" data-id="${m.id}" aria-label="Remove ${esc(m.title)}" style="width:26px;height:26px">${I.x}</button></div>`).join("") || '<p class="hint" style="text-align:center">No meetings this day.</p>'}</div>
      <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:14px" data-act="new-meet">Schedule a meeting</button></div>`;
  }
  function drawer() {
    document.querySelectorAll(".drawer").forEach((n) => n.remove());
    rail();
    if (!UI.drawer) return;
    const d = document.createElement("aside"); d.className = "drawer"; d.setAttribute("aria-label", UI.drawer);
    d.innerHTML = UI.drawer === "schedule"
      ? `<div class="drawer-h">Schedule<button class="icon-btn" data-act="drawer" data-k="schedule" aria-label="Close">${I.x}</button></div><div class="drawer-b card" style="box-shadow:none;border:0" id="sched-drawer">${schedule()}</div>`
      : `<div class="drawer-h">Notes<button class="icon-btn" data-act="drawer" data-k="notes" aria-label="Close">${I.x}</button></div><div class="drawer-b" style="display:grid;gap:10px;align-content:start">
          <form data-form="note" style="display:grid;gap:6px"><input class="fld-in" name="title" placeholder="Title" aria-label="Note title" style="height:34px;border:1px solid #ddd;border-radius:6px;padding:0 10px"><textarea name="text" placeholder="Write a note…" aria-label="Note" style="min-height:60px;border:1px solid #ddd;border-radius:6px;padding:8px 10px"></textarea><button class="btn btn-ghost btn-sm" type="submit">+ Add note</button></form>
          ${S.notes.map((n) => `<div class="note"><button class="x" data-act="del-note" data-id="${n.id}" aria-label="Delete note">${I.x}</button><b>${esc(n.title)}</b>${esc(n.text)}</div>`).join("")}</div>`;
    document.body.appendChild(d);
  }

  /* chat window (private messages; the Feed is project-wide) */
  function chat() {
    document.querySelectorAll(".chat").forEach((n) => n.remove());
    if (!UI.chat) return;
    const c = document.createElement("section"); c.className = "chat"; c.setAttribute("aria-label", "Chat");
    const conv = S.chats.find((x) => x.id === UI.chat);
    const head = `<div class="chat-top"><div class="dots3"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>${av(ME)}<span class="sp"></span>${conv ? `<button class="icon-btn" data-act="chat-back" aria-label="Back to chats">${I.left}</button>` : `<button class="icon-btn" data-act="new-chat" aria-label="New chat" title="New chat">${I.group}</button>`}<button class="icon-btn" data-act="chat-close" aria-label="Close chat">${I.down}</button></div>`;
    if (!conv) {
      c.innerHTML = `${head}<div class="chat-search"><input type="search" placeholder="Search" aria-label="Search chats" data-act="chat-search"></div><div class="chat-list">
        <div class="chat-row" style="cursor:default">${`<span class="grp" style="background:#fff;color:#555">${I.archive}</span>`}<div><b>Archived</b></div><time>19</time></div>
        ${S.chats.map((x) => `<button class="chat-row ${x.unread ? "unread" : ""}" data-act="open-chat" data-id="${x.id}">${x.with === "pg-team" ? `<span class="grp">${I.group}</span>` : av(x.with)}<div><b>${esc(x.name)}</b><span>${esc(x.last)}</span></div><time>${esc(x.at)}${x.unread ? ` <span class="badge" style="background:var(--pri);color:#fff;min-width:18px;padding:0 5px">${x.unread}</span>` : ""}</time></button>`).join("")}</div>`;
    } else {
      c.innerHTML = `${head}<div class="chat-search" style="padding:10px 12px;color:#fff;font:500 14px/1 var(--f-head)">${esc(conv.name)}</div><div class="msgs" id="msgs">${conv.msgs.map((m) => `<div class="msg ${m.who === ME ? "me" : ""}">${m.who !== ME && conv.with === "pg-team" ? `<b style="font-size:11px">${esc(person(m.who).name)}</b><br>` : ""}${esc(m.text)}<small>${esc(m.at)}</small></div>`).join("")}</div><div class="typing" id="typing"></div><form class="chat-in" data-form="chat"><input name="text" placeholder="Message ${esc(conv.name.split(" ")[0])}…" aria-label="Message" autocomplete="off"><button class="btn btn-pri btn-sm" type="submit" aria-label="Send">${I.send}</button></form>`;
    }
    document.body.appendChild(c);
    const m = $("#msgs"); if (m) m.scrollTop = m.scrollHeight;
    const inp = c.querySelector(".chat-in input"); inp && inp.focus();
  }
  const REPLIES = ["On it!", "Sounds good 👍", "Let's discuss at the stand-up", "Thanks, Maya!", "Sending it over in 5 min", "Great, I'll update the task"];

  /* =================== router =================== */
  function route() {
    const [name = "dashboard", a, b] = location.hash.replace(/^#\/?/, "").split("/");
    const fn = V[name] || V.dashboard;
    $("#main").innerHTML = fn(a, b);
    side(); rail();
    $("#main").scrollTop = 0;
  }
  function refresh() { const y = $("#main").scrollTop; route(); $("#main").scrollTop = y; if (UI.drawer) drawer(); }

  /* =================== modals =================== */
  function taskForm(t, pid) {
    const p = t ? t.project : pid || "pg";
    modal(`<h2>${t ? "Edit task" : "New task"}</h2><p class="sub-t">${t ? `On ${esc(proj(p).full)}` : "Assign it, set a due date and priority"}</p>
      <form data-form="task" data-id="${t ? t.id : ""}">
        <div class="fld"><label for="f-title">Task</label><input id="f-title" name="title" required value="${esc(t?.title || "")}" placeholder="e.g. Draft P&G brief"></div>
        <div class="row2"><div class="fld"><label for="f-proj">Project</label><select id="f-proj" name="project">${PROJECTS.map((x) => `<option value="${x.id}" ${x.id === p ? "selected" : ""}>${x.full}</option>`).join("")}</select></div>
        <div class="fld"><label for="f-who">Assignee</label><select id="f-who" name="who">${Object.entries(PEOPLE).map(([id, m]) => `<option value="${id}" ${id === (t?.who || ME) ? "selected" : ""}>${m.name}</option>`).join("")}</select></div></div>
        <div class="row2"><div class="fld"><label for="f-start">Start</label><input id="f-start" type="date" name="start" value="${t?.start || TODAY}"></div><div class="fld"><label for="f-due">Due</label><input id="f-due" type="date" name="due" value="${t?.due || D(3)}"></div></div>
        <div class="row2"><div class="fld"><label for="f-pr">Priority</label><select id="f-pr" name="priority">${Object.entries(PR).map(([k, l]) => `<option value="${k}" ${k === (t?.priority || "medium") ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld"><label for="f-st">Status</label><select id="f-st" name="status">${["todo", "progress", "done"].map((k) => `<option value="${k}" ${(t ? (t.done ? "done" : t.status) : "todo") === k ? "selected" : ""}>${ST[k]}</option>`).join("")}</select></div></div>
        <div class="fld"><label for="f-c">Comment</label><input id="f-c" name="comment" value="${esc(t?.comment || "")}" placeholder="Optional"></div>
        <div class="m-acts">${t ? `<button type="button" class="btn btn-ghost" data-act="del-task" data-id="${t.id}" style="margin-right:auto;color:var(--late);border-color:var(--late)">Delete</button>` : ""}<button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-pri" type="submit">${t ? "Save" : "Create task"}</button></div>
      </form>`);
  }
  function memberPicker(pid) {
    const out = Object.keys(PEOPLE).filter((id) => !S.team[pid].includes(id));
    modal(`<h2>Add a team member</h2><p class="sub-t">To ${esc(proj(pid).full)}. They'll see its tasks, files and feed.</p>
      <div class="pick">${out.map((id) => `<button data-act="pick-member" data-p="${pid}" data-id="${id}">${av(id)}<span>${esc(person(id).name)}<small>${esc(person(id).role)}</small></span><span class="btn btn-pri btn-sm">Add</span></button>`).join("") || '<p class="hint">Everyone in the company is already on this project.</p>'}</div>
      <form data-form="invite" data-p="${pid}" style="margin-top:14px;border-top:1px solid #eee;padding-top:14px"><div class="fld"><label for="f-mail">Or invite by email</label><input id="f-mail" type="email" name="email" placeholder="name@company.com" required></div><div class="m-acts"><button class="btn btn-ghost" type="submit">Send invite</button></div></form>`);
  }

  /* =================== events =================== */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) { if (!e.target.closest(".menu")) document.querySelectorAll(".menu").forEach((n) => n.remove()); return; }
    const act = el.dataset.act, id = el.dataset.id;
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    switch (act) {
      case "close": closeModal(); break;
      case "go": go(el.dataset.h); break;
      case "collapse": S.collapsed = !S.collapsed; save(); side(); break;
      case "grp": UI.open[el.dataset.k] = !UI.open[el.dataset.k]; side(); break;
      case "settings": modal(`<h2>Settings</h2><p class="sub-t">Demo workspace</p><div class="m-acts" style="justify-content:space-between"><button class="btn btn-ghost" data-act="reset">Reset demo data</button><button class="btn btn-pri" data-act="close">Done</button></div>`); break;
      case "reset": S = seed(); save(); closeModal(); UI.chat = null; chat(); route(); toast("Demo data restored"); break;
      case "create": {
        const r = el.getBoundingClientRect(); document.querySelectorAll(".menu").forEach((n) => n.remove());
        const m = document.createElement("div"); m.className = "menu"; m.style.left = r.left + "px"; m.style.top = r.bottom + 6 + "px"; m.setAttribute("role", "menu");
        m.innerHTML = `<button data-act="new-task">New task</button><button data-act="new-project">New project</button><button data-act="new-meet">Meeting</button><button data-act="compose">Message</button><button data-act="upload" data-p="pg">Upload a file</button>`;
        document.body.appendChild(m); stop(); return;
      }
      case "space": {
        const r = el.getBoundingClientRect(); document.querySelectorAll(".menu").forEach((n) => n.remove());
        const m = document.createElement("div"); m.className = "menu"; m.style.right = innerWidth - r.right + "px"; m.style.top = r.bottom + 6 + "px";
        m.innerHTML = ["My space", "P&G team space", "Agency space"].map((s) => `<button data-act="set-space" data-v="${s}">${s}${s === S.space ? " ✓" : ""}</button>`).join("") + '<hr><button data-act="settings">Settings</button>';
        document.body.appendChild(m); stop(); return;
      }
      case "set-space": S.space = el.dataset.v; save(); document.querySelectorAll(".menu").forEach((n) => n.remove()); refresh(); toast(`Switched to ${S.space}`); break;
      case "help": modal(`<h2>Help</h2><p class="sub-t">Quick guide to Layers</p><ol class="help"><li><b>Create</b> adds a task, project, meeting, message or file.</li><li><b>Tasks</b> shows your open tasks; switch tabs for new, team or completed ones. Use the priority chips to filter.</li><li>Open a project card for its <b>Tasks, Files, Team and Insights</b>.</li><li><b>Chat</b> is for private messages. The <b>Updated feed</b> is for posts the whole project sees.</li><li>The calendar and notes icons on the right open your <b>Schedule</b> and <b>Notes</b>.</li></ol><div class="m-acts"><button class="btn btn-pri" data-act="close">Got it</button></div>`); break;

      /* tasks */
      case "new-task": document.querySelectorAll(".menu").forEach((n) => n.remove()); taskForm(null, el.dataset.p); break;
      case "task": taskForm(S.tasks.find((t) => t.id === id)); break;
      case "toggle": { stop(); const t = S.tasks.find((x) => x.id === id); t.done = !t.done; if (t.done) t.fresh = false; save(); refresh(); toast(t.done ? `Completed: ${t.title}` : `Reopened: ${t.title}`, () => { t.done = !t.done; save(); refresh(); }); return; }
      case "del-task": { const k = S.tasks.findIndex((t) => t.id === id), t = S.tasks[k]; S.tasks.splice(k, 1); save(); closeModal(); refresh(); toast("Task deleted", () => { S.tasks.splice(k, 0, t); save(); refresh(); }); break; }
      case "task-tab": UI.taskTab = el.dataset.k; refresh(); break;
      case "filt": { const g = el.dataset.g, v = el.dataset.v; UI[g] = UI[g] === v ? "" : v; refresh(); break; }
      case "filt-clear": UI.prio = ""; UI.status = ""; refresh(); break;
      case "undo": if (UNDO) { UNDO(); UNDO = null; } document.querySelectorAll(".toast").forEach((n) => n.remove()); break;

      /* projects, team, files */
      case "new-project": document.querySelectorAll(".menu").forEach((n) => n.remove()); modal(`<h2>New project</h2><p class="sub-t">Demo: projects are fixed to the five from the design. This form shows the flow.</p><form data-form="project"><div class="fld"><label for="f-pn">Project name</label><input id="f-pn" name="n" required placeholder="e.g. Nike"></div><div class="fld"><label for="f-pc">Client goal</label><input id="f-pc" placeholder="e.g. Brand refresh"></div><div class="m-acts"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-pri" type="submit">Create</button></div></form>`); break;
      case "add-member": memberPicker(el.dataset.p || "pg"); break;
      case "pick-member": { const pid = el.dataset.p; S.team[pid].push(id); S.feed.unshift({ id: uid("p"), who: ME, text: `Welcome ${person(id).handle} to the team!`, at: hhmm(), project: pid }); save(); closeModal(); refresh(); toast(`${person(id).name} added to ${proj(pid).name}`); break; }
      case "rm-member": { const pid = el.dataset.p, k = S.team[pid].indexOf(id); S.team[pid].splice(k, 1); save(); refresh(); toast(`${person(id).name} removed from ${proj(pid).name}`, () => { S.team[pid].splice(k, 0, id); save(); refresh(); }); break; }
      case "folder": UI.folder = UI.folder === el.dataset.k ? "" : el.dataset.k; refresh(); break;
      case "folder-clear": UI.folder = ""; refresh(); break;
      case "upload": { document.querySelectorAll(".menu").forEach((n) => n.remove()); const inp = document.createElement("input"); inp.type = "file"; inp.onchange = () => { const f = inp.files[0]; if (!f) return; S.files.unshift({ id: uid("f"), name: f.name.replace(/\.[^.]+$/, "").slice(0, 24), folder: UI.folder || "progress", project: el.dataset.p || "pg", at: TODAY, new: true }); save(); if (!location.hash.includes("/files")) go(`#/project/${el.dataset.p || "pg"}/files`); else refresh(); toast(`Uploaded ${f.name} (kept in this demo only as a name)`); }; inp.click(); break; }
      case "open-doc": modal(`<h2>${esc(el.dataset.n)}</h2><p class="sub-t">Document preview</p><div style="background:var(--panel);border-radius:8px;padding:18px;display:grid;gap:8px">${[90, 70, 84, 60, 76, 40].map((w) => `<span style="height:8px;border-radius:4px;background:#d9d8ff;width:${w}%"></span>`).join("")}</div><div class="m-acts"><button class="btn btn-ghost" data-act="share" data-p="pg">Share</button><button class="btn btn-pri" data-act="close">Close</button></div>`); break;
      case "weekly": { const pt = S.tasks.filter((t) => t.project === (location.hash.split("/")[2] || "pg")); modal(`<h2>Weekly report</h2><p class="sub-t">Generated from live project data</p><ul class="help"><li><b>${pt.filter((t) => t.done).length}</b> tasks completed</li><li><b>${pt.filter((t) => status(t) === "progress").length}</b> in progress</li><li><b style="color:var(--late)">${pt.filter((t) => status(t) === "overdue").length}</b> overdue: ${pt.filter((t) => status(t) === "overdue").map((t) => esc(t.title)).join(", ") || "none"}</li></ul><div class="m-acts"><button class="btn btn-pri" data-act="report-post">Post to feed</button></div>`); break; }
      case "report-post": { const pid = location.hash.split("/")[2] || "pg"; S.feed.unshift({ id: uid("p"), who: ME, text: "Posted this week's report. Overdue items are flagged, please update your tasks.", at: hhmm(), project: pid }); save(); closeModal(); refresh(); toast("Report posted to the feed"); break; }
      case "share": { const pid = el.dataset.p || "pg"; const link = `${location.origin}${location.pathname}#/project/${pid}`; modal(`<h2>Share ${esc(proj(pid).full)}</h2><p class="sub-t">Send it in a chat, post it to the feed, or copy the link.</p><div class="fld"><label for="f-link">Link</label><input id="f-link" readonly value="${esc(link)}"></div><div class="m-acts" style="flex-wrap:wrap"><button class="btn btn-ghost" data-act="copy-link">Copy link</button><button class="btn btn-ghost" data-act="share-feed" data-p="${pid}">Post to feed</button><button class="btn btn-pri" data-act="share-chat" data-p="${pid}">Send in team chat</button></div>`); break; }
      case "copy-link": { const v = $("#f-link").value; (navigator.clipboard?.writeText(v) || Promise.reject()).then(() => toast("Link copied"), () => { $("#f-link").select(); toast("Press Ctrl+C to copy"); }); break; }
      case "share-feed": S.feed.unshift({ id: uid("p"), who: ME, text: `Shared the ${proj(el.dataset.p).full} project page with everyone`, at: hhmm(), project: el.dataset.p }); save(); closeModal(); refresh(); toast("Posted to the feed"); break;
      case "share-chat": { const c = S.chats[0]; c.msgs.push({ who: ME, text: `Here's the ${proj(el.dataset.p).full} page: #/project/${el.dataset.p}`, at: hhmm() }); c.last = "Here's the project page"; c.at = hhmm(); save(); closeModal(); UI.chat = c.id; chat(); toast("Sent to the P&G strategy team"); break; }
      case "feed-toggle": UI.feedOpen = !UI.feedOpen; refresh(); break;

      /* inbox */
      case "mailbox": UI.mailBox = el.dataset.k; UI.mail = null; refresh(); break;
      case "mail": { const m = S.inbox.find((x) => x.id === id); m.unread = false; UI.mail = UI.mail === id ? null : id; save(); refresh(); break; }
      case "star": { stop(); const m = S.inbox.find((x) => x.id === id); m.star = !m.star; save(); refresh(); return; }
      case "mail-read": { stop(); const m = S.inbox.find((x) => x.id === id); m.unread = !m.unread; save(); refresh(); return; }
      case "mail-del": { stop(); const k = S.inbox.findIndex((x) => x.id === id), m = S.inbox[k]; S.inbox.splice(k, 1); if (UI.mail === id) UI.mail = null; save(); refresh(); toast("Message deleted", () => { S.inbox.splice(k, 0, m); save(); refresh(); }); return; }
      case "compose": document.querySelectorAll(".menu").forEach((n) => n.remove()); modal(`<h2>New message</h2><form data-form="compose"><div class="fld"><label for="f-to">To</label><select id="f-to" name="to">${Object.entries(PEOPLE).filter(([k]) => k !== ME).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join("")}</select></div><div class="fld"><label for="f-s">Subject</label><input id="f-s" name="subject" required></div><div class="fld"><label for="f-b">Message</label><textarea id="f-b" name="body" required></textarea></div><div class="m-acts"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-pri" type="submit">${I.send}Send</button></div></form>`); break;

      /* chat */
      case "chat": UI.chat = UI.chat ? null : "list"; chat(); break;
      case "chat-close": UI.chat = null; chat(); break;
      case "chat-back": UI.chat = "list"; chat(); break;
      case "open-chat": { const c = S.chats.find((x) => x.id === id); c.unread = 0; save(); UI.chat = id; chat(); break; }
      case "new-chat": modal(`<h2>New chat</h2><div class="pick">${Object.keys(PEOPLE).filter((k) => k !== ME).map((k) => `<button data-act="start-chat" data-id="${k}">${av(k)}<span>${esc(person(k).name)}<small>${esc(person(k).role)}</small></span></button>`).join("")}</div>`); break;
      case "start-chat": { let c = S.chats.find((x) => x.with === id); if (!c) { c = { id: uid("c"), with: id, name: person(id).name, last: "", at: hhmm(), unread: 0, msgs: [] }; S.chats.unshift(c); save(); } closeModal(); UI.chat = c.id; chat(); break; }

      /* schedule & notes */
      case "drawer": UI.drawer = UI.drawer === el.dataset.k ? null : el.dataset.k; drawer(); break;
      case "week": UI.calWeek += Number(el.dataset.d); refreshSchedule(); break;
      case "day": UI.calDay = el.dataset.d; refreshSchedule(); break;
      case "new-meet": document.querySelectorAll(".menu").forEach((n) => n.remove()); modal(`<h2>Schedule a meeting</h2><form data-form="meet"><div class="fld"><label for="f-mt">Title</label><input id="f-mt" name="title" required placeholder="e.g. P&G review"></div><div class="row2"><div class="fld"><label for="f-md">Day</label><input id="f-md" type="date" name="day" value="${UI.calDay}"></div><div class="fld"><label for="f-mh">Time</label><input id="f-mh" type="time" name="time" value="14:00"></div></div><div class="fld"><label for="f-mw">Where</label><input id="f-mw" name="where" placeholder="Room / Zoom"></div><div class="m-acts"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-pri" type="submit">Schedule</button></div></form>`); break;
      case "del-meet": { const k = S.meetings.findIndex((m) => m.id === id), m = S.meetings[k]; S.meetings.splice(k, 1); save(); refreshSchedule(); toast("Meeting removed", () => { S.meetings.splice(k, 0, m); save(); refreshSchedule(); }); break; }
      case "del-note": S.notes = S.notes.filter((n) => n.id !== id); save(); drawer(); break;
    }
  });
  function refreshSchedule() { const c = $("#sched-card"); if (c) c.innerHTML = schedule(); const d = $("#sched-drawer"); if (d) d.innerHTML = schedule(); }

  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]"); if (!f) return; e.preventDefault();
    const v = Object.fromEntries(new FormData(f)); const kind = f.dataset.form;
    if (kind === "task") {
      const t = f.dataset.id ? S.tasks.find((x) => x.id === f.dataset.id) : null;
      if (v.due < v.start) { toast("The due date is before the start date"); return; }
      const data = { title: v.title.trim(), project: v.project, who: v.who, start: v.start, due: v.due, priority: v.priority, status: v.status === "done" ? "progress" : v.status, done: v.status === "done", comment: v.comment.trim() };
      if (t) Object.assign(t, data); else S.tasks.unshift({ id: uid("t"), fresh: v.who === ME, ...data });
      save(); closeModal(); refresh(); toast(t ? "Task saved" : `Task created for ${person(v.who).name}`);
    }
    if (kind === "post") { const text = v.text.trim(); if (!text) return; S.feed.unshift({ id: uid("p"), who: ME, text, at: hhmm(), project: f.dataset.p }); save(); refresh(); toast("Posted to the project feed"); }
    if (kind === "invite") { closeModal(); toast(`Invite sent to ${v.email}`); }
    if (kind === "project") { closeModal(); toast(`"${v.n}" would be created here (demo)`); }
    if (kind === "compose") { S.inbox.unshift({ id: uid("m"), from: ME, to: v.to, subject: v.subject, body: v.body, at: hhmm(), unread: false, star: false, box: "sent" }); save(); closeModal(); if (location.hash.startsWith("#/inbox")) { UI.mailBox = "sent"; refresh(); } toast(`Sent to ${person(v.to).name}`); }
    if (kind === "reply") { const m = S.inbox.find((x) => x.id === f.dataset.id); if (!v.text.trim()) return; S.inbox.unshift({ id: uid("m"), from: ME, to: m.from, subject: "Re: " + m.subject, body: v.text.trim(), at: hhmm(), unread: false, star: false, box: "sent" }); save(); UI.mail = null; refresh(); toast(`Reply sent to ${person(m.from).name}`); }
    if (kind === "meet") { S.meetings.push({ id: uid("e"), day: v.day, time: v.time, title: v.title.trim(), where: v.where.trim() || "TBD" }); UI.calDay = v.day; save(); closeModal(); refreshSchedule(); toast("Meeting scheduled"); }
    if (kind === "note") { if (!v.text.trim() && !v.title.trim()) return; S.notes.unshift({ id: uid("n"), title: v.title.trim() || "Note", text: v.text.trim() }); save(); drawer(); }
    if (kind === "chat") {
      const c = S.chats.find((x) => x.id === UI.chat); const text = v.text.trim(); if (!text) return;
      c.msgs.push({ who: ME, text, at: hhmm() }); c.last = text; c.at = hhmm(); save(); chat();
      const who = c.with === "pg-team" ? "sarah" : c.with;
      const ty = $("#typing"); if (ty) ty.textContent = `${person(who).name.split(" ")[0]} is typing…`;
      setTimeout(() => { const r = REPLIES[Math.floor(Math.random() * REPLIES.length)]; c.msgs.push({ who, text: r, at: hhmm() }); c.last = r; save(); if (UI.chat === c.id) chat(); else c.unread++; }, 1400);
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.dataset.act === "chat-search") { const q = e.target.value.toLowerCase(); document.querySelectorAll(".chat-row[data-id]").forEach((r) => { r.hidden = !r.textContent.toLowerCase().includes(q); }); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (ov.innerHTML) closeModal(); else if (document.querySelector(".menu")) document.querySelectorAll(".menu").forEach((n) => n.remove()); else if (UI.drawer) { UI.drawer = null; drawer(); } } });

  window.addEventListener("hashchange", () => { UI.mail = null; UI.folder = ""; route(); });
  if (!location.hash) history.replaceState(null, "", "#/dashboard");
  route();
})();
