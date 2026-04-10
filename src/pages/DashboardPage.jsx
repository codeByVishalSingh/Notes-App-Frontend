import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function DashboardPage() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (activeTag) params.tag = activeTag;
      const { data } = await api.get('/notes', { params });
      setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTag]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchNotes();
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/notes/search', { params: { q: search } });
      setNotes(data);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const allTags = [...new Set(notes.flatMap((n) => n.tags || []))].sort();

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const truncate = (text, len = 120) =>
    text.length > len ? text.slice(0, len) + '…' : text;

  return (
    <div className="container fade-in">
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <h1 style={styles.heading}>Your Notes</h1>
        <button className="btn btn-primary" onClick={() => navigate('/note/new')}>
          + New Note
        </button>
      </div>

      {/* Search bar */}
      <div style={styles.searchRow}>
        <input
          className="input"
          placeholder="Search notes by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          style={{ flex: 1 }}
        />
        <button className="btn btn-ghost" onClick={handleSearch}>
          Search
        </button>
        {search && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => { setSearch(''); fetchNotes(); }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div style={styles.tagBar}>
          <button
            className={`btn btn-sm ${!activeTag ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTag('')}
          >
            All
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              className={`btn btn-sm ${activeTag === t ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTag(activeTag === t ? '' : t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Notes grid */}
      {loading ? (
        <p style={styles.empty}>Loading…</p>
      ) : notes.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyIcon}>📝</p>
          <p style={styles.emptyText}>
            {search ? 'No notes match your search' : 'No notes yet — create your first one!'}
          </p>
        </div>
      ) : (
        <div style={styles.grid}>
          {notes.map((note, i) => (
            <div
              key={note._id}
              style={{ ...styles.card, animationDelay: `${i * 40}ms` }}
              className="fade-in"
            >
              <Link to={`/note/${note._id}`} style={styles.cardLink}>
                <h3 style={styles.cardTitle}>{note.title}</h3>
                {note.body && (
                  <p style={styles.cardBody}>{truncate(note.body)}</p>
                )}
              </Link>
              <div style={styles.cardFooter}>
                <div style={styles.cardMeta}>
                  <span style={styles.cardDate}>{formatDate(note.updatedAt)}</span>
                  {note.tags?.length > 0 && (
                    <div style={styles.cardTags}>
                      {note.tags.map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(note._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 12,
  },
  heading: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.75rem',
  },
  searchRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  tagBar: {
    display: 'flex',
    gap: 6,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 16,
  },
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    transition: 'border-color var(--transition), box-shadow var(--transition)',
    cursor: 'default',
  },
  cardLink: {
    textDecoration: 'none',
    color: 'inherit',
    flex: 1,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.15rem',
    marginBottom: 8,
    color: 'var(--text)',
  },
  cardBody: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    borderTop: '1px solid var(--border)',
    paddingTop: 12,
  },
  cardMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  cardDate: {
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
  },
  cardTags: {
    display: 'flex',
    gap: 4,
    flexWrap: 'wrap',
  },
  empty: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    padding: 48,
  },
  emptyState: {
    textAlign: 'center',
    padding: '64px 24px',
  },
  emptyIcon: {
    fontSize: '2.5rem',
    marginBottom: 12,
  },
  emptyText: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
  },
};
