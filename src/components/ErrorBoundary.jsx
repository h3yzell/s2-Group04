import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Uncaught UI error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <main className="container">
          <div className="card error" role="alert">
            <h2>Something went wrong</h2>
            <p className="muted">{this.state.error.message || 'An unexpected error occurred.'}</p>
            <button
              type="button"
              className="btn"
              onClick={() => window.location.assign('/')}
            >
              Reload app
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
