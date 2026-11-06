import Link from "next/link";
import { Compass, Home, SearchX } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(200,69,39,0.07),transparent_35%)]" />
      <div className="relative">
        <Logo size="md" />
        <div className="mt-10 flex justify-center">
          <span className="flex size-14 items-center justify-center rounded-full border border-line bg-card text-vermilion shadow-card">
            <SearchX className="size-6" />
          </span>
        </div>
        <p className="mt-5 font-code text-[0.6rem] uppercase tracking-[0.16em] text-faint">
          404 · lost in the margins
        </p>
        <h1 className="mt-2 font-display text-[2.8rem] leading-none text-ink sm:text-[3.4rem]">
          This corner doesn&apos;t exist.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          The page may have moved, expired, or never been here at all. Nothing is
          broken that a little wandering can&apos;t mend.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button asChild>
            <Link href="/home">
              <Home className="size-4" /> Back home
            </Link>
          </Button>
          <Button asChild variant="soft">
            <Link href="/explore">
              <Compass className="size-4" /> Explore Aster
            </Link>
          </Button>
        </div>
        <p className="mt-8 font-display text-2xl text-faint">✳</p>
      </div>
    </main>
  );
}
