import { BaseAtmosphere } from './BaseAtmosphere';
import { OrbitalSystem } from './OrbitalSystem';
import { WaveLayer } from './WaveLayer';

type Props = {
  /** 'hero' = stronger motion/glow. 'page' = calmer for content pages. */
  variant?: 'hero' | 'page';
  /** Use fixed positioning for full-viewport backgrounds. */
  fixed?: boolean;
  className?: string;
};

/**
 * Procedural Nocturne Spectrum atmosphere.
 * Layers: charcoal base -> radial light fields -> SVG waves -> orbitals -> grain.
 * Purely decorative (aria-hidden, no pointer events).
 */
export function AtmosphericBackground({ variant = 'page', fixed = false, className = '' }: Props) {
  return (
    <div
      className={`ha-atmosphere ha-atmosphere-${variant} ${fixed ? 'ha-fixed' : ''} ${className}`.trim()}
      aria-hidden
    >
      <BaseAtmosphere />
      <WaveLayer />
      <OrbitalSystem />
      <div className="ha-vignette" />
      <div className="ha-grain" />
    </div>
  );
}
