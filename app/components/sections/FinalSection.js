export default function FinalSection({ settings = {} }) {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 sm:pb-20">
      <article className="glass-card p-7 text-center sm:p-12">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-rose-600">Always and forever</p>
        <h2 className="font-dancing text-4xl font-bold text-slate-900 sm:text-6xl">{settings.finalTitle || "So How Much Do I Love You, Soh Soh?"}</h2>
        <p className="my-5 text-5xl font-bold text-rose-600 sm:text-7xl">INFINITE 💕</p>
        <p className="mx-auto max-w-3xl text-lg leading-8 text-slate-700">{settings.finalText || "I love you more than words can express, more than numbers can count, more than time can measure."}</p>
        <p className="mt-7 text-3xl text-rose-500" aria-hidden="true">💖 💗 💝 💘 💞</p>
      </article>
    </section>
  );
}
