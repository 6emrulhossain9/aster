"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(200,69,39,0.08),transparent_35%)]" />
      <div className="relative max-w-md">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-vermilion/25 bg-vermilion-soft text-vermilion">
          <AlertTriangle className="size-6" />
        </span>
        <p className="mt-5 font-code text-[0.6rem] uppercase tracking-[0.16em] text-faint">
          Something came loose
        </p>
        <h1 className="mt-2 font-display text-[2.6rem] leading-none text-ink">
          A page fell out of the book.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This is our fault, not yours. Try again; if it keeps happening, the local
          preview store may need a fresh start.
        </p>
        {error.digest ? (
          <p className="mt-3 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
            reference {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button type="button" onClick={reset}>
            <RotateCcw className="size-4" /> Try again
          </Button>
          <Button asChild variant="soft">
            <Link href="/home">
              <Home className="size-4" /> Back home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
