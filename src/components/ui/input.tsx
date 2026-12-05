import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-xl border border-brand-purple/60 bg-brand-base/75 px-4 py-3 text-base text-white transition file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-brand-lavender/40 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/25 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-brand-coral md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
