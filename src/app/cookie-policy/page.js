export const metadata = {
  title: "Cookie Policy | GY HUB",
  description: "How GY HUB uses cookies and local storage.",
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Cookie <span className="text-[#F5C451]">Policy</span>
        </h1>
        <p className="mt-2 text-xs text-[#9CA3AF]">Last updated: December 17, 2026</p>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#9CA3AF]">
          <p>
            GY HUB uses essential cookies to keep you signed in and protect your account.
            We may also use browser local storage to remember simple preferences (such as
            daily usage counts for free tools).
          </p>
          <p>
            In the future, third-party ad partners such as Google AdSense may use cookies
            to serve relevant advertisements. You can disable or clear cookies anytime in
            your browser settings.
          </p>
        </div>
      </div>
    </div>
  );
}