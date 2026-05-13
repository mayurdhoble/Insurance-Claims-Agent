import { useState } from 'react'
import RouteTag from './RouteTag'

const FIELD_LABELS = {
  policy_number: 'Policy Number',
  policyholder_name: 'Policyholder Name',
  effective_date_start: 'Effective From',
  effective_date_end: 'Effective To',
  date_of_loss: 'Date of Loss',
  time_of_loss: 'Time of Loss',
  location_of_loss: 'Location of Loss',
  description: 'Accident Description',
  claimant_name: 'Claimant Name',
  claimant_contact: 'Claimant Contact',
  third_parties: 'Third Parties',
  asset_type: 'Asset Type',
  asset_id: 'Asset ID / VIN',
  asset_make: 'Make',
  asset_model: 'Model',
  asset_year: 'Year',
  estimated_damage: 'Estimated Damage',
  claim_type: 'Claim Type',
  attachments_mentioned: 'Attachments',
  initial_estimate: 'Initial Estimate',
  carrier: 'Carrier',
  naic_code: 'NAIC Code',
}

const GROUPS = [
  {
    title: 'Policy Information',
    fields: ['policy_number', 'policyholder_name', 'effective_date_start', 'effective_date_end', 'carrier', 'naic_code'],
  },
  {
    title: 'Incident Information',
    fields: ['date_of_loss', 'time_of_loss', 'location_of_loss', 'description'],
  },
  {
    title: 'Involved Parties',
    fields: ['claimant_name', 'claimant_contact', 'third_parties'],
  },
  {
    title: 'Asset Details',
    fields: ['asset_type', 'asset_id', 'asset_make', 'asset_model', 'asset_year', 'estimated_damage', 'initial_estimate'],
  },
  {
    title: 'Other',
    fields: ['claim_type', 'attachments_mentioned'],
  },
]

function FieldValue({ value }) {
  if (value === null || value === undefined) return <span className="null-value">—</span>
  if (typeof value === 'boolean') return <span>{value ? 'Yes' : 'No'}</span>
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="null-value">—</span>
    return <span>{value.join(', ')}</span>
  }
  if (typeof value === 'number') return <span>{value.toLocaleString()}</span>
  return <span>{String(value)}</span>
}

export default function ClaimDetail({ claim }) {
  const [showRaw, setShowRaw] = useState(false)
  const ef = claim.extracted_fields || {}
  const missing = new Set(claim.missing_fields || [])

  return (
    <div className="claim-detail">
      {/* Header */}
      <div className="detail-header">
        <div>
          <h2 className="detail-filename">{claim.filename}</h2>
          <span className="detail-date">{new Date(claim.created_at).toLocaleString()}</span>
        </div>
        {claim.recommended_route && <RouteTag route={claim.recommended_route} />}
      </div>

      {/* Routing Decision */}
      <div className="card reasoning-card">
        <h3 className="group-title">Routing Decision</h3>
        <div className="reasoning-row">
          <span className="reasoning-label">Route</span>
          <RouteTag route={claim.recommended_route || 'Unknown'} />
        </div>
        <div className="reasoning-row">
          <span className="reasoning-label">Reasoning</span>
          <span className="reasoning-text">{claim.reasoning || '—'}</span>
        </div>
        {missing.size > 0 && (
          <div className="reasoning-row">
            <span className="reasoning-label">Missing Fields</span>
            <div className="missing-chips">
              {[...missing].map((f) => (
                <span key={f} className="chip chip--missing">{FIELD_LABELS[f] || f}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Extracted Fields */}
      {GROUPS.map((group) => (
        <div key={group.title} className="card">
          <h3 className="group-title">{group.title}</h3>
          <table className="fields-table">
            <tbody>
              {group.fields.map((key) => (
                <tr key={key} className={missing.has(key) ? 'row--missing' : ''}>
                  <td className="field-key">{FIELD_LABELS[key] || key}</td>
                  <td className="field-val">
                    <FieldValue value={ef[key]} />
                    {missing.has(key) && <span className="missing-tag">missing</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {/* Raw JSON toggle */}
      <div className="card">
        <button className="btn-link" onClick={() => setShowRaw((v) => !v)}>
          {showRaw ? '▲ Hide' : '▼ Show'} raw JSON output
        </button>
        {showRaw && (
          <pre className="json-block">
            {JSON.stringify(
              {
                extractedFields: ef,
                missingFields: [...missing],
                recommendedRoute: claim.recommended_route,
                reasoning: claim.reasoning,
              },
              null,
              2
            )}
          </pre>
        )}
      </div>
    </div>
  )
}
