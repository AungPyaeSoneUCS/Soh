import SectionHeading from "./SectionHeading";

export default function LetterSection({ settings = {} }) {
  const letterBody = settings.loveLetterBody || "From the moment you came into my life, everything started to feel more beautiful. Your smile lights up my world, and your laugh is the sweetest melody I know. Thank you for being you and making my world brighter.";
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="A note from my heart" title={settings.loveLetterTitle || "A Love Letter For Soh Soh 💌"} />
      <article className="glass-card p-6 sm:p-10">
        <p className="mb-6 text-center text-4xl">💕</p>
        <p className="mb-5 font-playfair text-xl italic text-rose-800">{settings.loveLetterGreeting || "My Dearest Soh Soh,"}</p>
        <div className="space-y-5 text-base leading-8 text-slate-700 sm:text-lg">{letterBody.split(/\n\n+/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
        <p className="mt-7 text-slate-700">With all my love, now and forever,</p>
        <p className="mt-2 font-dancing text-3xl text-rose-700">{settings.loveLetterSign || "Aung Pyae Sone 💖"}</p>
      </article>
    </section>
  );
}
