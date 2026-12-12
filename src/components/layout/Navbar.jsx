import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import NavbarClient from "./NavbarClient";

async function NavbarWithUser() {
  const user = await getCurrentUser();
  return <NavbarClient user={user} />;
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#08090C]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5C451]/40 bg-gradient-to-br from-[#F5C451]/20 via-[#151821] to-[#08090C]">
            <span className="text-base font-extrabold tracking-tight text-[#F5C451]">
              GY
            </span>
          </div>
          <span className="text-lg font-bold tracking-wider text-white">
            GY <span className="text-[#F5C451]">HUB</span>
          </span>
        </Link>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarWithUser />
    </Suspense>
  );
}