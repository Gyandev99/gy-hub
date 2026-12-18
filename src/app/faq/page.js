export const metadata = {
  title: "FAQ | GY HUB",
  description: "Frequently asked questions about GY HUB.",
};

const FAQS = [
  {
    q: "Are wallpapers on GY HUB really watermark-free?",
    a: "Yes. Every wallpaper in our gallery is delivered clean and without any watermark.",
  },
  {
    q: "Can I choose the image format before downloading?",
    a: "Yes. You can select WEBP, PNG, or JPG directly next to the download button.",
  },
  {
    q: "How many wallpapers can I download for free each day?",
    a: "Free accounts can download up to 5 wallpapers per day. The limit resets automatically every day.",
  },
  {
    q: "When will Pro plans be available?",
    a: "Pro memberships are coming soon. Until then, you can enjoy all free wallpapers and tools.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Frequently Asked <span className="text-[#F5C451]">Questions</span>
        </h1>
        <div className="mt-8 space-y-4">
          {FAQS.map((item, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-[#111319] p-5">
              <h2 className="text-sm font-bold text-white">{item.q}</h2>
              <p className="mt-1.5 text-sm text-[#9CA3AF]">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}