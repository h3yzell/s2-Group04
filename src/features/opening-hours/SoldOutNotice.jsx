// Feature: Opening hours and sold out
// Owner: 2415845

function SoldOutNotice({ items }) {
    if (items.length === 0) return null

    return (
        <div className="card error" role="alert" style={{ marginBottom: '1rem' }}>
            <p>Sold out: {items.map((item) => item.name).join(', ')}. Remove to place your order.</p>
        </div>
    )
}

export default SoldOutNotice