"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { User, Sparkles, Bell, Shield, CreditCard } from "lucide-react";

interface SettingsSidebarProps extends React.HTMLAttributes<HTMLElement> {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function SettingsSidebar({ className, activeTab, onTabChange, ...props }: SettingsSidebarProps) {
    const items = [
        {
            title: "General",
            icon: User,
            id: "general",
        },
        {
            title: "AI Configuration",
            icon: Sparkles,
            id: "ai",
        },
        {
            title: "Notifications",
            icon: Bell,
            id: "notifications",
        },
        {
            title: "Security",
            icon: Shield,
            id: "security",
        },
        {
            title: "Billing",
            icon: CreditCard,
            id: "billing",
        },
    ];

    return (
        <nav
            className={cn(
                "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1",
                className
            )}
            {...props}
        >
            {items.map((item) => (
                <Button
                    key={item.id}
                    variant="ghost"
                    className={cn(
                        "justify-start hover:bg-transparent hover:underline",
                        activeTab === item.id
                            ? "bg-muted hover:bg-muted"
                            : "hover:bg-transparent hover:underline",
                        "justify-start"
                    )}
                    onClick={() => onTabChange(item.id)}
                >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.title}
                </Button>
            ))}
        </nav>
    );
}
