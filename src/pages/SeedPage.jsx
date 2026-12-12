import { useState } from 'react'
import { seedDemoData } from '../services/vendors.js'

function SeedPage() {
    const [message, setMessage] = useState('')
    const [seeding, setSeeding] = useState(false)

    async function handleSeed() {
        setSeeding(true)
        setMessage('Seeding…')
        try {
            const response = await fetch('/api/vendors.json')
            if (!response.ok) throw new Error(`Could not load demo data (HTTP ${response.status}).`)
            const vendors = await response.json()
            const added = await seedDemoData(vendors)
            setMessage(`Done. ${added} vendors written to Firestore, ${vendors.length - added} already there.`)
        } catch (error) {
            setMessage(`Failed to seed Firestore. ${error.message}`)
        } finally {
            setSeeding(false)
        }
    }

    return (
        <section className="card">
            <h2 className="section-title">Seed Firestore</h2>
            <button type="button" className="btn" onClick={handleSeed} disabled={seeding}>Load vendors data</button>
            {message && <p role="status">{message}</p>}
        </section>
    )
}

export default SeedPage
