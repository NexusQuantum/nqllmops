import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

function Avatar({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="avatar"
      className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-lg", className)}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center bg-muted text-[14px] font-semibold leading-none text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback };
