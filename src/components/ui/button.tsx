import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // The brand gradient, for the one main action on a screen
        default:
          "bg-brand-cta font-bold text-white hover:-translate-y-px hover:shadow-cta hover:brightness-110 active:translate-y-0 active:scale-[0.99]",
        // Warm gradient for moving on to the next match
        next: "bg-brand-next font-bold text-brand-base hover:-translate-y-px hover:shadow-next hover:brightness-105 active:translate-y-0",
        destructive:
          "bg-brand-coral font-bold text-white shadow-lg hover:brightness-110",
        outline:
          "border border-brand-purple/60 bg-brand-base/70 text-brand-lavender hover:border-brand-orange hover:text-white",
        secondary:
          "border border-brand-purple/60 bg-brand-violet/80 text-brand-lavender hover:bg-brand-purple/60 hover:text-white",
        ghost: "text-brand-lavender hover:bg-brand-purple/30 hover:text-white",
        link: "font-medium text-brand-orange underline-offset-4 hover:text-brand-yellow hover:underline",
        // Microphone and camera toggles
        control: "bg-brand-violet text-white hover:bg-brand-purple",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 px-3",
        lg: "h-14 rounded-2xl px-8 text-base font-extrabold [&_svg]:size-5",
        icon: "h-11 w-11 [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
