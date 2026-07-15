import React from 'react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '2.5rem',
          textAlign: 'center',
          background: 'rgba(239,68,68,0.08)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRadius: '16px',
          border: '1px solid rgba(239,68,68,0.25)',
          margin: '1rem',
          boxShadow: '0 0 30px rgba(239,68,68,0.08), 0 8px 32px rgba(0,0,0,0.3)',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem auto',
            boxShadow: '0 0 20px rgba(239,68,68,0.1)',
          }}>
            <AlertTriangle
              size={32}
              color="#f87171"
              style={{ filter: 'drop-shadow(0 0 6px rgba(248,113,113,0.4))' }}
            />
          </div>
          <h2 style={{
            color: '#fca5a5',
            marginBottom: '0.5rem',
            fontSize: '1.15rem',
            fontWeight: '600',
            letterSpacing: '0.02em',
          }}>
            Something went wrong displaying this result — try again
          </h2>
          <p style={{
            color: '#94a3b8',
            fontSize: '0.875rem',
            marginBottom: '1.25rem',
          }}>
            An unexpected error occurred in this component.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            style={{
              padding: '0.6rem 1.5rem',
              background: 'rgba(239,68,68,0.15)',
              color: '#f87171',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '10px',
              cursor: 'pointer',
              marginTop: '0.5rem',
              fontSize: '0.95rem',
              fontWeight: '600',
              letterSpacing: '0.03em',
              boxShadow: '0 0 15px rgba(239,68,68,0.1)',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(239,68,68,0.25)';
              e.currentTarget.style.boxShadow = '0 0 25px rgba(239,68,68,0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
              e.currentTarget.style.boxShadow = '0 0 15px rgba(239,68,68,0.1)';
            }}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
