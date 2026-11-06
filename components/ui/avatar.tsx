import Image from "next/image";
import { cn, initials } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
  ring?: boolean;
  orbit?: boolean;
  alt?: string;
};

export function Avatar({
  src,
  name,
  size = 40,
  className,
  ring = false,
  orbit = false,
  alt,
}: AvatarProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-soft font-medium text-gold",
        ring && "ring-2 ring-card outline outline-1 outline-line",
        orbit && "ring-2 ring-card outline-2 outline-vermilion",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.32) }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? `${name}'s profile photo`}
          width={size * 2}
          height={size * 2}
          sizes={`${size}px`}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="font-code tracking-wide">
          {initials(name)}
        </span>
      )}
    </span>
  );
}

export function AvatarStack({
  users,
  size = 24,
  max = 4,
  className,
}: {
  users: { id: string; name: string; avatar?: string | null }[];
  size?: number;
  max?: number;
  className?: string;
}) {
  const visible = users.slice(0, max);
  return (
    <span className={cn("flex items-center", className)}>
      {visible.map((user, index) => (
        <span
          key={user.id}
          className="-ml-2 first:ml-0 rounded-full ring-2 ring-card"
          style={{ zIndex: visible.length - index }}
        >
          <Avatar src={user.avatar} name={user.name} size={size} />
        </span>
      ))}
      {users.length > max ? (
        <span
          className="-ml-2 flex items-center justify-center rounded-full bg-surface font-code text-[0.58rem] text-muted ring-2 ring-card"
          style={{ width: size, height: size }}
        >
          +{users.length - max}
        </span>
      ) : null}
    </span>
  );
}
