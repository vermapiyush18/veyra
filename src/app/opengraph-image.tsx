import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Veyra Studio by Jashan and Piyush — We engineer what comes next';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: 'linear-gradient(135deg, #101818 0%, #0B0F10 45%, #060808 100%)',
          color: '#F1ECE2',
          fontFamily: 'Arial, Helvetica, sans-serif',
          padding: '36px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background:
              'radial-gradient(circle at 50% 42%, rgba(32,184,154,0.28) 0%, rgba(32,184,154,0.10) 24%, rgba(32,184,154,0) 52%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 36,
            left: 36,
            right: 36,
            bottom: 36,
            border: '1px solid rgba(214,198,163,0.10)',
            display: 'flex',
          }}
        />
        <div style={{ position: 'absolute', top: 72, left: 72, fontSize: 14, letterSpacing: 8, color: '#D6C6A3', display: 'flex' }}>
          VEYRA STUDIO
        </div>
        <div style={{ position: 'absolute', top: 72, right: 72, fontSize: 12, letterSpacing: 5, color: '#9DA7A4', display: 'flex' }}>
          THE ORIGIN ENGINE
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 26 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ width: 0, height: 0, borderLeft: '46px solid transparent', borderRight: '10px solid transparent', borderTop: '150px solid #D6C6A3', marginRight: -10 }} />
            <div style={{ width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '46px solid transparent', borderTop: '150px solid #6F7A79', marginLeft: -10 }} />
          </div>
          <div style={{ width: 10, height: 18, background: '#62E0C6', marginTop: -50, marginBottom: 30, borderRadius: 2 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18 }}>
            <div style={{ width: 120, height: 1, background: 'rgba(214,198,163,0.35)', display: 'flex' }} />
            <div style={{ fontSize: 13, letterSpacing: 10, color: 'rgba(241,236,226,0.76)', display: 'flex' }}>VEYRA STUDIO</div>
            <div style={{ width: 120, height: 1, background: 'rgba(214,198,163,0.35)', display: 'flex' }} />
          </div>

          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: 2, lineHeight: 1.05, display: 'flex', color: '#F1ECE2' }}>
            WE ENGINEER
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 4 }}>
            <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: 2, lineHeight: 1.05, display: 'flex', color: '#F1ECE2' }}>
              WHAT COMES
            </div>
            <div style={{ fontSize: 76, color: '#DCEDEA', fontFamily: 'Georgia, Times New Roman, serif', fontStyle: 'italic', lineHeight: 1.05, display: 'flex' }}>
              Next.
            </div>
          </div>

          <div style={{ marginTop: 26, fontSize: 16, letterSpacing: 3, color: '#9DA7A4', display: 'flex' }}>
            CREATIVE VISION  ·  INTELLIGENT SYSTEMS  ·  PRECISION ENGINEERING
          </div>
        </div>

        <div style={{ position: 'absolute', left: 72, bottom: 58, fontSize: 11, letterSpacing: 4, color: 'rgba(157,167,164,0.72)', display: 'flex' }}>
          DIGITAL PRODUCTS · AI · IMMERSIVE EXPERIENCES
        </div>
        <div style={{ position: 'absolute', right: 72, bottom: 58, fontSize: 11, letterSpacing: 4, color: 'rgba(32,184,154,0.8)', display: 'flex' }}>
          VEYRA-STUDIO-PHI.VERCEL.APP
        </div>
      </div>
    ),
    { ...size },
  );
}
