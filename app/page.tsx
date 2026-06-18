"use client";
import { useState, useEffect } from "react";

type Book = {
  id: number;
  title: string;
  author: string;
  read: boolean;
};

export default function Page() {
  const [books, setBooks] = useState<Book[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("books");
    return saved ? JSON.parse(saved) : [];
  });
  const [titleInput, setTitleInput] = useState("");
  const [authorInput, setAuthorInput] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const theme = localStorage.getItem("theme");
    if (theme) return theme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    localStorage.setItem("books", JSON.stringify(books));
  }, [books]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const addBook = () => {
    if (!titleInput.trim()) return;
    setBooks([...books, { id: Date.now(), title: titleInput.trim(), author: authorInput.trim(), read: false }]);
    setTitleInput("");
    setAuthorInput("");
    setIsModalOpen(false);
  };

  const toggleRead = (id: number) => {
    setBooks(books.map((b) => (b.id === id ? { ...b, read: !b.read } : b)));
  };

  const deleteBook = (id: number) => {
    setBooks(books.filter((b) => b.id !== id));
  };

  const visibleBooks = books.filter((b) => {
    if (filter === "read") return b.read;
    if (filter === "unread") return !b.read;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-card-border">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">Book Tracker</h1>
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-card border border-card-border transition-colors" aria-label="Toggle theme">
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Stats + Add Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-4 text-sm text-muted">
            <span>{books.length} total</span>
            <span className="text-success">{books.filter((b) => b.read).length} read</span>
            <span className="text-accent">{books.filter((b) => !b.read).length} unread</span>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium text-sm transition-colors">
            + Add Book
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-4">
          {(["all", "unread", "read"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? "bg-foreground text-background" : "bg-card border border-card-border text-muted hover:text-foreground"}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Book List */}
        {visibleBooks.length === 0 ? (
          <p className="text-center text-muted py-16">{books.length === 0 ? "No books yet. Add one!" : "No books match this filter."}</p>
        ) : (
          <div className="rounded-xl border border-card-border overflow-hidden">
            {visibleBooks.map((book) => (
              <div key={book.id} className={`flex items-center gap-3 px-4 py-3 border-b border-card-border last:border-b-0 hover:bg-card transition-colors ${book.read ? "opacity-60" : ""}`}>
                <button onClick={() => toggleRead(book.id)} title={book.read ? "Mark as unread" : "Mark as read"} className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${book.read ? "border-success bg-success text-white" : "border-muted hover:border-accent"}`}>
                  {book.read && "✓"}
                </button>
                <div className="min-w-0 flex-1">
                  <span className={`text-sm font-medium ${book.read ? "line-through text-muted" : ""}`}>{book.title}</span>
                  {book.author && <span className="text-sm text-muted ml-2">by {book.author}</span>}
                </div>
                <button onClick={() => deleteBook(book.id)} title="Delete" className="shrink-0 text-muted hover:text-danger transition-colors text-lg">
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="bg-card border border-card-border rounded-2xl shadow-xl w-full max-w-md mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold mb-4">Add New Book</h2>
            <input type="text" value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="Title *" autoFocus className="w-full px-3 py-2 mb-3 bg-background border border-card-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent" />
            <input type="text" value={authorInput} onChange={(e) => setAuthorInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addBook()} placeholder="Author" className="w-full px-3 py-2 mb-4 bg-background border border-card-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent" />
            <div className="flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-card-border rounded-lg font-medium text-sm hover:bg-foreground/5 transition-colors">Cancel</button>
              <button onClick={addBook} disabled={!titleInput.trim()} className="flex-1 px-4 py-2 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
