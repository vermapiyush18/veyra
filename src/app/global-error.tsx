'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#05060a', color: '#f5f7fa', fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: 24 }}>
        <div style={{ maxWidth: 520 }}>
          <p style={{ color: '#66b8ff', letterSpacing: '0.2em', fontSize: 12, textTransform: 'uppercase' }}>VEYRA STUDIO</p>
          <h1 style={{ fontSize: 32, fontWeight: 500, margin: '20px 0 12px' }}>The site could not be loaded.</h1>
          <p style={{ color: '#a9b0bd', lineHeight: 1.7 }}>Please refresh and try again.</p>
          <button onClick={reset} style={{ marginTop: 24, padding: '12px 24px', borderRadius: 999, border: '1px solid #66b8ff', background: 'transparent', color: '#f5f7fa', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
