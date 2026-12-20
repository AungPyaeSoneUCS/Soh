export default function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <header className="mx-auto mb-9 max-w-3xl text-center">
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-rose-600">{eyebrow}</p>}
      <h1 className="font-playfair text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
      {subtitle && <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">{subtitle}</p>}
    </header>
  );
}
