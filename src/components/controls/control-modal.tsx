"use client"

import { Control } from "@/lib/data/controls";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, AlertCircle, HelpCircle, Shield, FileText, Lock, Clock, User, Link as LinkIcon, Edit, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface ControlModalProps {
    control: Control | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const statusIcons = {
    passing: <CheckCircle2 className="h-5 w-5 text-green-500" />,
    compliant: <CheckCircle2 className="h-5 w-5 text-green-500" />,
    failing: <XCircle className="h-5 w-5 text-red-500" />,
    non_compliant: <XCircle className="h-5 w-5 text-red-500" />,
    manual: <HelpCircle className="h-5 w-5 text-yellow-500" />,
    not_implemented: <AlertCircle className="h-5 w-5 text-gray-400" />,
    in_progress: <Clock className="h-5 w-5 text-blue-500" />,
    not_started: <AlertCircle className="h-5 w-5 text-gray-400" />,
};

const typeIcons = {
    technical: <Lock className="h-4 w-4" />,
    administrative: <FileText className="h-4 w-4" />,
    physical: <Shield className="h-4 w-4" />,
};

export function ControlModal({ control, open, onOpenChange }: ControlModalProps) {
    if (!control) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 py-4 border-b">
                    <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline" className="font-mono text-xs">
                            {control.code}
                        </Badge>
                        {control.type && (
                            <Badge variant="secondary" className="gap-1 capitalize">
                                {typeIcons[control.type]}
                                {control.type}
                            </Badge>
                        )}
                    </div>
                    <div className="flex items-start justify-between gap-4">
                        <DialogTitle className="text-xl font-serif">{control.title}</DialogTitle>
                        <div className="flex items-center gap-2">
                            {statusIcons[control.status]}
                            <span className="text-sm font-medium capitalize text-muted-foreground">
                                {control.status.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                    <DialogDescription className="mt-2 text-base">
                        {control.description}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* Metadata Grid */}
                        <div className="grid grid-cols-2 gap-6 p-4 bg-muted/30 rounded-lg border">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <User className="h-4 w-4" /> Owner
                                </div>
                                <div className="font-medium">{control.owner}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock className="h-4 w-4" /> Last Assessed
                                </div>
                                <div className="font-medium">
                                    {control.last_assessed
                                        ? new Date(control.last_assessed).toLocaleDateString()
                                        : 'Never'}
                                </div>
                            </div>
                        </div>

                        {/* Mapped Regulations */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold font-serif flex items-center gap-2">
                                <LinkIcon className="h-5 w-5" /> Mapped Regulations
                            </h3>
                            <Separator />
                            <div className="grid gap-4">
                                {/* Mock Data for now, would be fetched */}
                                <div className="p-4 rounded-md border bg-card">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="font-medium">EU AI Act</div>
                                        <Badge variant="outline">Article 14</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Requires human oversight measures for high-risk AI systems.
                                    </p>
                                </div>
                                <div className="p-4 rounded-md border bg-card">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="font-medium">NIST AI RMF</div>
                                        <Badge variant="outline">Map 1.2</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Context is established and understood by relevant stakeholders.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Evidence History */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold font-serif flex items-center gap-2">
                                <FileText className="h-5 w-5" /> Evidence History
                            </h3>
                            <Separator />
                            <div className="space-y-4">
                                <div className="flex gap-4 items-start">
                                    <div className="mt-1">
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    </div>
                                    <div>
                                        <div className="font-medium">Automated Check Passed</div>
                                        <div className="text-sm text-muted-foreground">Checked via AWS Config integration.</div>
                                        <div className="text-xs text-muted-foreground mt-1">2 hours ago</div>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-start">
                                    <div className="mt-1">
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    </div>
                                    <div>
                                        <div className="font-medium">Manual Review Approved</div>
                                        <div className="text-sm text-muted-foreground">Approved by Security Ops.</div>
                                        <div className="text-xs text-muted-foreground mt-1">5 days ago</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ScrollArea>

                <div className="p-4 border-t bg-muted/10 flex justify-end gap-2">
                    <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4" /> Edit Control
                    </Button>
                    <Button>
                        <Play className="mr-2 h-4 w-4" /> Run Check Now
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
