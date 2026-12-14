// Feature: Allergen and halal info · owner 2410233

function AllergenBadges({ item }) {
  const allergens = Array.isArray(item?.allergens) ? item.allergens : []
  const halalStatus = item?.halalStatus && item.halalStatus !== 'Not Specified'
    ? item.halalStatus
    : null

  if (!halalStatus && allergens.length === 0) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', margin: '0.4rem 0' }}>
      {halalStatus && (
        <span style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          padding: '0.15rem 0.5rem',
          borderRadius: '999px',
          background: '#e6f4ea',
          color: '#137333'
        }}>
          ✓ {halalStatus}
        </span>
      )}
      {allergens.map((allergen) => (
        <span key={allergen} style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          padding: '0.15rem 0.5rem',
          borderRadius: '999px',
          background: '#fef3c7',
          color: '#92400e'
        }}>
          ⚠ {allergen}
        </span>
      ))}
    </div>
  )
}

export default AllergenBadges
