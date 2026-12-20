import SectionHeading from "./SectionHeading";

const REASONS = [
  { icon: "😊", title: "Your Smile", text: "The way your smile lights up my whole world and makes everything better." },
  { icon: "🤗", title: "Your Warmth", text: "Being close to you feels like home — safe, warm, and full of peace." },
  { icon: "🧠", title: "Your Mind", text: "The way you think, your kindness, and the beautiful way you see the world." },
  { icon: "💪", title: "Your Strength", text: "The incredible strength you show, even when things are difficult, inspires me." },
  { icon: "🎭", title: "Your Laugh", text: "The sound of your laugh is my favorite melody in the whole world." },
  { icon: "❤️", title: "Your Heart", text: "The kindness and love you show to everyone around you makes me love you more." },
];

export default function ReasonsSection({ settings = {} }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="A hundred little things" title={settings.reasonsTitle || `Why I Love You So Much, ${settings.siteName || "Soh Soh"}`} subtitle="These are just a few of the things that make you so special to me." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map((reason) => <article key={reason.title} className="reason-card p-6"><span className="mb-3 block text-4xl">{reason.icon}</span><h2 className="mb-2 text-xl font-bold">{reason.title}</h2><p className="leading-7 text-slate-600">{reason.text}</p></article>)}
      </div>
      <blockquote className="glass-card mx-auto mt-10 max-w-3xl p-7 text-center font-playfair text-xl italic">“I love you not only for what you are, but for what I am when I am with you.”<footer className="mt-4 font-sans text-sm not-italic text-slate-600">— Elizabeth Barrett Browning</footer></blockquote>
    </section>
  );
}
