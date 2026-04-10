import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/notes";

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
      <h1>Simple Notes</h1>

      <form className="note-form" onSubmit={addNote}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button type="submit">Add Note</button>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="notes-grid">
        {notes.map((note) => (
          <article className="note-card" key={note.id}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
            <button onClick={() => deleteNote(note.id)}>Delete</button>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
