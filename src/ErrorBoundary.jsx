import React from 'react';

export class ErrorBoundary extends React.Component {
  state = { err: null };

  static getDerivedStateFromError(err) {
    return { err };
  }

  componentDidCatch(err, info) {
    console.error('MASAR render error', err, info);
  }

  render() {
    if (this.state.err) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            padding: 24,
            color: '#fecaca',
            background: '#1a0a0a',
            fontFamily: 'ui-monospace, monospace',
            fontSize: 13,
          }}
        >
          <h1 style={{ color: '#fff', marginBottom: 12, fontSize: 18 }}>MASAR failed to render</h1>
          <pre style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>
            {this.state.err?.stack || String(this.state.err)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
