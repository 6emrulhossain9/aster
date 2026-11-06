import { MobileNav } from "@/components/layout/mobile-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { getUnreadCounts } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireOnboardedUser();
  const counts = await getUnreadCounts(user.id);

  return (
    <>
      <Sidebar user={user} counts={counts} />
      <div className="relative z-10 min-h-dvh lg:pl-[248px]">
        <MobileTopBar
          user={user}
          unreadNotifications={counts.notifications}
        />
        <div className="mx-auto w-full max-w-[1220px] px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {children}
        </div>
      </div>
      <MobileNav
        handle={user.handle}
        avatar={user.avatar}
        messages={counts.messages}
      />
    </>
  );
}
