import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      api
        .get(`/notes/${id}`)
        .then(({ data }) => {
          setTitle(data.title);
          setBody(data.body || '');
          setTags(data.tags || []);
        })
        .catch(() => {
          setError('Note not found');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const addTag = () => {
    const val = tagInput.trim().toLowerCase();
    if (val && !tags.includes(val) && tags.length < 10) {
      setTags([...tags, val]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const removeTag = (t) => setTags(tags.filter((x) => x !== t));

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      if (isNew) {
        await api.post('/notes', { title, body, tags });
      } else {
        await api.put(`/notes/${id}`, { title, body, tags });
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <p style={{ color: 'var(--text-muted)', padding: 48, textAlign: 'center' }}>Loading…</p>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      {/* Top bar */}
      <div style={styles.topBar}>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div style={styles.topRight}>
          <button
            className={`btn btn-sm ${preview ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setPreview(!preview)}
          >
            {preview ? 'Edit' : 'Preview'}
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isNew ? 'Create Note' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={styles.editorCard}>
        {/* Title */}
        <input
          className="input"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.titleInput}
        />

        {/* Tags */}
        <div style={styles.tagSection}>
          <div style={styles.tagList}>
            {tags.map((t) => (
              <span key={t} className="tag">
                {t}
                <button className="tag-remove" onClick={() => removeTag(t)}>×</button>
              </span>
            ))}
          </div>
          <div style={styles.tagInputRow}>
            <input
              className="input"
              placeholder="Add a tag…"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              style={{ flex: 1, padding: '6px 10px', fontSize: '0.85rem' }}
            />
            <button className="btn btn-ghost btn-sm" onClick={addTag}>
              Add
            </button>
          </div>
        </div>

        {/* Body — edit or preview */}
        {preview ? (
          <div style={styles.previewBox}>
            {body ? (
              <div className="markdown-body">
                <ReactMarkdown>{body}</ReactMarkdown>
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>Nothing to preview</p>
            )}
          </div>
        ) : (
          <textarea
            className="input"
            placeholder="Write your note here… (Markdown supported)"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={styles.textarea}
          />
        )}
      </div>
    </div>
  );
}

const styles = {
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  topRight: {
    display: 'flex',
    gap: 8,
  },
  editorCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 28,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  titleInput: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--border)',
    borderRadius: 0,
    padding: '8px 0',
  },
  tagSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  tagList: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  tagInputRow: {
    display: 'flex',
    gap: 6,
    maxWidth: 300,
  },
  textarea: {
    minHeight: 360,
    resize: 'vertical',
  },
  previewBox: {
    minHeight: 360,
    padding: 16,
    background: 'var(--bg)',
    borderRadius: 'var(--radius)',
    border: '1px solid var(--border)',
    overflow: 'auto',
  },
};
