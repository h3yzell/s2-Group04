// Feature: ratings-and-reviews · owner 2410063
// Accessible star display and interactive 1-5 star picker.

const STARS = [1, 2, 3, 4, 5]

export function StarDisplay({ rating }) {
  const rounded = Math.round(Number(rating) || 0)
  return (
    <span
      aria-label={`${rating} out of 5 stars`}
      style={{ color: '#d97706', letterSpacing: '0.08em', fontSize: '1rem' }}
    >
      {STARS.map((star) => (star <= rounded ? '★' : '☆')).join('')}
    </span>
  )
}

export function StarPicker({ value, onChange, disabled = false }) {
  return (
    <div
      role="radiogroup"
      aria-label="Star rating"
      style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}
    >
      {STARS.map((star) => {
        const selected = star <= value
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            style={{
              background: 'none',
              border: '1px solid #c5cbd3',
              borderRadius: '8px',
              padding: '0.25rem 0.55rem',
              fontSize: '1.25rem',
              lineHeight: 1,
              cursor: disabled ? 'not-allowed' : 'pointer',
              color: selected ? '#d97706' : '#9aa5b1',
              backgroundColor: selected ? '#fffbeb' : '#fff',
            }}
          >
            {selected ? '★' : '☆'}
          </button>
        )
      })}
      <span className="muted" style={{ marginLeft: '0.25rem' }}>
        {value} / 5
      </span>
    </div>
  )
}
