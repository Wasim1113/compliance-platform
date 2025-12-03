import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// I need to install class-variance-authority for this to work elegantly.
// For now, I'll just use a simple implementation to avoid another install step if I can help it, 
// but cva is standard in shadcn/ui which I'm mimicking. 
// I'll assume I can install it or write a simple version. 
// Let's write a simple version without CVA for now to keep velocity high, 
// or better yet, I'll just install it because it's cleaner.

// Actually, I'll write it without CVA for now to reduce dependency overhead for this simple component.

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
    const variants = {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-red-900 text-red-100 hover:bg-red-900/80",
        outline: "text-foreground",
        success: "border-transparent bg-green-900 text-green-100",
        warning: "border-transparent bg-yellow-900 text-yellow-100",
    };

    return (
        <div
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                variants[variant],
                className
            )}
            {...props}
        />
    );
}

export { Badge };
