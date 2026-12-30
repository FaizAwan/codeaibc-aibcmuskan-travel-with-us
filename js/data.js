/* data.js — the ONLY file that touches localStorage.
   Later this can be swapped for an API without changing the screens. */
(function () {
  const KEY = "rafiq_travels_db_v1";

  function seed() {
    const now = "2025-06-10";
    return {
      seq: 100,
      settings: { agencyName: "Rafiq Travels", address: "Boulton Market, Karachi", phone: "+92 21 3456 7890", currency: "PKR", taxPercent: 5 },
      customers: [
        { id: 1, name: "Ayesha Khan", phone: "0300-1234567", email: "ayesha@example.com", city: "Karachi", notes: "Family trips", createdAt: now },
        { id: 2, name: "Bilal Ahmed", phone: "0321-9876543", email: "bilal@example.com", city: "Lahore", notes: "", createdAt: now },
        { id: 3, name: "Sana Malik", phone: "0333-5551212", email: "sana@example.com", city: "Islamabad", notes: "Visa only", createdAt: now }
      ],
      passports: [
        { id: 4, customerId: 1, number: "AB1234561", country: "Pakistan", expiry: "2029-03-14", createdAt: now },
        { id: 5, customerId: 2, number: "XY7654321", country: "Pakistan", expiry: "2027-11-02", createdAt: now }
      ],
      inquiries: [
        { id: 6, name: "Usman Tariq", phone: "0301-2223344", destination: "Turkey", message: "Family of 4, summer tour", status: "New", createdAt: now },
        { id: 7, name: "Hina Raza", phone: "0345-7778899", destination: "Umrah", message: "December group", status: "Contacted", createdAt: now }
      ],
      packages: [
        { id: 8, title: "Turkey Highlights", destination: "Istanbul", days: 7, price: 385000, type: "Tour", createdAt: now },
        { id: 9, title: "Umrah December Group", destination: "Makkah & Madinah", days: 14, price: 450000, type: "Umrah", createdAt: now },
        { id: 10, title: "Dubai Weekend", destination: "Dubai", days: 4, price: 165000, type: "Tour", createdAt: now }
      ],
      itineraries: [
        { id: 11, packageId: 8, day: 1, title: "Arrival in Istanbul", details: "Airport pickup, hotel check-in, evening Bosphorus walk." },
        { id: 12, packageId: 8, day: 2, title: "Old City tour", details: "Blue Mosque, Hagia Sophia, Grand Bazaar." }
      ],
      hotels: [
        { id: 13, name: "Elegance Hotel Istanbul", city: "Istanbul", stars: 4, contact: "+90 212 000 0000" },
        { id: 14, name: "Dar Al Eiman Makkah", city: "Makkah", stars: 4, contact: "+966 12 000 0000" }
      ],
      transport: [
        { id: 15, type: "Bus", route: "Makkah - Madinah", provider: "SAPTCO", cost: 12000 },
        { id: 16, type: "Van", route: "Istanbul Airport - Hotel", provider: "Istanbul Transfers", cost: 9000 }
      ],
      flights: [
        { id: 17, customerId: 1, airline: "PIA", route: "KHI - JED", depart: "2025-12-05", price: 95000 },
        { id: 18, customerId: 2, airline: "Emirates", route: "LHE - DXB", depart: "2025-08-20", price: 120000 }
      ],
      visas: [
        { id: 19, customerId: 3, country: "UAE", status: "Applied", fee: 25000 },
        { id: 20, customerId: 1, country: "Turkey", status: "Approved", fee: 30000 }
      ],
      groups: [
        { id: 21, name: "Umrah Group Dec-2025", type: "Umrah", departDate: "2025-12-05", seats: 40, packageId: 9 },
        { id: 22, name: "Hajj Group 2026", type: "Hajj", departDate: "2026-05-28", seats: 25, packageId: null }
      ],
      quotations: [
        { id: 23, customerId: 2, packageId: 8, amount: 385000, status: "Sent" },
        { id: 24, customerId: 1, packageId: 9, amount: 450000, status: "Accepted" }
      ],
      bookings: [
        { id: 25, customerId: 1, packageId: 9, price: 450000, status: "Confirmed", createdAt: now },
        { id: 26, customerId: 2, packageId: 8, price: 385000, status: "Confirmed", createdAt: now }
      ],
      suppliers: [
        { id: 27, name: "Al Safwah Hotels", service: "Hotels", phone: "+966 12 111 1111", city: "Makkah" },
        { id: 28, name: "Skylink Ticketing", service: "Air tickets", phone: "+92 21 222 3333", city: "Karachi" }
      ],
      supplierPayments: [
        { id: 29, supplierId: 27, amount: 150000, date: "2025-06-01", method: "Bank transfer", status: "Active" }
      ],
      invoices: [
        { id: 30, bookingId: 25, amount: 450000, date: "2025-06-02", status: "Active" }
      ],
      receipts: [
        { id: 31, bookingId: 25, amount: 200000, date: "2025-06-03", method: "Bank transfer", status: "Active" },
        { id: 32, bookingId: 26, amount: 100000, date: "2025-06-05", method: "Cash", status: "Active" }
      ],
      refunds: [
        { id: 33, bookingId: 26, amount: 15000, reason: "Hotel downgrade agreed with customer", date: "2025-06-08", status: "Active" }
      ],
      expenses: [
        { id: 34, category: "Office rent", amount: 85000, date: "2025-06-01", note: "June rent", status: "Active" }
      ],
      users: [
        { id: 35, name: "Owner Demo", email: "owner@rafiqtravels.test", role: "Owner", status: "Active" },
        { id: 36, name: "Agent Demo", email: "agent@rafiqtravels.test", role: "Agent", status: "Active" },
        { id: 37, name: "Accountant Demo", email: "accounts@rafiqtravels.test", role: "Accountant", status: "Active" }
      ],
      branches: [
        { id: 38, name: "Head Office", city: "Karachi", phone: "+92 21 3456 7890", manager: "Owner Demo" },
        { id: 39, name: "Lahore Branch", city: "Lahore", phone: "+92 42 111 2222", manager: "Agent Demo" }
      ],
      notifications: [
        { id: 40, title: "Passport expiring", message: "Bilal Ahmed's passport expires 2027-11-02.", date: "2025-06-10", read: false }
      ],
      audit: [
        { id: 41, action: "Seed", module: "System", detail: "Demo data loaded into this browser.", time: now + " 09:00" }
      ],
      contactMessages: [
        { id: 42, name: "Website visitor", email: "visitor@example.com", message: "Please share Umrah package details.", date: "2025-06-09" }
      ],
      tenants: [
        { id: 43, name: "Rafiq Travels (main)", plan: "Standard", status: "Active" }
      ],
      plans: [
        { id: 44, name: "Standard", price: 6000, features: "All 28 modules, 3 branches, email support" }
      ],
      subscriptions: [
        { id: 45, tenantId: 43, planId: 44, start: "2025-06-01", status: "Active" }
      ],
      subscriptionPayments: [
        { id: 46, subscriptionId: 45, amount: 6000, date: "2025-06-01", status: "Active" }
      ]
    };
  }

  const Data = {
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) { const db = JSON.parse(raw); if (db && db.customers) return db; }
      } catch (e) { /* corrupted storage: fall through to reseed */ }
      const db = seed();
      localStorage.setItem(KEY, JSON.stringify(db));
      return db;
    },
    save(db) { localStorage.setItem(KEY, JSON.stringify(db)); },
    list(module) { return this.load()[module] || []; },
    get(module, id) { return this.list(module).find(r => r.id === Number(id)) || null; },
    create(module, rec) {
      const db = this.load();
      db.seq = (db.seq || 100) + 1;
      rec.id = db.seq;
      rec.createdAt = new Date().toISOString().slice(0, 10);
      if (!db[module]) db[module] = [];
      db[module].push(rec);
      this.auditIn(db, "Create", module, "Record #" + rec.id);
      this.save(db);
      return rec;
    },
    update(module, id, patch) {
      const db = this.load();
      const rec = (db[module] || []).find(r => r.id === Number(id));
      if (!rec) return null;
      Object.assign(rec, patch);
      this.auditIn(db, "Update", module, "Record #" + id);
      this.save(db);
      return rec;
    },
    remove(module, id) {
      const db = this.load();
      db[module] = (db[module] || []).filter(r => r.id !== Number(id));
      this.auditIn(db, "Delete", module, "Record #" + id);
      this.save(db);
    },
    /* Finance-style soft actions: the record is never erased. */
    setStatus(module, id, status, reason) {
      const patch = { status: status };
      if (reason) patch.reason = reason;
      return this.update(module, id, patch);
    },
    auditIn(db, action, module, detail) {
      if (!db.audit) db.audit = [];
      db.seq = (db.seq || 100) + 1;
      db.audit.unshift({
        id: db.seq,
        action: action, module: module, detail: detail,
        time: new Date().toISOString().slice(0, 16).replace("T", " ")
      });
      if (db.audit.length > 500) db.audit.length = 500;
    },
    export() { return JSON.stringify(this.load(), null, 2); },
    import(json) {
      const db = JSON.parse(json);
      if (!db || !Array.isArray(db.customers)) throw new Error("File does not look like a Rafiq Travels backup.");
      this.save(db);
    },
    reset() { this.save(seed()); }
  };

  window.Data = Data;
})();