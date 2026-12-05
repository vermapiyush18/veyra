export default function Loading() {
  return (
    <section className="py-24 md:py-32" aria-busy="true" aria-label="Loading page">
      <div className="shell animate-pulse">
        <div className="h-3 w-32 rounded bg-white/10" />
        <div className="mt-8 h-12 w-2/3 max-w-3xl rounded bg-white/10" />
        <div className="mt-6 h-4 w-full max-w-2xl rounded bg-white/[0.06]" />
        <div className="mt-4 h-4 w-5/6 max-w-xl rounded bg-white/[0.06]" />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-64 rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
          ))}
        </div>
      </div>
    </section>
  );
}
