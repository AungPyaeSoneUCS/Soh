import SectionHeading from "./SectionHeading";

export default function DatesSection({ settings = {} }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Days worth celebrating" title={settings.datesTitle || "Our Special Dates"} subtitle="Two birthdays, one very special story." />
      <div className="grid gap-5 sm:grid-cols-2">
        <article className="glass-card p-7 text-center"><span className="mb-3 block text-5xl">🎂</span><p className="text-sm font-bold uppercase tracking-widest text-rose-700">{settings.herBirthdayLabel || "Soh Soh’s Birthday"}</p><p className="mt-2 text-2xl font-semibold">{settings.herBirthdayText || "July 30, 2002"}</p><p className="mt-2 font-dancing text-2xl text-rose-700">{settings.heroNameLine || "Ei Wai Lwin Htet"}</p></article>
        <article className="glass-card p-7 text-center"><span className="mb-3 block text-5xl">🎉</span><p className="text-sm font-bold uppercase tracking-widest text-rose-700">{settings.myBirthdayLabel || "My Birthday"}</p><p className="mt-2 text-2xl font-semibold">{settings.myBirthdayText || "October 13, 2002"}</p><p className="mt-2 font-dancing text-2xl text-rose-700">{settings.loveLetterSign || "Aung Pyae Sone 💖"}</p></article>
      </div>
    </section>
  );
}
