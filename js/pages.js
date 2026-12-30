/* pages.js — public pages and SaaS demo pages (HTML strings). */
window.Pages = {
  home() {
    return '<div class="container">' +
      '<section class="hero"><h1>Tours, tickets, visas and Umrah — planned with care.</h1>' +
      '<p>Rafiq Travels manages customers, packages, bookings, visas and accounts in one place, for one branch or many.</p>' +
      '<a class="btn btn-accent" href="#/pricing">See pricing</a><a class="btn btn-ghost" style="color:#fff;border-color:#5d7d84" href="#/services">Our services</a></section>' +
      '<section class="section"><h2>What we do</h2><div class="grid-3">' +
      Pages.tile("Tour packages", "Guided group and family tours with day-by-day itineraries.") +
      Pages.tile("Umrah & Hajj", "Organised groups with hotels, transport and guidance near the Haramain.") +
      Pages.tile("Visas & tickets", "Application handling and air ticketing for popular destinations.") +
      '</div></section>' +
      '<section class="section"><h2>Who it is for</h2><div class="grid-3">' +
      Pages.tile("Owner", "See bookings, income and expenses across every branch.") +
      Pages.tile("Travel agent", "Handle inquiries, quotations, bookings and documents daily.") +
      Pages.tile("Accountant", "Invoices, receipts, refunds, supplier payments and expenses.") +
      '</div></section></div>';
  },
  about() {
    return '<div class="container"><h1>About Rafiq Travels</h1>' +
      '<p>Rafiq Travels is a travel agency system built around the daily work of a Pakistani travel agency: selling tours, issuing tickets, processing visa applications and organising Umrah and Hajj groups.</p>' +
      '<p>The system keeps every record in one place — customers and their passports, inquiries and quotations, bookings and their payments, suppliers and what you owe them — so the owner, agents and the accountant all work from the same numbers.</p>' +
      '<div class="note">This is a demonstration running entirely in your browser with sample data. No real customer data is collected here.</div></div>';
  },
  features() {
    return '<div class="container"><h1>Features</h1><div class="grid-3">' +
      Pages.tile("28 connected modules", "Customers, packages, bookings, visas, groups, suppliers, invoices, receipts and more.") +
      Pages.tile("Booking balances", "Every booking shows its balance automatically: price minus payments.") +
      Pages.tile("Roles for your team", "Owner, agent, accountant and customer roles in the demo login.") +
      Pages.tile("Audit log", "Every create, update and delete is written to a read-only log.") +
      Pages.tile("Reports & export", "Printable lists and full export/import of your data as JSON.") +
      Pages.tile("Multi-branch ready", "Branches, tenants and subscription records are part of the data model.") +
      '</div></div>';
  },
  services() {
    return '<div class="container"><h1>Services</h1><div class="grid-3">' +
      Pages.tile("Tour packages", "Domestic and international tours with complete itineraries and hotel stays.") +
      Pages.tile("Air ticketing", "Ticket issuance and rebooking with your preferred airlines.") +
      Pages.tile("Visa processing", "Application preparation, submission tracking and status updates.") +
      Pages.tile("Umrah groups", "Flights, Makkah and Madinah hotels, inter-city transport and group leaders.") +
      Pages.tile("Hajj groups", "Season-wise group management with seats, packages and documents.") +
      Pages.tile("Corporate travel", "Quotations and invoicing for company trips.") +
      '</div></div>';
  },
  contact() {
    return '<div class="container"><h1>Contact us</h1><p>Send a message and it will appear in the Contact messages module of the demo.</p>' +
      '<form id="contactForm" class="card" style="max-width:560px" novalidate>' +
      Pages.input("c_name", "Your name", "text", true) + Pages.input("c_email", "Email", "email", true) +
      '<div class="field"><label for="c_msg">Message</label><textarea id="c_msg" required></textarea><div class="field-error" id="e_c_msg"></div></div>' +
      '<button class="btn btn-primary" type="submit">Send message</button></form></div>';
  },
  pricing() {
    return '<div class="container"><h1>Pricing</h1><p>One simple plan for the whole agency.</p>' +
      '<div class="card" style="max-width:460px"><h3>Standard</h3><div class="price-tag">PKR 6,000 / month</div>' +
      '<p>All 28 modules, unlimited bookings, 3 branches, printable reports, data export, email support.</p>' +
      '<a class="btn btn-primary" href="#/signup">Sign up</a></div>' +
      '<div class="note">This pricing page is a demo. No payment is taken and no card details are ever requested.</div></div>';
  },
  login() {
    return '<div class="container" style="max-width:460px"><h1>Login</h1>' +
      '<form id="loginForm" class="card" novalidate>' +
      '<div class="field"><label for="l_role">Demo role</label><select id="l_role"><option>Owner</option><option>Agent</option><option>Accountant</option><option>Customer</option></select></div>' +
      Pages.input("l_name", "Display name", "text", true) +
      '<div class="note">Demo only: there is no password field and nothing real is authenticated. A name and role are stored in this browser to shape the demo.</div>' +
      '<button class="btn btn-primary" type="submit">Enter demo</button>' +
      '<p style="margin-top:12px">New here? <a href="#/signup">Sign up</a></p></form></div>';
  },
  signup() {
    return '<div class="container" style="max-width:460px"><h1>Sign up</h1>' +
      '<form id="signupForm" class="card" novalidate>' +
      Pages.input("s_agency", "Agency name", "text", true) + Pages.input("s_name", "Your name", "text", true) +
      Pages.input("s_email", "Email", "email", true) +
      '<div class="field"><label for="s_role">Role</label><select id="s_role"><option>Owner</option><option>Agent</option><option>Accountant</option></select></div>' +
      '<div class="note">Demo only: no password is collected and no real account is created.</div>' +
      '<button class="btn btn-primary" type="submit">Create demo session</button></form></div>';
  },
  upgrade() {
    return '<div class="container"><h1>Do you want to make this DYNAMIC?</h1>' +
      '<p>Right now every record you create lives only in <strong>this browser</strong>, in localStorage. It is perfect for learning and demos, but it is not shared with anyone else, and clearing browser data erases it.</p>' +
      '<h2>The next step: Python and PostgreSQL</h2>' +
      '<p>To get real logins, many users at the same time, and data saved on a live server, the same screens talk to a Python backend with a PostgreSQL database:</p>' +
      '<ol class="steps card">' +
      '<li><strong>Backend API.</strong> A Python (Flask or FastAPI) server exposes each module as endpoints: list, get, create, update, cancel/reverse.</li>' +
      '<li><strong>PostgreSQL database.</strong> Tables with primary and foreign keys replace localStorage; schema.sql creates them.</li>' +
      '<li><strong>Real authentication.</strong> Hashed passwords and sessions or tokens, with roles: owner, agent, accountant, customer.</li>' +
      '<li><strong>Server-side validation.</strong> The same form rules enforced again on the server, plus permissions per role.</li>' +
      '<li><strong>Swap the storage layer.</strong> Only js/data.js changes: its list/get/create/update functions call the API instead of localStorage. No screen needs rewriting.</li>' +
      '<li><strong>Publish.</strong> Deploy the server and database, then the whole team works on the same live data.</li>' +
      '</ol>' +
      '<p><a class="btn btn-primary" href="#/dashboard">Back to dashboard</a></p></div>';
  },
  tile(title, text) {
    return '<div class="tile"><h3>' + title + '</h3><p>' + text + '</p></div>';
  },
  input(id, label, type, required) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? " *" : "") + '</label>' +
      '<input id="' + id + '" type="' + (type || "text") + '"' + (required ? " required" : "") + '>' +
      '<div class="field-error" id="e_' + id + '"></div></div>';
  }
};