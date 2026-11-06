import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/brand/logo";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
  image = "/demo/landing/moment.jpg",
  quote = "A social world with better manners.",
  quoteBy = "The Aster field notes",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  image?: string;
  quote?: string;
  quoteBy?: string;
}) {
  return (
    <main className="relative z-10 grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src={image}
          alt="A warm, quiet corner of everyday life"
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#18130e]/90 via-[#18130e]/20 to-[#18130e]/30" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-8">
          <Logo href="/" className="text-[#f8f1e4]" size="md" />
          <Link
            href="/"
            className="font-code text-[0.6rem] uppercase tracking-[0.16em] text-[#e9ddc9]/70 transition-colors hover:text-[#f8f1e4]"
          >
            Back to the front page
          </Link>
        </div>
        <figure className="absolute inset-x-0 bottom-0 p-8">
          <blockquote className="max-w-lg font-display text-[2.6rem] leading-[1.06] text-[#f8f1e4]">
            “{quote}”
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3 font-code text-[0.6rem] uppercase tracking-[0.18em] text-[#d9cbb7]">
            <span className="h-px w-8 bg-[#d9cbb7]/50" />
            {quoteBy}
          </figcaption>
        </figure>
      </div>

      <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between lg:hidden">
          <Logo href="/" size="sm" />
          <Link
            href="/"
            className="font-code text-[0.58rem] uppercase tracking-[0.14em] text-muted"
          >
            About Aster
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <p className="eyebrow mb-3">{eyebrow}</p>
          <h1 className="font-display text-[2.7rem] leading-[0.98] tracking-[-0.02em] text-ink sm:text-[3.1rem]">
            {title}
          </h1>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-muted">{footer}</div>
        </div>
        <p className="mx-auto w-full max-w-[420px] font-code text-[0.55rem] uppercase leading-relaxed tracking-[0.12em] text-faint">
          Aster local preview · {new Date().getFullYear()} · Your data stays on this
          machine until Supabase is connected.
        </p>
      </div>
    </main>
  );
}
