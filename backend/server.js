import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = process.env.DB_PATH || "notes.db";

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error("Failed to open database:", err.message);
    process.exit(1);
  }
  console.log("Connected to SQLite database");
});

db.run(
  `CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`
);

app.get("/api/notes", (_req, res) => {
  db.all("SELECT * FROM notes ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.json(rows);
  });
});

app.post("/api/notes", (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required" });
  }

  db.run(
    "INSERT INTO notes (title, content) VALUES (?, ?)",
    [title, content],
    function onInsert(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      return res.status(201).json({ id: this.lastID, title, content });
    }
  );
});

app.delete("/api/notes/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM notes WHERE id = ?", [id], function onDelete(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    return res.json({ message: "Note deleted" });
  });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
