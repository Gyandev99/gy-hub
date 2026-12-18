import Link from "next/link";

export const metadata = {
  title: "Help Center | GY HUB",
  description: "Get help with downloads, accounts, and tools on GY HUB.",
};

export default function HelpCenterPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Help <span className="text-[#F5C451]">Center</span>
        </h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          Need assistance with GY HUB? Here are the quickest ways to solve common issues.
        </p>

        <div className="mt-8 space-y-5 text-sm text-[#E5E7EB]">
          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <h2 className="font-bold text-white">Wallpaper Downloads</h2>
            <p className="mt-1 text-[#9CA3AF]">
              Sign in to download free wallpapers in WEBP, PNG, or JPG format. Free accounts
              include up to 5 wallpaper downloads per day.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <h2 className="font-bold text-white">Apps &amp; Software</h2>
            <p className="mt-1 text-[#9CA3AF]">
              Android apps will link directly to Google Play once released, and Windows tools
              can be downloaded safely from the Software section.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <h2 className="font-bold text-white">Still Stuck?</h2>
            <p className="mt-1 text-[#9CA3AF]">
              Check our{" "}
              <Link href="/faq" className="font-semibold text-[#F5C451] hover:underline">
                FAQ
              </Link>{" "}
              or email us at{" "}
              <a
                href="mailto:gydev.support@gmail.com"
                className="font-semibold text-[#F5C451] hover:underline"
              >
                gydev.support@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}