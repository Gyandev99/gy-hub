export const metadata = {
  title: "About GY HUB | Digital Tools & 4K Wallpapers",
  description: "Learn more about GY HUB and the GyDev ecosystem.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          About <span className="text-[#F5C451]">GY HUB</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
          GY HUB is a digital platform built by <strong className="text-white">GyDev</strong> to
          bring useful AI tools, Windows desktop utilities, Android apps, and watermark-free
          4K &amp; 8K wallpapers together in one place.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
          Our goal is simple: build fast, clean, and practical tools that help creators,
          students, and everyday users get more done without clutter or fake downloads.
        </p>
      </div>
    </div>
  );
}