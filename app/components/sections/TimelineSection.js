import SectionHeading from "./SectionHeading";

const CHAPTERS = [
  { title: "The Day I Met You", text: "The day you came into my life, my world became brighter, warmer, and more beautiful." },
  { title: "Falling For You", text: "I fell in love with your smile, your heart, and everything that makes you Soh Soh." },
  { title: "Every Day With You", text: "Every day my love grows deeper, stronger, and more infinite. You are my today, my tomorrow, and my forever." },
];

export default function TimelineSection({ settings = {} }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Our story so far" title={settings.timelineTitle || "Our Story 💕"} subtitle={settings.timelineSubtitle || "Every chapter of us is my favorite."} />
      <ol className="relative space-y-5 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-px before:bg-rose-200 sm:before:left-6">
        {CHAPTERS.map((chapter, index) => <li key={chapter.title} className="relative pl-14 sm:pl-16"><span className="absolute left-2 top-7 grid h-7 w-7 place-items-center rounded-full border-4 border-rose-100 bg-rose-500 text-xs font-bold text-white">{index + 1}</span><article className="glass-card p-5 sm:p-6"><h2 className="mb-2 text-xl font-bold">{chapter.title}</h2><p className="leading-7 text-slate-600">{chapter.text}</p></article></li>)}
      </ol>
    </section>
  );
}
