"use client";

import * as React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Control } from "@/lib/data/controls";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, AlertCircle, HelpCircle, Calendar, User, Shield, FileText, Lock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ControlDrawerProps {
    control: Control | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ControlDrawer({ control, open, onOpenChange }: ControlDrawerProps) {
    if (!control) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="font-mono text-xs">
                            {control.code}
                        </Badge>
                        <StatusBadge status={control.status} />
                    </div>
                    <SheetTitle className="text-2xl font-serif font-medium leading-tight">
                        {control.title}
                    </SheetTitle>
                    <SheetDescription className="text-base mt-2">
                        {control.description}
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-8">
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-sm border border-border">
                        <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</div>
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <TypeIcon type={control.type} />
                                <span className="capitalize">{control.type || 'Unknown'}</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Owner</div>
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <User className="h-4 w-4 text-muted-foreground" />
                                {control.owner}
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Checked</div>
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                {control.last_checked_at ? new Date(control.last_checked_at).toLocaleDateString() : 'Never'}
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Source</div>
                            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                                <ExternalLink className="h-4 w-4" />
                                Manual Entry
                            </div>
                        </div>
                    </div>

                    {/* Mapped Regulations */}
                    <div>
                        <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wider">Mapped Regulations</h3>
                        <div className="space-y-3">
                            <div className="p-3 rounded-sm border border-border bg-card">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="font-medium text-sm">EU AI Act</div>
                                        <div className="text-xs text-muted-foreground mt-1">Article 15: Accuracy, Robustness and Cybersecurity</div>
                                    </div>
                                    <Badge variant="secondary" className="text-[10px]">High Risk</Badge>
                                </div>
                            </div>
                            <div className="p-3 rounded-sm border border-border bg-card">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="font-medium text-sm">NIST AI RMF</div>
                                        <div className="text-xs text-muted-foreground mt-1">Map 1.1: Context is established and understood</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Evidence History */}
                    <div>
                        <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wider">Evidence History</h3>
                        <div className="relative border-l border-border ml-2 space-y-6 pb-2">
                            <div className="ml-6 relative">
                                <div className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-background" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-sm font-medium">Automated Check Passed</span>
                                    <span className="text-xs text-muted-foreground">Today at 9:41 AM</span>
                                    <div className="mt-2 p-2 bg-muted/50 rounded-sm text-xs font-mono text-muted-foreground">
                                        {`{ "status": "healthy", "encryption": "AES-256", "mfa": true }`}
                                    </div>
                                </div>
                            </div>
                            <div className="ml-6 relative">
                                <div className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-background" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-sm font-medium">Automated Check Passed</span>
                                    <span className="text-xs text-muted-foreground">Yesterday at 9:00 AM</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button className="w-full">Run Check Now</Button>
                        <Button variant="outline" className="w-full">Edit Control</Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles = {
        passing: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
        compliant: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
        failing: "bg-red-500/10 text-red-600 border-red-200",
        non_compliant: "bg-red-500/10 text-red-600 border-red-200",
        manual: "bg-amber-500/10 text-amber-600 border-amber-200",
        in_progress: "bg-blue-500/10 text-blue-600 border-blue-200",
        not_implemented: "bg-zinc-500/10 text-zinc-600 border-zinc-200",
        not_started: "bg-zinc-500/10 text-zinc-600 border-zinc-200",
    };

    const icons = {
        passing: CheckCircle2,
        compliant: CheckCircle2,
        failing: XCircle,
        non_compliant: XCircle,
        manual: AlertCircle,
        in_progress: AlertCircle,
        not_implemented: HelpCircle,
        not_started: HelpCircle,
    };

    const normalizedStatus = status?.toLowerCase() || 'not_started';
    const style = styles[normalizedStatus as keyof typeof styles] || styles.not_started;
    const Icon = icons[normalizedStatus as keyof typeof icons] || icons.not_started;

    return (
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
            <Icon className="h-3.5 w-3.5" />
            <span className="capitalize">{status?.replace('_', ' ')}</span>
        </div>
    );
}

function TypeIcon({ type }: { type?: string }) {
    const icons = {
        technical: Lock,
        administrative: FileText,
        physical: Shield,
    };
    const Icon = icons[type as keyof typeof icons] || FileText;
    return <Icon className="h-4 w-4 text-muted-foreground" />;
}
