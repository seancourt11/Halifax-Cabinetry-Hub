import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        hero: "bg-primary text-primary-foreground font-semibold uppercase tracking-[0.16em] text-xs shadow-[var(--shadow-soft)] hover:bg-primary/90 hover:-translate-y-0.5 transition-all",
        heroLight: "bg-background text-foreground font-semibold uppercase tracking-[0.16em] text-xs shadow-[var(--shadow-soft)] hover:bg-background/90 hover:-translate-y-0.5 transition-all",
        heroOutline:
          "border border-[oklch(1_0_0/0.55)] bg-transparent text-[oklch(0.99_0_0)] font-semibold uppercase tracking-[0.16em] text-xs backdrop-blur-sm hover:bg-[oklch(1_0_0/0.12)]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-md px-8 text-base tracking-wide",
        // Full-width form submits use this size. nowrap plus px-10 made the
        // button's min-content wider than a phone, and the parent grid track
        // grew to match, so the page scrolled sideways.
        xl: "h-auto min-h-14 min-w-0 whitespace-normal rounded-md px-4 text-center text-base tracking-wide sm:px-10",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
