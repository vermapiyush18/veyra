/**
 * Bottom area: minimal technical brand details, a subtle scroll indicator and
 * a small refined status. Click/touch targets are intentionally absent here —
 * the native-scroll runway and the Skip/Enter control handle progression.
 */
export function WelcomeFooter({ authenticated }: { authenticated: boolean }) {
  return (
    <footer className="oe-bottombar">
      <div className="oe-bottom-left">
        <span className="oe-bottom-brand">VEYRA STUDIO</span>
        <span className="oe-bottom-detail">Engine 01 / Obsidian</span>
      </div>

      <div className="oe-scrollcue" aria-hidden="true">
        <span className="oe-scrollcue-rail">
          <i className="oe-scrollcue-dot" />
        </span>
        <span className="oe-scrollcue-label">Scroll to open</span>
      </div>

      <div className="oe-bottom-right">
        <span className="oe-status">
          <i className={authenticated ? 'is-verified' : 'is-private'} />
          {authenticated ? 'Session verified' : 'Private gateway'}
        </span>
        <span className="oe-bottom-detail">Emerald / Graphite / Champagne</span>
      </div>
    </footer>
  );
}
