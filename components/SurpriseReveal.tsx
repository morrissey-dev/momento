/* eslint-disable @next/next/no-img-element -- Preview uses local object URLs and recipients use public Supabase image URLs. */

type RevealMemory = { id: string; image_url: string; caption: string | null };

type SurpriseRevealProps = {
  occasion: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: string;
  imageUrl: string | null;
  imageAlt?: string;
  memories: RevealMemory[];
  onShowGreeting?: () => void;
  musicUrl?: string | null;
};

const themeStyles: Record<string, { background: string; accent: string }> = {
  rose: { background: "from-rose-50 via-orange-50 to-amber-50", accent: "text-rose-800" },
  sunset: { background: "from-orange-50 via-rose-50 to-amber-50", accent: "text-orange-800" },
  lavender: { background: "from-violet-50 via-rose-50 to-amber-50", accent: "text-violet-800" },
  midnight: { background: "from-slate-100 via-sky-50 to-rose-50", accent: "text-slate-800" },
  golden: { background: "from-amber-50 via-yellow-50 to-orange-50", accent: "text-amber-900" },
};

export default function SurpriseReveal({
  occasion,
  recipientName,
  senderName,
  message,
  theme,
  imageUrl,
  imageAlt,
  memories,
  onShowGreeting,
  musicUrl,
}: SurpriseRevealProps) {
  const selectedTheme = themeStyles[theme] || themeStyles.rose;
  const isBirthday = occasion.trim().toLowerCase() === "birthday";
  const readableName = recipientName.trim() || "there";
  const selectedMemory = memories.find((memory) => memory.image_url === imageUrl);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <section
        aria-labelledby="reveal-title"
        className={`moment-reveal relative isolate overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br ${selectedTheme.background} text-stone-900 shadow-[0_24px_80px_rgba(115,73,58,0.18)]`}
      >
        {imageUrl && <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-6 h-[70%] w-[95%] scale-105 object-cover opacity-25 blur-[5px] sm:-right-16 sm:-top-12 sm:h-[115%] sm:w-[72%] sm:opacity-30"
          style={{ maskImage: "linear-gradient(90deg, transparent 0%, black 38%)" }}
        />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_12%,rgba(255,255,255,0.75),transparent_42%),linear-gradient(90deg,rgba(255,250,246,0.9),rgba(255,250,246,0.42))]" />
        <div className={`relative z-10 grid min-h-[72vh] items-center gap-7 p-5 sm:gap-10 sm:p-9 lg:gap-12 lg:p-14 ${imageUrl ? "lg:grid-cols-[0.9fr_1.1fr]" : "grid-cols-1"}`}>
          {imageUrl && <figure className="relative mx-auto w-full max-w-md lg:mx-0">
            <div aria-hidden="true" className="absolute -inset-3 -rotate-3 rounded-[2rem] bg-white/55 shadow-xl blur-sm" />
            <img
              src={imageUrl}
              alt={imageAlt || `Photo chosen for ${readableName}`}
              className="relative aspect-[4/5] max-h-[68vh] w-full rounded-[1.6rem] border-[5px] border-white object-cover object-center shadow-[0_20px_55px_rgba(69,45,38,0.28)] sm:border-[8px]"
            />
            {selectedMemory?.caption?.trim() && <figcaption className="relative mt-3 text-center text-sm font-medium text-stone-700">{selectedMemory.caption.trim()}</figcaption>}
          </figure>}

          <div className={`relative rounded-3xl border border-white/75 bg-white/75 p-6 shadow-xl backdrop-blur-md sm:p-9 ${imageUrl ? "lg:-ml-6" : "mx-auto w-full max-w-3xl text-center"}`}>
            <span aria-hidden="true" className={`mb-4 inline-block text-3xl ${selectedTheme.accent}`}>✦</span>
            <p className={`text-xs font-bold uppercase tracking-[0.3em] ${selectedTheme.accent}`}>{occasion || "A special moment"}</p>
            <h1 id="reveal-title" className="mt-3 text-4xl font-black leading-[1.06] tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
              {isBirthday ? <>Happy birthday,<br className="hidden sm:block" /> <span className="font-serif font-bold italic text-rose-800">{readableName}!</span></> : <>A special {occasion.toLowerCase()} surprise for <span className="font-serif font-bold italic text-rose-800">{readableName}</span></>}
            </h1>
            <p className="mt-5 text-base font-medium leading-7 text-stone-700 sm:text-lg">A moment made especially for you.</p>

            <div className="mt-7 rounded-2xl border border-rose-200/80 bg-white/80 p-5 text-left sm:p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-stone-600">A message for you</h2>
              <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-stone-800 sm:text-lg">{message.trim() || "A special message was created just for you."}</p>
              {senderName.trim() && <p className="mt-4 font-semibold text-stone-800">With love, <span className="font-serif text-xl italic text-rose-800">{senderName.trim()}</span></p>}
              {musicUrl && <a href={musicUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-full border border-stone-400 px-4 py-2 text-sm font-semibold text-stone-800 underline-offset-4 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-700">Open your music link<span className="sr-only"> (opens in a new tab)</span></a>}
            </div>
            {onShowGreeting && <button type="button" onClick={onShowGreeting} className="mt-6 rounded-full border border-stone-500 px-5 py-3 font-semibold text-stone-800 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-700">Show greeting again</button>}
          </div>
        </div>
      </section>

      {memories.length > 0 && <section aria-labelledby="memories-title" className="mt-8 rounded-3xl border border-white/80 bg-white/85 p-5 shadow-lg sm:p-8">
        <h2 id="memories-title" className="text-center font-serif text-3xl font-bold text-stone-900">Little moments together</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {memories.map((memory, index) => <figure key={memory.id} className="overflow-hidden rounded-2xl border border-rose-100 bg-[#fffaf7] shadow-sm">
            <img src={memory.image_url} alt={memory.caption?.trim() || `Memory ${index + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
            {memory.caption?.trim() && <figcaption className="px-4 py-3 text-sm leading-6 text-stone-700">{memory.caption.trim()}</figcaption>}
          </figure>)}
        </div>
      </section>}
    </div>
  );
}
