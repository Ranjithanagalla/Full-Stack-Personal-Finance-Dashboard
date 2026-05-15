const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json()); // Allows our server to read JSON data from React

// Configure the MySQL database connection
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',         // Your MySQL username
  password: 'Ranjith@123', // Your MySQL password
  database: 'budget_db'
});

// Endpoint 1: Fetch all entries from MySQL
app.get('/api/transactions', (req, res) => {
  db.query('SELECT * FROM trans ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Endpoint 2: Add a new entry to MySQL
app.post('/api/trans', (req, res) => {
  const { text, cash, isIncome } = req.body;
  
  db.query(
    'INSERT INTO trans (text, cash, isIncome) VALUES (?, ?, ?)',
    [text, cash, isIncome ? 1 : 0],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, text, cash, isIncome });
    }
  );
});

// Endpoint 3: Delete an entry from MySQL by ID
app.delete('/api/trans/:id', (req, res) => {
  db.query('DELETE FROM trans WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(5000, () => console.log('Node.js server running smoothly on port 5000'));
