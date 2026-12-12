import Link from "next/link";
import { ShieldCheck, Globe, Mail } from "lucide-react";

const FOOTER_SECTIONS = {
  ecosystem: [
    { name: "All Projects", href: "/projects" },
    { name: "AI Tools", href: "/ai-tools" },
    { name: "Android Apps", href: "/android-apps" },
    { name: "Windows Software", href: "/windows-software" },
    { name: "4K Wallpapers", href: "/wallpapers" },
    { name: "Premium Products", href: "/premium-products" },
  ],
  company: [
    { name: "Pricing & Plans", href: "/pricing" },
    { name: "About GY HUB", href: "/about" },
    { name: "Help Center", href: "/help" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact Us", href: "/contact" },
  ],
  legal: [
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Refund Policy", href: "/refund-policy" },
    { name: "Cookie Policy", href: "/cookie-policy" },
  ],
};

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.08] bg-[#111319]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5C451]/40 bg-[#151821]">
                <span className="text-base font-extrabold text-[#F5C451]">GY</span>
              </div>
              <span className="text-xl font-bold tracking-wider text-white">
                GY <span className="text-[#F5C451]">HUB</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9CA3AF]">
              <strong className="font-semibold text-white">
                Your Digital World. All in One Hub.
              </strong>{" "}
              Discover, download, and subscribe to next-generation AI tools, Windows
              utilities, Android apps, and watermark-free 4K digital art.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#151821] px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F5C451]" />
                Verified Digital Downloads
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#151821] px-3 py-1.5">
                <Globe className="h-3.5 w-3.5 text-[#F5C451]" />
                India & Global Access
              </span>
            </div>
          </div>

          {/* Ecosystem Links */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#F5C451] uppercase">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SECTIONS.ecosystem.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#9CA3AF] transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#F5C451] uppercase">
              Platform & Support
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SECTIONS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#9CA3AF] transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#F5C451] uppercase">
              Legal & Policies
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SECTIONS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#9CA3AF] transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-[#9CA3AF] sm:flex-row">
          <p>© 2026 GY HUB. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-[#F5C451]" />
            <span>support@gyhub.in</span>
          </div>
        </div>
      </div>
    </footer>
  );
}