import { useState } from 'react'
import UploadForm from './components/UploadForm'
import ClaimsList from './components/ClaimsList'
import ClaimDetail from './components/ClaimDetail'

export default function App() {
  const [selectedClaim, setSelectedClaim] = useState(null)
  const [listKey, setListKey] = useState(0)

  const handleUploadSuccess = () => {
    setListKey((k) => k + 1)
  }

  return (
    <div className="layout">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-logo">
            <span className="logo-icon">🛡️</span>
            <div>
              <div className="logo-title">Insurance Claims Agent</div>
              <div className="logo-sub">Autonomous FNOL Processing</div>
            </div>
          </div>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-panel">
          <UploadForm onSuccess={handleUploadSuccess} />
          <ClaimsList
            key={listKey}
            onSelect={setSelectedClaim}
            selectedId={selectedClaim?.id}
          />
        </aside>

        <main className="right-panel">
          {selectedClaim ? (
            <ClaimDetail claim={selectedClaim} />
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <p className="empty-title">No claim selected</p>
              <p className="empty-sub">
                Upload an FNOL document or select a processed claim from the list
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
