'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#050607',
          color: '#EDE8DF',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <p style={{ color: '#DD7A47', letterSpacing: '0.2em', fontSize: 11, textTransform: 'uppercase' }}>
            VEYRA STUDIO
          </p>
          <h1 style={{ fontSize: 34, fontWeight: 500, letterSpacing: '-0.03em', margin: '20px 0 12px' }}>
            The site could not be loaded.
          </h1>
          <p style={{ color: '#9BA3AC', lineHeight: 1.7 }}>Please refresh and try again.</p>
          <button
            onClick={reset}
            style={{
              marginTop: 28,
              padding: '12px 24px',
              borderRadius: 2,
              border: '1px solid #EDE8DF',
              background: '#EDE8DF',
              color: '#050607',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
