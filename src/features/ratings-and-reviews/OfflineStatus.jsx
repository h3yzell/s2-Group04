// Feature: ratings-and-reviews · owner 2410063
// Inline offline/sync status indicators for shop and vendor review panels.

export function ReviewsOfflineBanner({
  isOnline,
  showOfflineBanner,
  offlineNote,
  hasCachedReviews = true,
}) {
  if (!showOfflineBanner) return null

  const offlineMessage = hasCachedReviews
    ? offlineNote || 'Showing saved reviews — new changes will sync when you reconnect.'
    : "You're offline — new changes will sync when you reconnect."

  return (
    <p className="cache-note" role="status">
      {isOnline ? 'Back online — syncing latest reviews...' : offlineMessage}
    </p>
  )
}

export function PendingSyncBadge({ show }) {
  if (!show) return null
  return <span className="pending-badge">Pending sync</span>
}

export function SyncErrorAlert({ message, onDismiss }) {
  if (!message) return null

  return (
    <div
      className="card error"
      role="alert"
      style={{
        marginTop: '0.75rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '0.75rem',
        flexWrap: 'wrap',
      }}
    >
      <p style={{ margin: 0 }}>{message}</p>
      <button
        type="button"
        className="btn btn-outline btn-small"
        style={{ marginTop: 0 }}
        onClick={onDismiss}
      >
        Dismiss
      </button>
    </div>
  )
}
