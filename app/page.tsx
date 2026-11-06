import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Feather,
  Orbit,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { enterDemoAction } from "@/lib/actions/auth";
import { getSessionUser } from "@/lib/session";

export default async function LandingPage() {
  const session = await getSessionUser();

  return (
    <main className="relative z-10 min-h-dvh overflow-x-hidden">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Logo href="/" size="md" />
        <nav className="hidden items-center gap-7 text-sm text-muted md:flex" aria-label="About Aster">
          <a href="#rhythm" className="transition-colors hover:text-ink">
            The rhythm
          </a>
          <a href="#rooms" className="transition-colors hover:text-ink">
            Rooms
          </a>
          <a href="#principles" className="transition-colors hover:text-ink">
            Principles
          </a>
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Link
              href="/home"
              className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-sm text-paper transition-opacity hover:opacity-90"
            >
              Open Aster
              <ArrowRight className="size-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden h-9 items-center rounded-full px-3.5 text-sm text-muted transition-colors hover:text-ink sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-sm text-paper transition-opacity hover:opacity-90"
              >
                Create account
                <ArrowRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="mx-auto grid max-w-[1280px] gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-12 lg:pb-28 lg:pt-16">
        <div className="animate-fade-up">
          <p className="mb-5 flex items-center gap-3 font-code text-[0.62rem] uppercase tracking-[0.18em] text-faint">
            <span className="h-px w-7 bg-vermilion" />
            A social world with better manners
          </p>
          <h1 className="max-w-[12ch] text-balance font-display text-[clamp(3.6rem,8vw,7rem)] leading-[0.88] tracking-[-0.035em] text-ink">
            Your people,{" "}
            <em className="text-vermilion">in orbit.</em>
          </h1>
          <p className="mt-7 max-w-lg text-pretty text-[1.02rem] leading-relaxed text-muted sm:text-lg">
            One warm place for the people you follow, the rooms you belong to, and the
            things worth remembering. Sharing, watching, talking, gathering — without
            the noise.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {session ? (
              <Link href="/home" className="inline-flex h-12 items-center gap-2 rounded-full bg-vermilion px-6 text-sm font-medium text-[#fffaf3] shadow-[0_10px_26px_-14px_rgba(200,69,39,0.7)] transition-colors hover:bg-vermilion-deep">
                Return to your feed
                <ArrowRight className="size-4" />
              </Link>
            ) : (
              <>
                <form action={enterDemoAction}>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-vermilion px-6 text-sm font-medium text-[#fffaf3] shadow-[0_10px_26px_-14px_rgba(200,69,39,0.7)] transition-colors hover:bg-vermilion-deep"
                  >
                    Step inside the preview
                    <ArrowRight className="size-4" />
                  </button>
                </form>
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
                >
                  Create your account
                </Link>
              </>
            )}
          </div>
          <p className="mt-5 font-code text-[0.58rem] uppercase tracking-[0.12em] text-faint">
            Local preview · 16+ · no email required to look around
          </p>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-line pt-5">
            {[
              ["08", "rooms to gather in"],
              ["24h", "until a Now fades"],
              ["0", "algorithmic outrage"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-2xl text-ink">{value}</p>
                <p className="mt-1 text-[0.7rem] leading-snug text-faint">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[550px] animate-fade-up [animation-delay:120ms]">
          <div className="absolute -left-6 top-16 hidden size-14 rounded-full border border-line-strong/70 sm:block" aria-hidden />
          <div className="absolute -right-5 -top-4 hidden rotate-12 rounded-full bg-gold-soft px-4 py-2 font-code text-[0.58rem] uppercase tracking-[0.12em] text-gold sm:block">
            Issue no. 01 · autumn
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card p-2 shadow-float">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.55rem]">
              <Image
                src="/demo/landing/hero.jpg"
                alt="Morning light falling across a table in a warm kitchen"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d1711]/55 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                <p className="max-w-[13rem] font-display text-[1.5rem] leading-[1.05] text-[#fffaf1]">
                  The best parts of the internet were always people.
                </p>
                <span className="shrink-0 rounded-full bg-[#fffaf1]/15 px-2.5 py-1 font-code text-[0.55rem] uppercase tracking-[0.12em] text-[#fffaf1] backdrop-blur">
                  Est. 2026
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-8 -left-3 w-[270px] rounded-2xl border border-line bg-card p-3.5 shadow-float sm:-left-10 sm:w-[300px]">
            <div className="flex items-start gap-2.5">
              <Avatar src="/demo/avatars/maya.jpg" name="Maya Chen" size={34} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-ink">Maya Chen</span>
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-vermilion opacity-50" />
                    <span className="relative size-1.5 rounded-full bg-vermilion" />
                  </span>
                </div>
                <p className="mt-0.5 font-code text-[0.53rem] uppercase tracking-[0.1em] text-faint">
                  Now · free for a coffee walk
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 border-t border-line pt-2.5">
                  <span className="size-5 rounded-full bg-[#dfe6f7]" />
                  <span className="size-5 rounded-full bg-[#f0e3c9]" />
                  <span className="size-5 rounded-full bg-[#e0e8df]" />
                  <span className="ml-1 text-[0.63rem] text-muted">3 friends are around</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="rhythm" className="border-y border-line bg-surface/55">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Three ways to be together</p>
              <h2 className="mt-3 max-w-[16ch] font-display text-[2.7rem] leading-[0.98] text-ink sm:text-5xl">
                A slower rhythm, without the empty room.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Aster combines the useful parts of a social network into one considered
              place — then removes the parts that make you feel worse.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Orbit,
                number: "01",
                title: "Orbit",
                body: "A closer circle inside your followers. The people you want to hear from first, without making everyone else feel shut out.",
                tone: "text-vermilion",
              },
              {
                icon: Radio,
                number: "02",
                title: "Now",
                body: "A tiny status that fades in hours. Say you're free for a walk, heads-down on a project, or at the good café. Presence, not permanence.",
                tone: "text-cobalt",
              },
              {
                icon: Users,
                number: "03",
                title: "Rooms",
                body: "Communities with the intimacy of a forum and the ease of a feed. Threads for the long conversation, posts for the passing thought.",
                tone: "text-sage",
              },
            ].map((feature) => (
              <article
                key={feature.title}
                className="group rounded-3xl border border-line bg-card p-6 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-line-strong"
              >
                <div className="flex items-start justify-between">
                  <feature.icon className={`size-6 ${feature.tone}`} strokeWidth={1.6} />
                  <span className="font-code text-[0.6rem] tracking-[0.12em] text-faint">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-10 font-display text-3xl text-ink">{feature.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="rooms" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Everything in one orbit</p>
            <h2 className="mt-3 max-w-[13ch] font-display text-[3rem] leading-[0.92] text-ink sm:text-[4rem]">
              A feed you can <em className="text-vermilion">finish.</em>
            </h2>
            <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-muted">
              Stories that don&apos;t count down. Reels you can stop watching. Posts
              from people, not a recommendation engine having a bad day. When you
              reach the end, the page says so.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
              {[
                ["Close friends", "Orbit posts stay between you and the people you chose."],
                ["Real conversations", "DMs with message requests, receipts, and no read-receipt theatre."],
                ["Better rooms", "Forums, rules, moderators, and a feed that belongs to the community."],
                ["Your work", "A studio that explains what happened, without chasing you for more."],
              ].map(([title, body]) => (
                <div key={title} className="border-t border-line pt-3">
                  <h3 className="text-sm font-medium text-ink">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] border border-line">
                <Image src="/demo/posts/desk.jpg" alt="A quiet writing desk in afternoon light" fill sizes="25vw" className="object-cover" />
              </div>
              <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[1.6rem] border border-line">
                <Image src="/demo/posts/cups.jpg" alt="Five handmade ceramic cups" fill sizes="25vw" className="object-cover" />
              </div>
            </div>
            <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl border border-line bg-card/95 p-4 shadow-float backdrop-blur sm:inset-x-12">
              <p className="eyebrow">From the feed</p>
              <p className="mt-2 font-display text-[1.35rem] leading-tight text-ink">
                “The best interfaces feel like they were made by someone who cared.”
              </p>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <Avatar src="/demo/avatars/maya.jpg" name="Maya Chen" size={26} />
                <span className="text-[0.7rem] text-muted">Maya Chen · 45m</span>
                <span className="ml-auto flex items-center gap-1 font-code text-[0.55rem] uppercase tracking-[0.1em] text-vermilion">
                  <Feather className="size-3" /> craft
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="principles" className="border-y border-line bg-[#241f18] text-[#f7f0e3]">
        <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-12 lg:py-24">
          <div>
            <p className="font-code text-[0.6rem] uppercase tracking-[0.18em] text-[#c5b7a3]">
              What we won&apos;t build
            </p>
            <h2 className="mt-4 max-w-[14ch] font-display text-[2.9rem] leading-[0.96] sm:text-5xl">
              Attention is not a business model.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#c5b7a3]">
              Aster is designed around the things social software is good at — keeping
              up, making together, being a person online — and deliberately not around
              the things it is bad at.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              [ShieldCheck, "Private by default", "Message requests, per-post visibility, and a close-friends circle that means something."],
              [Feather, "No engagement traps", "No streaks, no public likes leaderboard, no push notification begging you to come back."],
              [Compass, "Portable identity", "Your profile, posts, and bookmarks are yours. Export is a first-class feature, not a hostage negotiation."],
              [Orbit, "Small is a feature", "A feed that runs out is a feed that respects your time. There is life after the last post."],
            ].map(([Icon, title, body]) => {
              const FeatureIcon = Icon as typeof Feather;
              return (
                <div key={String(title)} className="rounded-2xl border border-white/12 bg-white/[0.035] p-5">
                  <FeatureIcon className="size-5 text-[#e6a184]" strokeWidth={1.6} />
                  <h3 className="mt-5 font-display text-2xl">{String(title)}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#bfb19e]">{String(body)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-surface px-6 py-16 text-center sm:px-12">
          <div className="absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/70" aria-hidden />
          <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/40" aria-hidden />
          <div className="relative">
            <p className="eyebrow">The door is open</p>
            <h2 className="mx-auto mt-4 max-w-[17ch] text-balance font-display text-[3rem] leading-[0.94] text-ink sm:text-[4rem]">
              Come find your <em className="text-vermilion">people.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
              The preview is full of real conversations, small rooms, and eight
              communities to wander through. No email, no setup, no algorithm.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <form action={enterDemoAction}>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-vermilion px-6 text-sm font-medium text-[#fffaf3] transition-colors hover:bg-vermilion-deep"
                >
                  Step inside
                  <ArrowRight className="size-4" />
                </button>
              </form>
              <Link
                href="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                Make it yours
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <div className="flex items-center gap-4">
            <Logo href="/" size="sm" />
            <span className="hidden font-code text-[0.55rem] uppercase tracking-[0.12em] text-faint sm:block">
              Your people, in orbit.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
            <a href="#rhythm" className="hover:text-ink">The rhythm</a>
            <a href="#principles" className="hover:text-ink">Principles</a>
            <Link href="/login" className="hover:text-ink">Sign in</Link>
            <Link href="/signup" className="hover:text-ink">Create account</Link>
            <span className="font-code text-[0.55rem] uppercase tracking-[0.1em] text-faint">© 2026 Aster</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
