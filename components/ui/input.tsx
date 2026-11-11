import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "h-11 w-full rounded-xl border border-transparent bg-surface px-3.5 text-sm text-ink placeholder:text-faint transition-[background-color,box-shadow] focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20 disabled:cursor-not-allowed disabled:opacity-60",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full resize-none rounded-xl border border-transparent bg-surface px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-faint transition-[background-color,box-shadow] focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20 disabled:cursor-not-allowed disabled:opacity-60",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-[0.8rem] font-medium text-ink"
        >
          {label}
        </label>
        {hint ? <span className="text-xs text-faint">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p className="text-xs text-vermilion" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
