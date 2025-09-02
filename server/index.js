import express from "express";
import cors from "cors";
//const path= require("path");
//const {open} = require("sqlite");
import sqlite3 from "sqlite3";
import fs from "fs";
import path from "path";

// Ensure data/ directory exists
const dbDir = path.resolve("data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log("Created ./data directory.");
}

const app = express();
app.use(cors());
app.use(express.json());

// ---- SQLite connection ----
const dbDriver = sqlite3.verbose(); 
const db = new dbDriver.Database("./data/database.db", (err) => {
  if (err) console.error("DB connection error:", err.message);
  else console.log("Connected to SQLite database.");
});

// ---- Create tables if not exist ----
const createTablesSQL = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone_number TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  address_details TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
`;
db.exec(createTablesSQL, (err) => {
  if (err) console.error("Error creating tables:", err.message);
});

// ---- Helpers ----
function runAsync(sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}
function allAsync(sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
function getAsync(sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// ---- Customers CRUD ----

// Create customer
app.post("/api/customers", async (req, res) => {
  try {
    const { first_name, last_name, phone_number } = req.body;
    if (!first_name || !last_name || !phone_number) {
      return res.status(400).json({ error: "first_name, last_name, phone_number are required" });
    }
    const result = await runAsync(
      "INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)",
      [first_name.trim(), last_name.trim(), phone_number.trim()]
    );
    const customer = await getAsync("SELECT * FROM customers WHERE id = ?", [result.id]);
    res.status(201).json({ message: "created", data: customer });
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "phone_number must be unique" });
    }
    res.status(500).json({ error: err.message });
  }
});

// Get customers with search/sort/pagination and optional city filter
app.get("/api/customers", async (req, res) => {
  try {
    const { q = "", city = "", page = "1", limit = "10", sortBy = "id", sortOrder = "asc" } = req.query;
    const allowedSort = new Set(["id","first_name","last_name","phone_number"]);
    const order = sortOrder.toLowerCase() === "desc" ? "DESC" : "ASC";
    const sortCol = allowedSort.has(String(sortBy)) ? sortBy : "id";

    const where = [];
    const params = [];

    if (q) {
      where.push("(first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?)");
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (city) {
      where.push("EXISTS (SELECT 1 FROM addresses a WHERE a.customer_id = customers.id AND a.city LIKE ?)");
      params.push(`%${city}%`)
    }

    const whereSQL = where.length ? "WHERE " + where.join(" AND ") : "";
    const p = Math.max(parseInt(page), 1);
    const l = Math.max(parseInt(limit), 1);
    const offset = (p - 1) * l;

    const totalRow = await getAsync(`SELECT COUNT(*) as count FROM customers ${whereSQL}`, params);
    const rows = await allAsync(
      `SELECT * FROM customers ${whereSQL} ORDER BY ${sortCol} ${order} LIMIT ? OFFSET ?`,
      [...params, l, offset]
    );

    res.json({ message: "success", data: rows, meta: { total: totalRow.count, page: p, limit: l } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single customer
app.get("/api/customers/:id", async (req, res) => {
  try {
    const row = await getAsync("SELECT * FROM customers WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ error: "Customer not found" });
    res.json({ message: "success", data: row });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update customer
app.put("/api/customers/:id", async (req, res) => {
  try {
    const { first_name, last_name, phone_number } = req.body;
    if (!first_name || !last_name || !phone_number) {
      return res.status(400).json({ error: "first_name, last_name, phone_number are required" });
    }
    const result = await runAsync(
      "UPDATE customers SET first_name=?, last_name=?, phone_number=? WHERE id=?",
      [first_name.trim(), last_name.trim(), phone_number.trim(), req.params.id]
    );
    if (result.changes === 0) return res.status(404).json({ error: "Customer not found" });
    const customer = await getAsync("SELECT * FROM customers WHERE id = ?", [req.params.id]);
    res.json({ message: "updated", data: customer });
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "phone_number must be unique" });
    }
    res.status(500).json({ error: err.message });
  }
});

// Delete customer
app.delete("/api/customers/:id", async (req, res) => {
  try {
    const result = await runAsync("DELETE FROM customers WHERE id = ?", [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: "Customer not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- Addresses Routes ----

// Create address for a customer
app.post("/api/customers/:id/addresses", async (req, res) => {
  try {
    const customerId = req.params.id;
    const { address_details, city, state, pin_code } = req.body;
    if (!address_details || !city || !state || !pin_code) {
      return res.status(400).json({ error: "address_details, city, state, pin_code are required" });
    }
    const customer = await getAsync("SELECT id FROM customers WHERE id = ?", [customerId]);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const result = await runAsync(
      "INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)",
      [customerId, address_details.trim(), city.trim(), state.trim(), pin_code.trim()]
    );
    const address = await getAsync("SELECT * FROM addresses WHERE id = ?", [result.id]);
    res.status(201).json({ message: "created", data: address });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all addresses for a customer
app.get("/api/customers/:id/addresses", async (req, res) => {
  try {
    const rows = await allAsync("SELECT * FROM addresses WHERE customer_id = ? ORDER BY id DESC", [req.params.id]);
    res.json({ message: "success", data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update an address
app.put("/api/addresses/:addressId", async (req, res) => {
  try {
    const { address_details, city, state, pin_code } = req.body;
    if (!address_details || !city || !state || !pin_code) {
      return res.status(400).json({ error: "address_details, city, state, pin_code are required" });
    }
    const result = await runAsync(
      "UPDATE addresses SET address_details=?, city=?, state=?, pin_code=? WHERE id=?",
      [address_details.trim(), city.trim(), state.trim(), pin_code.trim(), req.params.addressId]
    );
    if (result.changes === 0) return res.status(404).json({ error: "Address not found" });
    const address = await getAsync("SELECT * FROM addresses WHERE id = ?", [req.params.addressId]);
    res.json({ message: "updated", data: address });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete an address
app.delete("/api/addresses/:addressId", async (req, res) => {
  try {
    const result = await runAsync("DELETE FROM addresses WHERE id = ?", [req.params.addressId]);
    if (result.changes === 0) return res.status(404).json({ error: "Address not found" });
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
