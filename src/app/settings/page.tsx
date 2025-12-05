"use client";

import { useState } from "react";
import { SettingsSidebar } from "@/components/settings/settings-sidebar";
import { AIConfigForm } from "@/components/settings/ai-config-form";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("ai");

    return (
        <div className="hidden space-y-6 p-10 pb-16 md:block">
            <div className="space-y-0.5">
                <h2 className="text-2xl font-bold tracking-tight font-serif">Settings</h2>
                <p className="text-muted-foreground">
                    Manage your account settings and set e-mail preferences.
                </p>
            </div>
            <Separator className="my-6" />
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                <aside className="-mx-4 lg:w-1/5">
                    <SettingsSidebar activeTab={activeTab} onTabChange={setActiveTab} />
                </aside>
                <div className="flex-1 lg:max-w-2xl">
                    {activeTab === "ai" && <AIConfigForm />}
                    {activeTab === "general" && (
                        <div className="text-muted-foreground">General settings coming soon...</div>
                    )}
                    {activeTab === "notifications" && (
                        <div className="text-muted-foreground">Notification settings coming soon...</div>
                    )}
                    {activeTab === "security" && (
                        <div className="text-muted-foreground">Security settings coming soon...</div>
                    )}
                    {activeTab === "billing" && (
                        <div className="text-muted-foreground">Billing settings coming soon...</div>
                    )}
                </div>
            </div>
        </div>
    );
}
