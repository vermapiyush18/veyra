/**
 * The composition's typography, layered above the WebGL scene.
 *
 * The small signature wordmark sits directly beneath the sculpture, joined to
 * it by proximity and hairline rules; the headline follows with line-timed
 * reveals, then the supporting statement and description. Every reveal value
 * comes from CSS custom properties written by the animation loop.
 */
export function WelcomeTypography() {
  return (
    <div className="oe-hero">
      <p className="oe-signature" aria-hidden="true">
        <span className="oe-signature-line" />
        <span className="oe-signature-word">VEYRA STUDIO</span>
        <span className="oe-signature-line" />
      </p>

      <h1 className="oe-headline" aria-label="We engineer what comes next.">
        <span className="oe-headline-line oe-headline-line-1" aria-hidden="true">
          WE ENGINEER
        </span>
        <span className="oe-headline-line oe-headline-line-2" aria-hidden="true">
          WHAT COMES <em className="oe-headline-em">Next.</em>
        </span>
      </h1>

      <p className="oe-statement">
        Creative vision. Intelligent systems. Precision engineering.
      </p>
      <p className="oe-description">
        VEYRA STUDIO designs and engineers digital products, intelligent systems and immersive
        experiences.
      </p>
    </div>
  );
}
