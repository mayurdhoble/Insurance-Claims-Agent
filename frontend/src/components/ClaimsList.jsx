import { useEffect, useState } from 'react'
import { listClaims, deleteClaim } from '../api/claims'
import RouteTag from './RouteTag'

export default function ClaimsList({ onSelect, selectedId }) {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchClaims = async () => {
    try {
      const { data } = await listClaims()
      setClaims(data)
    } catch {
      // silently ignore — backend may not be up yet
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchClaims() }, [])

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm('Delete this claim?')) return
    await deleteClaim(id)
    setClaims((prev) => prev.filter((c) => c.id !== id))
    if (selectedId === id) onSelect(null)
  }

  if (loading) return <div className="card"><p className="muted">Loading claims…</p></div>

  return (
    <div className="card claims-list-card">
      <h2 className="section-title">
        Processed Claims
        <span className="badge">{claims.length}</span>
      </h2>

      {claims.length === 0 ? (
        <p className="muted">No claims yet. Upload a document above.</p>
      ) : (
        <ul className="claims-list">
          {claims.map((c) => (
            <li
              key={c.id}
              className={`claim-item ${selectedId === c.id ? 'claim-item--selected' : ''}`}
              onClick={() => onSelect(c)}
            >
              <div className="claim-item-top">
                <span className="claim-filename" title={c.filename}>{c.filename}</span>
                <button
                  className="btn-icon btn-delete"
                  onClick={(e) => handleDelete(e, c.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
              <div className="claim-item-meta">
                {c.policyholder_name && (
                  <span className="meta-name">{c.policyholder_name}</span>
                )}
                {c.recommended_route && <RouteTag route={c.recommended_route} />}
              </div>
              <div className="claim-item-date">
                {new Date(c.created_at).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
