import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/notes";

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  async function fetchNotes() {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setNotes(data);
    } catch {
      setError("Unable to load notes. Is backend running?");
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  async function addNote(e) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required");
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });

      if (!res.ok) {
        throw new Error("Failed to add note");
      }

      setTitle("");
      setContent("");
      fetchNotes();
    } catch {
      setError("Unable to add note");
    }
  }

  async function deleteNote(id) {
    setError("");
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Failed to delete note");
      }
      fetchNotes();
    } catch {
      setError("Unable to delete note");
    }
  }

  return (
    <main className="container">
      <section className="app-shell">
        <header className="topbar">
          <h1>Notes Board</h1>
          <p>Capture quick thoughts, tasks, and ideas.</p>
        </header>

        <form className="note-form" onSubmit={addNote}>
          <input
            type="text"
            placeholder="Note title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Write your note here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button type="submit">Add Note</button>
        </form>

        {error && <p className="error">{error}</p>}

        {notes.length === 0 ? (
          <section className="empty-state">
            <h2>No notes yet</h2>
            <p>Create your first note using the form above.</p>
          </section>
        ) : (
          <section className="notes-grid">
            {notes.map((note) => (
              <article className="note-card" key={note.id}>
                <div className="note-header">
                  <h3>{note.title}</h3>
                  <button
                    className="delete-btn"
                    onClick={() => deleteNote(note.id)}
                  >
                    Delete
                  </button>
                </div>
                <p>{note.content}</p>
                <small>
                  {note.created_at
                    ? new Date(note.created_at).toLocaleString()
                    : "Saved"}
                </small>
              </article>
            ))}
          </section>
        )}
      </section>
    </main>
  );
}

export default App;
