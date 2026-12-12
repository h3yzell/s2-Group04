// Small components for the loading and error states of fetched data.
export function Loading({ label = 'menus' }) {
    return <p className="muted" role="status">Loading {label}…</p>
}
export function ErrorMessage({ label = 'menus', message, onRetry }) {
    return (
        <div className="card error" role="alert">
            <p>Could not load {label}. {message}</p>
            <button className="btn" onClick={onRetry}>Try again</button>
        </div>
    )
}
