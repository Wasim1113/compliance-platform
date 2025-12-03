import Link from "next/link";
import { Home, FileText, Shield, MessageSquare, Settings, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Regulations", href: "/regulations", icon: FileText },
    { name: "Controls", href: "/controls", icon: Shield },
    { name: "Vault", href: "/vault", icon: FolderOpen },
    { name: "Assistant", href: "/assistant", icon: MessageSquare },
];

export function Sidebar() {
    return (
        <div className="flex h-screen w-64 flex-col border-r border-border bg-secondary text-secondary-foreground">
            <div className="flex h-16 items-center border-b border-border px-6">
                <h1 className="text-xl font-bold font-serif tracking-tight text-primary">
                    Compliance AI
                </h1>
            </div>
            <nav className="flex-1 space-y-1 p-4">
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            "hover:bg-accent hover:text-accent-foreground",
                            "text-muted-foreground hover:text-foreground"
                            // Note: Active state logic would go here, usually via usePathname
                        )}
                    >
                        <item.icon className="h-4 w-4" />
                        {item.name}
                    </Link>
                ))}
            </nav>
            <div className="border-t border-border p-4">
                <Link
                    href="/settings"
                    className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                    <Settings className="h-4 w-4" />
                    Settings
                </Link>
            </div>
        </div>
    );
}
