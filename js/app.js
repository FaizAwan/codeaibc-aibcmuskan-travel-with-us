/* app.js — router, CRUD engine, dashboard, auth, export/import. */
(function () {
  const $ = s => document.querySelector(s);
  const M = window.MODULES, D = window.Data, P = window.Pages;

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => "PKR " + Number(n || 0).toLocaleString("en-PK");
  function toast(msg, type) {
    const t = document.createElement("div");
    t.className = "toast " + (type || "");
    t.textContent = msg;
    $("#toastRegion").appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }
  function openModal(html) { $("#modal").innerHTML = html; $("#modalBackdrop").hidden = false; const b = $("#modal .btn"); if (b) b.focus(); }
  function closeModal() { $("#modalBackdrop").hidden = true; }
  $("#modalBackdrop").addEventListener("click", e => { if (e.target.id === "modalBackdrop") closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  function refLabel(module, rec) {
    const cfg = M[module];
    if (!rec) return "—";
    return rec[cfg.nameField] !== undefined ? rec[cfg.nameField] : ("#" + rec.id);
  }
  /* Booking balance rule: balance = price - active receipts + active refunds. */
  function bookingBalance(id) {
    const b = D.get("bookings", id);
    if (!b) return { price: 0, paid: 0, refunded: 0, balance: 0 };
    const paid = D.list("receipts").filter(r => r.bookingId === b.id && r.status === "Active").reduce((s, r) => s + Number(r.amount), 0);
    const refunded = D.list("refunds").filter(r => r.bookingId === b.id && r.status === "Active").reduce((s, r) => s + Number(r.amount), 0);
    return { price: Number(b.price), paid, refunded, balance: Number(b.price) - paid + refunded };
  }
  const statusBadge = s => {
    const cls = { Active: "badge-ok", Confirmed: "badge-ok", Approved: "badge-ok", Accepted: "badge-ok", Yes: "badge-ok", Cancelled: "badge-err", Rejected: "badge-err", Reversed: "badge-warn", Contacted: "badge-warn", Sent: "badge-warn", Applied: "badge-warn", Draft: "badge-soft" }[s] || "badge-soft";
    return '<span class="badge ' + cls + '">' + esc(s || "—") + "</span>";
  };

  /* ---------- session (demo) ---------- */
  const session = {
    get() { try { return JSON.parse(localStorage.getItem("rafiq_session")); } catch (e) { return null; } },
    set(v) { localStorage.setItem("rafiq_session", JSON.stringify(v)); },
    clear() { localStorage.removeItem("rafiq_session"); }
  };

  /* ---------- chrome ---------- */
  function renderChrome(route) {
    const isApp = route[0] === "dashboard" || route[0] === "m" || route[0] === "settings" || route[0] === "superadmin";
    const groups = {};
    Object.keys(M).forEach(k => { const g = M[k].group; (groups[g] = groups[g] || []).push(k); });
    let sb = '<div class="group"><a href="#/dashboard">Dashboard</a><a href="#/settings">Settings</a><a href="#/superadmin">Super admin</a></div>';
    ["Sales", "Travel", "Finance", "Admin", "Platform"].forEach(g => {
      sb += '<div class="group"><p class="group-title">' + g + '</p>' +
        groups[g].map(k => '<a href="#/m/' + k + '">' + esc(M[k].title) + "</a>").join("") + "</div>";
    });
    $("#sidebar").innerHTML = sb;
    $("#sidebar").classList.toggle("open", false);
    const pub = [["home", "Home"], ["about", "About"], ["features", "Features"], ["services", "Services"], ["contact", "Contact"], ["pricing", "Pricing"]];
    $("#topnav").innerHTML = pub.map(p => '<a href="#/' + p[0] + '"' + (route[0] === p[0] ? ' aria-current="page"' : "") + ">" + p[1] + "</a>").join("");
    const s = session.get();
    $("#sessionBox").innerHTML = isApp && s
      ? '<span style="font-size:.85rem;color:var(--ink-soft)">' + esc(s.name) + " (" + esc(s.role) + ')</span> <button class="btn btn-ghost btn-sm" id="logoutBtn">Logout</button>'
      : '<a class="btn btn-ghost btn-sm" href="#/login">Login</a>';
    const lo = $("#logoutBtn");
    if (lo) lo.onclick = () => { session.clear(); toast("Logged out of the demo"); location.hash = "#/home"; render(); };
    $("#menuToggle").setAttribute("aria-expanded", isApp && $("#sidebar").classList.contains("open") ? "true" : "false");
  }
  $("#menuToggle").addEventListener("click", () => {
    const sb = $("#sidebar");
    sb.classList.toggle("open");
    $("#menuToggle").setAttribute("aria-expanded", sb.classList.contains("open") ? "true" : "false");
  });

  /* ---------- router ---------- */
  function render() {
    const route = (location.hash || "#/home").slice(2).split("/").filter(Boolean);
    renderChrome(route);
    const view = $("#view");
    const pub = { home: P.home, about: P.about, features: P.features, services: P.services, contact: P.contact, pricing: P.pricing, login: P.login, signup: P.signup, upgrade: P.upgrade };
    if (pub[route[0]]) { view.innerHTML = pub[route[0]](); bindPublic(route[0]); }
    else if (route[0] === "dashboard") view.innerHTML = appPage() , renderDashboard();
    else if (route[0] === "settings") view.innerHTML = appPage(), renderSettings();
    else if (route[0] === "superadmin") view.innerHTML = appPage(), renderSuperAdmin();
    else if (route[0] === "m" && M[route[1]]) {
      view.innerHTML = appPage();
      if (route[3] === "edit") renderForm(route[1], route[2]);
      else if (route[2] === "new") renderForm(route[1], null);
      else if (route[2]) renderDetail(route[1], route[2]);
      else renderList(route[1]);
    } else { view.innerHTML = '<div class="container"><h1>Page not found</h1><p><a href="#/home">Go home</a></p></div>'; }
    view.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function appPage() {
    const s = session.get();
    if (!s) return '<div class="container"><h1>Login required</h1><p>This is a demo login (no password). <a href="#/login">Enter the demo</a> to see the system.</p></div>';
    return '<div class="banner"><strong>Do you want to make this DYNAMIC?</strong>' +
      '<span style="flex:1;min-width:200px">Data in this demo lives only in this browser.</span>' +
      '<a class="btn btn-accent btn-sm" href="#/upgrade">See the upgrade path</a></div><div id="page"></div>';
  }
  const page = () => $("#page");

  function bindPublic(name) {
    if (name === "contact") {
      $("#contactForm").addEventListener("submit", e => {
        e.preventDefault();
        const name = $("#c_name").value.trim(), email = $("#c_email").value.trim(), msg = $("#c_msg").value.trim();
        let ok = true;
        ok = fieldErr("c_name", !name, "Please enter your name.") && ok;
        ok = fieldErr("c_email", !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), "Please enter a valid email.") && ok;
        ok = fieldErr("c_msg", !msg, "Please write a message.") && ok;
        if (!ok) return;
        D.create("contactMessages", { name, email, message: msg, date: new Date().toISOString().slice(0, 10) });
        e.target.reset(); toast("Message sent to the demo inbox", "ok");
      });
    }
    if (name === "login") {
      $("#loginForm").addEventListener("submit", e => {
        e.preventDefault();
        const name = $("#l_name").value.trim();
        if (fieldErr("l_name", !name, "Please enter a display name.")) return;
        session.set({ name, role: $("#l_role").value });
        toast("Welcome, " + name, "ok"); location.hash = "#/dashboard";
      });
    }
    if (name === "signup") {
      $("#signupForm").addEventListener("submit", e => {
        e.preventDefault();
        const agency = $("#s_agency").value.trim(), name = $("#s_name").value.trim(), email = $("#s_email").value.trim();
        let ok = true;
        ok = fieldErr("s_agency", !agency, "Agency name is required.") && ok;
        ok = fieldErr("s_name", !name, "Your name is required.") && ok;
        ok = fieldErr("s_email", !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), "A valid email is required.") && ok;
        if (!ok) return;
        D.create("tenants", { name: agency, plan: "Standard", status: "Active" });
        session.set({ name, role: $("#s_role").value });
        toast("Demo session created for " + agency, "ok"); location.hash = "#/dashboard";
      });
    }
  }
  function fieldErr(id, bad, msg) {
    const e = $("#e_" + id); if (e) e.textContent = bad ? msg : "";
    const f = $("#" + id); if (f) f.closest(".field").classList.toggle("invalid", bad);
    return bad;
  }

  /* ---------- dashboard ---------- */
  function renderDashboard() {
    const active = r => r.status === "Active";
    const income = D.list("receipts").filter(active).reduce((s, r) => s + Number(r.amount), 0);
    const refunds = D.list("refunds").filter(active).reduce((s, r) => s + Number(r.amount), 0);
    const expenses = D.list("expenses").filter(active).reduce((s, r) => s + Number(r.amount), 0);
    const supPay = D.list("supplierPayments").filter(active).reduce((s, r) => s + Number(r.amount), 0);
    const bookings = D.list("bookings");
    const outstanding = bookings.filter(b => b.status === "Confirmed").reduce((s, b) => s + bookingBalance(b.id).balance, 0);
    const newInq = D.list("inquiries").filter(i => i.status === "New").length;
    const pendingVisas = D.list("visas").filter(v => v.status === "Applied").length;
    page().innerHTML = '<h1>Dashboard</h1><p style="color:var(--ink-soft)">All figures below are calculated live from the demo data in this browser.</p>' +
      '<div class="kpi-grid">' +
      kpi("Bookings", bookings.length) + kpi("Outstanding balance", fmt(outstanding)) +
      kpi("Receipts (in)", fmt(income)) + kpi("Refunds (out)", fmt(refunds)) +
      kpi("Expenses", fmt(expenses)) + kpi("Supplier payments", fmt(supPay)) +
      kpi("New inquiries", newInq) + kpi("Visas pending", pendingVisas) + "</div>" +
      '<div class="card"><h2>Recent audit log</h2><div class="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Module</th><th>Detail</th></tr></thead><tbody>' +
      D.list("audit").slice(0, 6).map(a => "<tr><td>" + esc(a.time) + "</td><td>" + esc(a.action) + "</td><td>" + esc(a.module) + "</td><td>" + esc(a.detail) + "</td></tr>").join("") +
      "</tbody></table></div></div>";
  }
  const kpi = (l, v) => '<div class="kpi"><div class="kpi-label">' + esc(l) + '</div><div class="kpi-value">' + v + "</div></div>";

  /* ---------- list (Read) ---------- */
  const listState = {};
  function renderList(key) {
    const cfg = M[key];
    const st = listState[key] = listState[key] || { q: "", sort: cfg.fields[0].n, dir: 1, page: 1, status: "" };
    let rows = D.list(key).slice();
    if (st.q) {
      const q = st.q.toLowerCase();
      rows = rows.filter(r => cfg.fields.some(f => String(r[f.n]).toLowerCase().includes(q)));
    }
    if (st.status) rows = rows.filter(r => String(r.status || "") === st.status);
    const sf = cfg.fields.find(f => f.n === st.sort);
    rows.sort((a, b) => {
      let x = a[st.sort], y = b[st.sort];
      if (sf && sf.t === "ref") { x = refLabel(sf.ref, D.get(sf.ref, x)); y = refLabel(sf.ref, D.get(sf.ref, y)); }
      return (isNaN(x) || x === "" ? String(x).localeCompare(String(y)) : x - y) * st.dir;
    });
    const per = 8, pages = Math.max(1, Math.ceil(rows.length / per));
    st.page = Math.min(st.page, pages);
    const slice = rows.slice((st.page - 1) * per, st.page * per);
    const statusOpts = [...new Set(D.list(key).map(r => r.status).filter(Boolean))];
    const hasStatus = statusOpts.length > 0;

    page().innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:16px">' +
      "<h1 style=\"margin:0\">" + esc(cfg.title) + "</h1><div>" +
      (cfg.readonly ? "" : '<a class="btn btn-primary btn-sm" href="#/m/' + key + '/new">+ New</a>') +
      '<button class="btn btn-ghost btn-sm" id="printBtn">Print report</button></div></div>' +
      '<div class="toolbar"><div class="field grow"><label for="q">Search</label><input id="q" value="' + esc(st.q) + '" placeholder="Search ' + esc(cfg.title.toLowerCase()) + '…"></div>' +
      (hasStatus ? '<div class="field"><label for="fStatus">Filter by status</label><select id="fStatus"><option value="">All</option>' + statusOpts.map(s => '<option' + (st.status === s ? " selected" : "") + ">" + esc(s) + "</option>").join("") + "</select></div>" : "") +
      "</div>" +
      (rows.length === 0
        ? '<div class="card empty"><h3>' + (st.q || st.status ? "No matching records" : "Nothing here yet") + "</h3><p>" + (st.q || st.status ? "Try clearing the search or filter." : "Use the + New button to add the first " + esc(cfg.title.toLowerCase().replace(/s$/, "")) + ".") + "</p></div>"
        : '<div class="table-wrap"><table><thead><tr>' +
          cfg.fields.map(f => '<th><button data-sort="' + f.n + '">' + esc(f.l) + (st.sort === f.n ? (st.dir === 1 ? " ▲" : " ▼") : "") + "</button></th>").join("") +
          "<th>Actions</th></tr></thead><tbody>" +
          slice.map(r => "<tr>" + cfg.fields.map(f => "<td>" + cell(key, f, r) + "</td>").join("") +
            '<td><div class="row-actions"><a class="btn btn-ghost btn-sm" href="#/m/' + key + "/" + r.id + '">View</a>' +
            (cfg.readonly ? "" : '<a class="btn btn-ghost btn-sm" href="#/m/' + key + "/" + r.id + '/edit">Edit</a>' + actionBtn(key, r)) +
            "</div></td></tr>").join("") +
          "</tbody></table></div>" +
      '<div class="pagination"><button class="btn btn-ghost btn-sm" id="prev" ' + (st.page === 1 ? "disabled" : : "") + ">Prev</button>" +
      '<span style="align-self:center">Page ' + st.page + " of " + pages + "</span>" +
      '<button class="btn btn-ghost btn-sm" id="next" ' + (st.page === pages ? "disabled" : "") + ">Next</button></div>";

    $("#q").addEventListener("input", e => { st.q = e.target.value; st.page = 1; renderList(key); const q = $("#q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); });
    const fs = $("#fStatus"); if (fs) fs.addEventListener("change", e => { st.status = e.target.value; st.page = 1; renderList(key); });
    page().querySelectorAll("[data-sort]").forEach(b => b.addEventListener("click", () => {
      if (st.sort === b.dataset.sort) st.dir *= -1; else { st.sort = b.dataset.sort; st.dir = 1; }
      renderList(key);
    }));
    const pv = $("#prev"), nx = $("#next");
    if (pv) pv.onclick = () => { st.page--; renderList(key); };
    if (nx) nx.onclick = () => { st.page++; renderList(key); };
    $("#printBtn").onclick = () => window.print();
    page().querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => confirmAction(key, b.dataset.del, b.dataset.act)));
  }
  const kpiUnused = 0;
  function cell(key, f, r) {
    let v = r[f.n];
    if (f.t === "ref") return esc(refLabel(f.ref, D.get(f.ref, v)));
    if (f.t === "money") return fmt(v);
    if (f.n === "status") return statusBadge(v);
    if (f.n === "read") return statusBadge(v === "Yes" ? "Yes" : "No");
    return esc(v || "—");
  }
  function actionBtn(key, r) {
    const cfg = M[key];
    if (cfg.finance) {
      if (r.status === "Active") return '<button class="btn btn-ghost btn-sm" data-del="' + r.id + '" data-act="Cancel">Cancel</button>';
      if (r.status === "Cancelled") return '<button class="btn btn-ghost btn-sm" data-del="' + r.id + '" data-act="Reverse">Reverse</button>';
      return "";
    }
    return '<button class="btn btn-danger btn-sm" data-del="' + r.id + '" data-act="Delete">Delete</button>';
  }

  /* ---------- delete / cancel / reverse with confirm ---------- */
  function confirmAction(key, id, act) {
    const cfg = M[key], r = D.get(key, id);
    const needsReason = act === "Cancel" || act === "Reverse";
    openModal("<h2>" + act + " this record?</h2><p>" + (act === "Delete"
      ? "This permanently removes the " + esc(cfg.title.toLowerCase().replace(/s$/, "")) + " from the demo data. This cannot be undone."
      : "Finance records are never erased. " + act + " keeps the record with a " + act.toLowerCase() + " status and a reason.") + "</p>" +
      (needsReason ? '<div class="field"><label for="reason">Reason *</label><textarea id="reason"></textarea><div class="field-error" id="e_reason"></div></div>' : "") +
      '<div class="modal-actions"><button class="btn btn-ghost" id="mCancel">Go back</button>' +
      '<button class="btn ' + (act === "Delete" ? "btn-danger" : "btn-primary") + '" id="mOk">' + act + "</button></div>");
    $("#mCancel").onclick = closeModal;
    $("#mOk").onclick = () => {
      if (needsReason) {
        const reason = $("#reason").value.trim();
        if (!reason) { $("#e_reason").textContent = "A reason is required."; return; }
        D.setStatus(key, id, act === "Cancel" ? "Cancelled" : "Reversed", reason);
        toast(act + "ed with reason recorded", "ok");
      } else {
        D.remove(key, id);
        toast("Record deleted", "ok");
      }
      closeModal(); renderList(key);
    };
  }

  /* ---------- form (Create / Update) ---------- */
  function renderForm(key, id) {
    const cfg = M[key];
    const rec = id ? D.get(key, id) : {};
    if (id && !rec) { page().innerHTML = "<p>Record not found.</p>"; return; }
    page().innerHTML = "<h1>" + (id ? "Edit " : "New ") + esc(cfg.title.replace(/s$/, "")) + "</h1>" +
      '<form id="theForm" class="card" style="max-width:640px" novalidate>' +
      cfg.fields.map(f => formField(f, rec)).join("") +
      '<div class="modal-actions" style="justify-content:flex-start"><button class="btn btn-primary" type="submit">' + (id ? "Save changes" : "Create") + "</button>" +
      '<a class="btn btn-ghost" href="#/m/' + key + '">Cancel</a></div></form>';
    $("#theForm").addEventListener("submit", e => {
      e.preventDefault();
      const out = {}; let ok = true;
      cfg.fields.forEach(f => {
        const el = $("#f_" + f.n);
        let v = el.value.trim();
        let bad = false, msg = "";
        if (f.req && !v) { bad = true; msg = "This field is required."; }
        else if (f.t === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { bad = true; msg = "Enter a valid email."; }
        else if ((f.t === "number" || f.t === "money") && v && (isNaN(v) || Number(v) < 0)) { bad = true; msg = "Enter a non-negative number."; }
        else if (f.t === "number" && v && f.min !== undefined && Number(v) < f.min) { bad = true; msg = "Minimum is " + f.min + "."; }
        else if (f.t === "number" && v && f.max !== undefined && Number(v) > f.max) { bad = true; msg = "Maximum is " + f.max + "."; }
        if (f.t === "number" || f.t === "money") v = v === "" ? "" : Number(v);
        if (f.n === "read") v = v === "Yes";
        out[f.n] = v;
        const errEl = $("#e_f_" + f.n);
        if (errEl) errEl.textContent = bad ? msg : "";
        el.closest(".field").classList.toggle("invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { toast("Please fix the highlighted fields", "err"); return; }
      if (id) { D.update(key, id, out); toast("Record updated", "ok"); }
      else { const nr = D.create(key, out); toast("Record created", "ok"); location.hash = "#/m/" + key + "/" + nr.id; return; }
      location.hash = "#/m/" + key;
    });
  }
  function formField(f, rec) {
    const v = rec[f.n];
    let input;
    if (f.t === "textarea") input = '<textarea id="f_' + f.n + '">' + esc(v || "") + "</textarea>";
    else if (f.t === "select") input = '<select id="f_' + f.n + '">' + f.opts.map(o => '<option' + (String(v) === o || (f.n === "read" && ((v === true) === (o === "Yes"))) ? " selected" : "") + ">" + o + "</option>").join("") + "</select>";
    else if (f.t === "ref") {
      const opts = D.list(f.ref);
      input = '<select id="f_' + f.n + '"><option value="">— choose —</option>' + opts.map(o => '<option value="' + o.id + '"' + (Number(v) === o.id ? " selected" : "") + ">" + esc(refLabel(f.ref, o)) + "</option>").join("") + "</select>";
    } else {
      const type = f.t === "money" ? "number" : (f.t === "number" ? "number" : (f.t === "date" ? "date" : (f.t === "email" ? "email" : "text")));
      input = '<input id="f_' + f.n + '" type="' + type + '" value="' + esc(v == null ? "" : v) + '"' + (f.t === "money" || f.t === "number" ? ' step="any"' : "") + ">";
    }
    return '<div class="field"><label for="f_' + f.n + '">' + esc(f.l) + (f.req ? " *" : "") + "</label>" + input + '<div class="field-error" id="e_f_' + f.n + '"></div></div>';
  }

  /* ---------- detail (Read one) ---------- */
  function renderDetail(key, id) {
    const cfg = M[key], r = D.get(key, id);
    if (!r) { page().innerHTML = "<p>Record not found. <a href='#/m/" + key + "'>Back to list</a></p>"; return; }
    let extra = "";
    if (key === "bookings") {
      const b = bookingBalance(r.id);
      extra = '<div class="card" style="margin-top:16px"><h2>Balance</h2><div class="kpi-grid">' +
        kpi("Price", fmt(b.price)) + kpi("Paid (receipts)", fmt(b.paid)) +
        kpi("Refunded", fmt(b.refunded)) + kpi("Balance", fmt(b.balance)) + "</div>" +
        '<p style="color:var(--ink-soft)">Balance = price − active receipts + active refunds. Cancelled receipts and refunds are not counted.</p></div>';
    }
    page().innerHTML = '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px">' +
      "<h1 style=\"margin:0\">" + esc(cfg.title.replace(/s$/, "")) + " detail</h1>" +
      (cfg.readonly ? "" : '<a class="btn btn-ghost btn-sm" href="#/m/' + key + "/" + r.id + '/edit">Edit</a>' + actionBtn(key, r)) +
      '<a class="btn btn-ghost btn-sm" href="#/m/' + key + '">Back to list</a></div>' +
      '<div class="card"><dl class="detail-list">' +
      cfg.fields.map(f => "<div><dt>" + esc(f.l) + "</dt><dd>" + cell(key, f, r) + "</dd></div>").join("") +
      "<div><dt>Created</dt><dd>" + esc(r.createdAt || "—") + "</dd></div></dl></div>" + extra;
    page().querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => confirmAction(key, b.dataset.del, b.dataset.act)));
  }

  /* ---------- settings ---------- */
  function renderSettings() {
    const s = D.load().settings;
    page().innerHTML = "<h1>Settings</h1>" +
      '<form id="setForm" class="card" style="max-width:560px" novalidate>' +
      window.SETTING_FIELDS.map(f => {
        const type = f.t === "number" ? "number" : "text";
        return '<div class="field"><label for="s_' + f.n + '">' + esc(f.l) + '</label><input id="s_' + f.n + '" type="' + type + '" value="' + esc(s[f.n]) + '"><div class="field-error" id="e_s_' + f.n + '"></div></div>';
      }).join("") +
      '<button class="btn btn-primary" type="submit">Save settings</button></form>' +
      '<div class="card" style="margin-top:24px"><h2>Data tools</h2>' +
      '<p style="color:var(--ink-soft)">Export downloads every module as JSON. Import replaces the browser data with a backup file.</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" id="expBtn">Export JSON</button>' +
      '<label class="btn btn-ghost" style="cursor:pointer">Import JSON<input type="file" id="impFile" accept="application/json" hidden></label>' +
      '<button class="btn btn-danger" id="resetBtn">Reset demo data</button></div></div>';
    $("#setForm").addEventListener("submit", e => {
      e.preventDefault();
      const db = D.load(), out = {}; let ok = true;
      window.SETTING_FIELDS.forEach(f => {
        const v = $("#s_" + f.n).value.trim();
        if (f.t === "number" && (isNaN(v) || v === "")) { $("#e_s_" + f.n).textContent = "Enter a number."; ok = false; }
        else { $("#e_s_" + f.n).textContent = ""; out[f.n] = f.t === "number" ? Number(v) : v; }
      });
      if (!ok) return;
      db.settings = out; D.save(db); toast("Settings saved", "ok");
    });
    $("#expBtn").onclick = () => {
      const blob = new Blob([D.export()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "rafiq-travels-backup.json"; a.click();
      URL.revokeObjectURL(a.href); toast("Backup downloaded", "ok");
    };
    $("#impFile").addEventListener("change", e => {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { D.import(reader.result); toast("Data imported", "ok"); renderSettings(); }
        catch (err) { toast("Import failed: " + err.message, "err"); }
      };
      reader.readAsText(file);
    });
    $("#resetBtn").onclick = () => openModal("<h2>Reset demo data?</h2><p>This replaces everything in this browser with the original sample data.</p>" +
      '<div class="modal-actions"><button class="btn btn-ghost" id="mCancel">Go back</button><button class="btn btn-danger" id="mOk">Reset</button></div>') ||
      (() => { $("#mCancel").onclick = closeModal; $("#mOk").onclick = () => { D.reset(); closeModal(); toast("Demo data reset", "ok"); renderSettings(); }; })();
    $("#mCancel").onclick = closeModal;
    $("#mOk").onclick = () => { D.reset(); closeModal(); toast("Demo data reset", "ok"); renderSettings(); };
  }

  /* ---------- super admin (demo) ---------- */
  function renderSuperAdmin() {
    const tenants = D.list("tenants"), subs = D.list("subscriptions"), pays = D.list("subscriptionPayments").filter(r => r.status === "Active");
    const mrr = subs.filter(s => s.status === "Active").reduce((sum, s) => {
      const p = D.get("plans", s.planId); return sum + (p ? Number(p.price) : 0);
    }, 0);
    page().innerHTML = "<h1>Super admin panel</h1><p style=\"color:var(--ink-soft)\">A demo platform view over tenants and subscriptions. All numbers come from the browser data.</p>" +
      '<div class="kpi-grid">' + kpi("Tenants", tenants.length) + kpi("Active subscriptions", subs.filter(s => s.status === "Active").length) + kpi("Monthly recurring (demo)", fmt(mrr)) + kpi("Payments recorded", pays.length) + "</div>" +
      '<div class="card"><h2>Tenants</h2><div class="table-wrap"><table><thead><tr><th>Agency</th><th>Plan</th><th>Status</th></tr></thead><tbody>' +
      tenants.map(t => "<tr><td>" + esc(t.name) + "</td><td>" + esc(t.plan) + "</td><td>" + statusBadge(t.status) + "</td></tr>").join("") +
      "</tbody></table></div><p style=\"margin-top:12px\"><a href=\"#/m/tenants\">Manage tenants</a> · <a href=\"#/m/subscriptions\">Manage subscriptions</a></p></div>";
  }

  window.addEventListener("hashchange", render);
  render();
})();