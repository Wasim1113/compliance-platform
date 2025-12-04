import * as React from "react";
import { cn } from "@/lib/utils";

export function DenseList({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <ul className={cn("divide-y divide-border border-t border-b border-border", className)}>
            {children}
        </ul>
    );
}

export function DenseListItem({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <li className={cn("group flex items-center px-4 py-2 text-sm transition-colors hover:bg-muted/50", className)}>
            <div className="flex-1 flex items-center gap-4">
                {children}
            </div>
        </li>
    );
}

export function DenseListMeta({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("text-xs text-muted-foreground", className)}>
            {children}
        </div>
    );
}
