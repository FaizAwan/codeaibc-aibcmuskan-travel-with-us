# Rafiq Travels — Travel Agency System (static demo)

Pure HTML, CSS and JavaScript. Open `index.html` by double-clicking it — no server, no build step.

## What is inside
- 28 modules (Customers … Subscription payments), each with list (search, filter, sort, pagination), detail view, create/edit forms with validation, and delete.
- Finance modules (supplier payments, invoices, receipts, refunds, expenses, subscriptions, subscription payments) are never erased: they use Cancel / Reverse with a required reason.
- Audit log is read-only and written automatically on every change.
- Booking balance = price − active receipts + active refunds (shown on booking list context and detail).
- Dashboard KPIs computed from the data; printable reports (Print button on every list); JSON export/import; demo reset.
- Public pages: Home, About, Features, Services, Contact. SaaS demo pages: Pricing (PKR 6,000/month), Sign up, Login with role switcher, Tenant dashboard, Super admin panel.
- "Do you want to make this DYNAMIC?" banner and header button explain the upgrade path to Python + PostgreSQL.

## Notes
- All data lives in localStorage of the browser only. The demo login collects no passwords; no card details are ever requested.
- Storage is isolated in `js/data.js` (`list`, `get`, `create`, `update`, `remove`, `setStatus`, `export`, `import`), so replacing it with an API later requires changing only that file.
- Sample data is clearly demo data; reset it any time from Settings.