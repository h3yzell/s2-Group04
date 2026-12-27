//Feature: Favourites
//Owner: 2417035




import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useFavourites } from './useFavourites'
import { auth } from '../../firebase.js'

function Favourites() {
  const { favourites, loading, fromCache, pending, toggleFav, isFav } = useFavourites()
  const [copy, setCopy] = useState({
    emptyTip: 'Explore vendors and menu items on CampusEats, then tap the heart icon to save your top picks here!',
    offlineNote: 'Saved copy from your last visit.',
  })

  useEffect(() => {
    fetch('/data/favourites.json')
      .then((res) => res.json())
      .then((data) => {
        if (data?.emptyTip || data?.offlineNote) {
          setCopy((prev) => ({ ...prev, ...data }))
        }
      })
      .catch(() => {})
  }, [])

  // Separate vendors and items
  const vendors = favourites.filter(f => f.type === 'vendor')
  const items = favourites.filter(f => f.type === 'item')
  const total = favourites.length

  // Active tab state
  const [activeTab, setActiveTab] = useState('all')

  // Search term
  const [searchTerm, setSearchTerm] = useState('')

  // Filtered lists
  const filteredVendors = vendors.filter((v) =>
    (v.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.location || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredItems = items.filter((it) =>
    (it.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (it.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (it.vendorName || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  // UI styles inline
  const getFavBtnStyles = (isFavorite) => ({
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
    lineHeight: '1',
    color: isFavorite ? '#e53e3e' : '#616e7c',
    fontSize: isFavorite ? '2rem' : '1.5rem',
    transform: isFavorite ? 'scale(1.15)' : 'scale(1)'
  })

  const getVendorCardStyles = () => ({
    background: '#fff',
    borderRadius: '12px',
    padding: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    marginBottom: '1rem'
  })

  const getItemCardStyles = () => ({
    background: '#fff',
    borderRadius: '12px',
    padding: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    marginBottom: '1rem'
  })

  return (
    <section style={{ maxWidth: '960px', margin: '0 auto' }}>
      <h2 style={{ margin: '2rem 0 1rem' }}>My Favourites</h2>

      {fromCache && <p className="cache-note">{copy.offlineNote}</p>}
      {pending && <small className="pending-note">Waiting to send</small>}

      {loading && <p>Loading favourites…</p>}

      {!loading && !auth.currentUser && (
        <p>Sign in to save favourites to your account and see them across devices.</p>
      )}

      {/* Empty state */}
      {!loading && auth.currentUser && total === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fff', borderRadius: '20px', marginTop: '2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>♡</div>
          <h3>No favourites added yet</h3>
          <p style={{ color: '#616e7c', margin: '0.5rem 0' }}>
            {copy.emptyTip}
          </p>
          <Link to="/" style={{
            display: 'inline-block',
            background: '#00685e',
            color: '#fff',
            padding: '0.75rem 2rem',
            borderRadius: '999px',
            fontWeight: '700',
            textDecoration: 'none',
            marginTop: '1rem'
          }}>
            Explore Vendors
          </Link>
        </div>
      )}

      {/* Controls */}
      {!loading && total > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ color: '#616e7c', fontSize: '0.9rem' }}>Total saved: {total}</span>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', background: '#edeff2', padding: '4px', borderRadius: '12px', marginBottom: '1rem' }}>
            <button
              type="button"
              style={{
                padding: '0.5rem 1.25rem',
                border: 'none',
                background: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                color: activeTab === 'all' ? '#00685e' : '#616e7c',
                transition: 'all 0.2s'
              }}
              onClick={() => setActiveTab('all')}
            >
              All ({total})
            </button>
            <button
              type="button"
              style={{
                padding: '0.5rem 1.25rem',
                border: 'none',
                background: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                color: activeTab === 'vendors' ? '#00685e' : '#616e7c',
                transition: 'all 0.2s'
              }}
              onClick={() => setActiveTab('vendors')}
            >
              Vendors ({vendors.length})
            </button>
            <button
              type="button"
              style={{
                padding: '0.5rem 1.25rem',
                border: 'none',
                background: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                color: activeTab === 'items' ? '#00685e' : '#616e7c',
                transition: 'all 0.2s'
              }}
              onClick={() => setActiveTab('items')}
            >
              Items ({items.length})
            </button>
          </div>

          {/* Search */}
          <input
            type="search"
            style={{
              flex: '1',
              maxWidth: '320px',
              padding: '0.65rem 1rem',
              border: '1px solid #c5cbd3',
              borderRadius: '999px',
              font: 'inherit',
              outline: 'none'
            }}
            placeholder="Search favourites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      {/* Vendors Section */}
      {activeTab !== 'items' && filteredVendors.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <h3 style={{ margin: '0.5rem 0', fontSize: '1.1rem', borderBottom: '1px solid #e4e7eb', paddingBottom: '0.3rem' }}>
            Favorite Vendors ({filteredVendors.length})
          </h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredVendors.map((v) => (
              <div key={v.id} style={getVendorCardStyles()}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#e6f2f0', color: '#00685e', display: 'grid', placeItems: 'center', fontSize: '1.6rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                  {(v.name || 'V').charAt(0)}
                </div>
                <h3 style={{ margin: '0.2rem 0', fontSize: '1rem' }}>{v.name}</h3>
                <p style={{ margin: '0.2rem 0', color: '#616e7c', fontSize: '0.85rem' }}>{v.location || 'No location'}</p>
                <p style={{ margin: '0.2rem 0', color: '#616e7c', fontSize: '0.85rem' }}>
                  Open: {v.openHours && typeof v.openHours === 'object'
                    ? [v.openHours.open, v.openHours.close].filter(Boolean).join(' - ') || 'N/A'
                    : (v.openHours || 'N/A')}
                </p>
                <button
                  type="button"
                  style={getFavBtnStyles(isFav(v.id, 'vendor'))}
                  onClick={() => toggleFav({ id: v.id, type: 'vendor' })}
                >
                  {isFav(v.id, 'vendor') ? '♥' : '♡'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Items Section */}
      {activeTab !== 'vendors' && filteredItems.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ margin: '0.5rem 0', fontSize: '1.1rem', borderBottom: '1px solid #e4e7eb', paddingBottom: '0.3rem' }}>
            Favorite Food Items ({filteredItems.length})
          </h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredItems.map((it) => {
              const vendorName = it.vendorName || 'Unknown vendor'
              return (
                <div key={it.id} style={getItemCardStyles()}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#e6f2f0', color: '#00685e', display: 'grid', placeItems: 'center', fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.3rem' }}>
                    {(it.name || 'I').charAt(0)}
                  </div>
                  <p style={{ margin: '0.1rem 0', fontSize: '0.85rem', color: '#616e7c' }}>{it.category || ''}</p>
                  <h3 style={{ margin: '0.2rem 0', fontSize: '0.95rem' }}>{it.name}</h3>
                  <p style={{ margin: '0.1rem 0', color: '#616e7c', fontSize: '0.8rem' }}>{vendorName}</p>
                  <p style={{ margin: '0.1rem 0', color: '#616e7c', fontSize: '0.85rem' }}>RM {Number(it.price || 0).toFixed(2)}</p>
                  <button
                    type="button"
                    style={getFavBtnStyles(isFav(it.id, 'item'))}
                    onClick={() => toggleFav({ id: it.id, type: 'item' })}
                  >
                    {isFav(it.id, 'item') ? '♥' : '♡'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* No results message */}
      {((activeTab === 'vendors' && filteredVendors.length === 0 && vendors.length > 0) ||
        (activeTab === 'items' && filteredItems.length === 0 && items.length > 0)) && (
          <div style={{ marginTop: '1rem', textAlign: 'center', color: '#616e7c' }}>
            No matching results found for "{searchTerm}".
          </div>
        )}
    </section>
  )
}

export default Favourites
