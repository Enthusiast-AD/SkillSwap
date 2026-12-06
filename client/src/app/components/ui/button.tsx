import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

/**
 * Tactile Kobra-inspired button system:
 * Crisp inner top specular highlight, calibrated elevation, 140ms ease-out
 * press scale (0.97), single-line label discipline, and blur-masked loading.
 */
const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "font-medium tracking-[-0.01em] select-none cursor-pointer",
    "transition-[transform,box-shadow,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
    "active:scale-[0.97] active:translate-y-[0.5px]",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-[#2563EB] text-white border border-[#1D4ED8] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(37,99,235,0.24)] hover:bg-[#1D4ED8] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_rgba(37,99,235,0.30)]",
        surface:
          "bg-white text-[#0B1220] border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_4px_16px_rgba(11,18,32,0.14)] hover:bg-[#F8FAFF] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_8px_24px_rgba(11,18,32,0.18)]",
        ink:
          "bg-[#0B1220] text-white border border-[#0B1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_10px_rgba(11,18,32,0.18)] hover:bg-[#17223B] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_18px_rgba(11,18,32,0.22)]",
        destructive:
          "bg-destructive text-white border border-red-700/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(220,38,38,0.2)] hover:bg-red-700",
        outline:
          "border border-border bg-white text-foreground shadow-[0_1px_2px_rgba(11,18,32,0.04)] hover:bg-secondary/70 hover:border-slate-300",
        secondary:
          "bg-secondary text-secondary-foreground border border-blue-100 hover:bg-blue-100/70",
        ghost:
          "text-muted-foreground hover:bg-secondary hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-9 rounded-lg px-4 text-sm",
        sm: "h-8 rounded-lg gap-1.5 px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-[15px]",
        pill: "h-11 rounded-full px-6 text-sm",
        "pill-sm": "h-9 rounded-full px-4 text-sm",
        icon: "size-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      data-slot="button"
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      <span
        data-transitioning={loading ? "true" : undefined}
        className="t-blur-swap inline-flex items-center justify-center gap-2"
      >
        {children}
      </span>
    </button>
  );
}

export { Button, buttonVariants };
