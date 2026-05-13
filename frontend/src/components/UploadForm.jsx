import { useRef, useState } from 'react'
import { uploadClaim } from '../api/claims'

export default function UploadForm({ onSuccess }) {
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const inputRef = useRef(null)

  const process = async (file) => {
    if (!file) return
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.txt')) {
      setError('Only .pdf and .txt files are supported')
      return
    }
    setError(null)
    setSuccessMsg(null)
    setLoading(true)
    try {
      await uploadClaim(file)
      setSuccessMsg(`"${file.name}" processed successfully`)
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Check the backend.')
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    process(e.dataTransfer.files[0])
  }

  return (
    <div className="card upload-card">
      <h2 className="section-title">Upload FNOL Document</h2>

      <div
        className={`drop-zone ${dragging ? 'drop-zone--active' : ''} ${loading ? 'drop-zone--loading' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !loading && inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          style={{ display: 'none' }}
          onChange={(e) => process(e.target.files[0])}
        />
        {loading ? (
          <>
            <div className="spinner" />
            <p>Processing with AI…</p>
          </>
        ) : (
          <>
            <div className="drop-icon">📂</div>
            <p><strong>Drag & drop</strong> or <span className="link">click to browse</span></p>
            <p className="drop-hint">PDF or TXT · ACORD 2, FNOL forms</p>
          </>
        )}
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}
    </div>
  )
}
