const ROUTE_STYLES = {
  'Fast-track': { bg: '#dcfce7', color: '#15803d', label: '⚡ Fast-track' },
  'Manual Review': { bg: '#fef9c3', color: '#854d0e', label: '👁 Manual Review' },
  'Investigation Flag': { bg: '#fee2e2', color: '#991b1b', label: '🚩 Investigation Flag' },
  'Specialist Queue': { bg: '#ede9fe', color: '#5b21b6', label: '🩺 Specialist Queue' },
  'Standard Review': { bg: '#dbeafe', color: '#1e40af', label: '📋 Standard Review' },
}

export default function RouteTag({ route }) {
  const style = ROUTE_STYLES[route] || { bg: '#f3f4f6', color: '#374151', label: route }
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: '999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        background: style.bg,
        color: style.color,
      }}
    >
      {style.label}
    </span>
  )
}
