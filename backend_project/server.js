const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// ✅ MySQL Connection Setup
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

pool.getConnection((err) => {
  if (err) console.error("❌ Database connection failed:", err.message);
  else console.log("✅ Connected to smart_parking database!");
});

// 🔹 **User Registration (POST)**
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  pool.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashedPassword],
    (err) => {
      if (err) return res.status(500).json({ error: "Email already exists" });
      res.json({ message: "User registered successfully!" });
    }
  );
});

// 🔹 **User Login (POST)**
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  pool.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if (err || results.length === 0) return res.status(400).json({ error: "Invalid credentials" });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "Login successful", token, user });
  });
});

// 🔹 **Authentication Middleware**
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: "Invalid token" });
    req.user = decoded;
    next();
  });
};

// ✅ Create SparePart Entry (POST)
app.post("/sparepart", authenticate, (req, res) => {
  const { category, quantity, unit_price, total_price } = req.body;
  const query = "INSERT INTO SparePart (category, quantity, unit_price, total_price) VALUES (?, ?, ?, ?)";

  pool.query(query, [category, quantity, unit_price, total_price], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Spare part added successfully!" });
  });
});

// ✅ Retrieve All SpareParts (GET)
app.get("/sparepart", authenticate, (req, res) => {
  pool.query("SELECT * FROM SparePart", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ✅ Retrieve Single SparePart by ID (GET)
app.get("/sparepart/:id", authenticate, (req, res) => {
  pool.query("SELECT * FROM SparePart WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Spare part not found" });
    res.json(results[0]);
  });
});

// ✅ Update SparePart (PUT)
app.put("/sparepart/:id", authenticate, (req, res) => {
  const { category, quantity, unit_price, total_price } = req.body;
  const query = "UPDATE SparePart SET category = ?, quantity = ?, unit_price = ?, total_price = ? WHERE id = ?";

  pool.query(query, [category, quantity, unit_price, total_price, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Spare part updated successfully!" });
  });
});

// ✅ Delete SparePart (DELETE)
app.delete("/sparepart/:id", authenticate, (req, res) => {
  pool.query("DELETE FROM SparePart WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Spare part deleted successfully!" });
  });
});

// ✅ Create StockIn Entry (POST)
app.post("/stockin", authenticate, (req, res) => {
  const { stockin_quantity, stockin_date, sparepart_id } = req.body;
  const query = "INSERT INTO StockIn (stockin_quantity, stockin_date, sparepart_id) VALUES (?, ?, ?)";

  pool.query(query, [stockin_quantity, stockin_date, sparepart_id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-in record added successfully!" });
  });
});

// ✅ Retrieve All StockIn Records (GET)
app.get("/stockin", authenticate, (req, res) => {
  pool.query("SELECT * FROM StockIn", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ✅ Retrieve Single StockIn Record by ID (GET)
app.get("/stockin/:id", authenticate, (req, res) => {
  pool.query("SELECT * FROM StockIn WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Stock-in record not found" });
    res.json(results[0]);
  });
});

// ✅ Update StockIn Record (PUT)
app.put("/stockin/:id", authenticate, (req, res) => {
  const { stockin_quantity, stockin_date, sparepart_id } = req.body;
  const query = "UPDATE StockIn SET stockin_quantity = ?, stockin_date = ?, sparepart_id = ? WHERE id = ?";

  pool.query(query, [stockin_quantity, stockin_date, sparepart_id, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-in record updated successfully!" });
  });
});

// ✅ Delete StockIn Record (DELETE)
app.delete("/stockin/:id", authenticate, (req, res) => {
  pool.query("DELETE FROM StockIn WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-in record deleted successfully!" });
  });
});



// ✅ **StockOut CRUD Operations**
// 🔹 **Create StockOut Entry (POST)**
app.post("/stockout", authenticate, (req, res) => {
  const { stockout_quantity, stockout_date, sparepart_id, stockout_unit_price, stock_total_price } = req.body;
  const query = "INSERT INTO StockOut (stockout_quantity, stockout_date, sparepart_id, stockout_unit_price, stock_total_price) VALUES (?, ?, ?, ?, ?)";

  pool.query(query, [stockout_quantity, stockout_date, sparepart_id, stockout_unit_price, stock_total_price], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-out record added successfully!" });
  });
});

// 🔹 **Retrieve All StockOut Records (GET)**
app.get("/stockout", authenticate, (req, res) => {
  pool.query("SELECT * FROM StockOut", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// 🔹 **Retrieve Single StockOut Record by ID (GET)**
app.get("/stockout/:id", authenticate, (req, res) => {
  pool.query("SELECT * FROM StockOut WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Stock-out record not found" });
    res.json(results[0]);
  });
});

// 🔹 **Update StockOut Record (PUT)**
app.put("/stockout/:id", authenticate, (req, res) => {
  const { stockout_quantity, stockout_date, sparepart_id, stockout_unit_price, stock_total_price } = req.body;
  const query = "UPDATE StockOut SET stockout_quantity = ?, stockout_date = ?, sparepart_id = ?, stockout_unit_price = ?, stock_total_price = ? WHERE id = ?";

  pool.query(query, [stockout_quantity, stockout_date, sparepart_id, stockout_unit_price, stock_total_price, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-out record updated successfully!" });
  });
});

// 🔹 **Delete StockOut Record (DELETE)**
app.delete("/stockout/:id", authenticate, (req, res) => {
  pool.query("DELETE FROM StockOut WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Stock-out record deleted successfully!" });
  });
});

// ✅ Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
