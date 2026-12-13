import { ApertureMark } from '@/components/design/Aperture';

export default function Loading() {
  return (
    <section className="py-28 md:py-36" aria-busy="true" aria-label="Loading page">
      <div className="shell">
        <div className="flex items-center gap-4">
          <ApertureMark className="h-7 w-7 opacity-50" />
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mercury-500">Aligning signal</span>
        </div>
        <div className="mt-10 h-px w-full bg-[color:var(--line)]" />
        <div className="mt-10 animate-pulse">
          <div className="h-10 w-2/3 max-w-3xl rounded-[2px] bg-bone/[0.06]" />
          <div className="mt-5 h-3 w-full max-w-xl rounded-[2px] bg-bone/[0.04]" />
          <div className="mt-3 h-3 w-4/5 max-w-lg rounded-[2px] bg-bone/[0.04]" />
          <div className="mt-14 grid gap-px border border-[color:var(--line)] bg-[color:var(--line)] md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-56 bg-void" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
