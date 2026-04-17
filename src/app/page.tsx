import { Clapperboard } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="p-6">
      <Clapperboard className="size-8 text-neutral-200" aria-hidden />
      <p className="mt-2 text-sm text-neutral-400">Kym & Co. AI Film Studio</p>
      <Link
        href="/studio"
        className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-amber-400/90 hover:text-amber-300"
      >
        Open Studio →
      </Link>
    </main>
  );
}