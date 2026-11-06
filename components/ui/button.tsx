import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[color,background-color,border-color,transform,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion disabled:pointer-events-none disabled:opacity-45 active:translate-y-px",
  {
    variants: {
      variant: {
        primary:
          "bg-vermilion text-[#fffaf3] shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_8px_20px_-12px_rgba(200,69,39,0.65)] hover:bg-vermilion-deep",
        ink: "bg-ink text-paper hover:bg-ink/90",
        outline:
          "border border-line-strong bg-transparent text-ink hover:border-ink hover:bg-surface",
        soft: "bg-surface text-ink border border-line hover:border-line-strong hover:bg-card",
        ghost: "text-muted hover:bg-surface hover:text-ink",
        link: "rounded-none p-0 text-cobalt underline decoration-cobalt/35 underline-offset-4 hover:decoration-cobalt",
        danger:
          "bg-vermilion-soft text-vermilion-deep hover:bg-vermilion/20",
      },
      size: {
        sm: "h-8 px-3.5 text-[0.8rem]",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-6 text-[0.95rem]",
        icon: "size-9 rounded-full",
        iconSm: "size-8 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
