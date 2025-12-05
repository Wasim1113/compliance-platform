import Link from "next/link";
import { LayoutDashboard, Scale, Bot, FileText, Settings, LogOut, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Controls", href: "/controls", icon: CheckCircle2 },
    { name: "Regulations", href: "/regulations", icon: Scale },
    { name: "Assistant", href: "/assistant", icon: Bot },
    { name: "Vault", href: "/vault", icon: FileText },
];

export function Sidebar() {
    return (
        <aside className="flex h-screen w-64 flex-col border-r border-border bg-background text-foreground">
            <div className="flex h-16 items-center px-6 border-b border-border/40">
                <div className="flex items-center gap-2">
                    <span className="text-lg font-serif font-medium tracking-tight">CompliantAI</span>
                </div>
            </div>
            <nav className="flex-1 space-y-1 p-4">
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                            "group flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                            // Active state would be handled here
                        )}
                    >
                        <item.icon className="h-4 w-4 opacity-70 group-hover:opacity-100" />
                        {item.name}
                    </Link>
                ))}
            </nav>
            <div className="p-4 border-t border-border/40">
                <Link
                    href="/settings"
                    className="group flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                    <Settings className="h-4 w-4 opacity-70 group-hover:opacity-100" />
                    Settings
                </Link>
            </div>
        </aside>
    );
}
