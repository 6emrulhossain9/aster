import { RightRail } from "@/components/layout/right-rail";
import { requireUser } from "@/lib/session";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="mx-auto w-full min-w-0 max-w-[720px] xl:mx-0">
        {children}
      </div>
      <RightRail viewerId={user.id} />
    </div>
  );
}
