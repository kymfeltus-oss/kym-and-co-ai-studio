import type { ReactNode } from "react";

import { StudioNav } from "@/components/studio/studio-nav";

export const dynamic = "force-dynamic";

export default function StudioLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <StudioNav />
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-6 sm:pt-6">{children}</main>
    </div>
  );
}
