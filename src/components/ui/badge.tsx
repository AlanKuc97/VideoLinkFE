import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-brand-magenta/60 bg-brand-magenta/25 text-brand-pink",
        secondary:
          "border-brand-magenta/60 bg-brand-violet font-semibold text-brand-lavender",
        // Highlights on top of video, such as shared interests
        accent: "border-transparent bg-brand-next text-brand-base shadow",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline:
          "border-brand-purple/50 bg-brand-base/65 font-semibold text-white backdrop-blur-md",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
