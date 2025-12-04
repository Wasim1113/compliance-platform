"use client";

import * as React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Control } from "@/lib/data/controls";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, AlertCircle, HelpCircle, Shield, FileText, Lock } from "lucide-react";
import { ControlModal } from "./control-modal"; // Changed from ControlDrawer

interface ControlsTableProps {
    controls: Control[];
}

const statusIcons = {
    passing: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    compliant: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    failing: <XCircle className="h-4 w-4 text-red-500" />,
    non_compliant: <XCircle className="h-4 w-4 text-red-500" />,
    manual: <HelpCircle className="h-4 w-4 text-yellow-500" />,
    not_implemented: <AlertCircle className="h-4 w-4 text-gray-400" />,
    in_progress: <AlertCircle className="h-4 w-4 text-blue-500" />,
    not_started: <AlertCircle className="h-4 w-4 text-gray-400" />,
};

const typeIcons = {
    technical: <Lock className="h-3 w-3" />,
    administrative: <FileText className="h-3 w-3" />,
    physical: <Shield className="h-3 w-3" />,
};

export function ControlsTable({ controls }: ControlsTableProps) {
    const [selectedControl, setSelectedControl] = React.useState<Control | null>(null);
    const [open, setOpen] = React.useState(false); // Changed from isDrawerOpen, setIsDrawerOpen

    const handleRowClick = (control: Control) => {
        setSelectedControl(control);
        setOpen(true); // Changed from setIsDrawerOpen
    };

    return (
        <>
            <div className="rounded-md border bg-card"> {/* Updated styling */}
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[100px]">Code</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead className="w-[150px]">Status</TableHead>
                            <TableHead className="w-[150px]">Type</TableHead>
                            <TableHead className="w-[150px]">Owner</TableHead>
                            <TableHead className="text-right">Last Assessed</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {controls.map((control) => (
                            <TableRow
                                key={control.id}
                                className="cursor-pointer hover:bg-muted/50 transition-colors"
                                onClick={() => handleRowClick(control)}
                            >
                                <TableCell className="font-mono font-medium text-xs text-muted-foreground">
                                    {control.code}
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium">{control.title}</div>
                                    <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                        {control.description}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {statusIcons[control.status as keyof typeof statusIcons]}
                                        <span className="capitalize text-sm">{control.status.replace('_', ' ')}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {control.type && (
                                        <Badge variant="secondary" className="gap-1 font-normal">
                                            {typeIcons[control.type as keyof typeof typeIcons]}
                                            <span className="capitalize">{control.type}</span>
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    {control.owner}
                                </TableCell>
                                <TableCell className="text-right text-sm text-muted-foreground">
                                    {control.last_assessed
                                        ? new Date(control.last_assessed).toLocaleDateString()
                                        : '-'}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <ControlModal // Changed from ControlDrawer
                control={selectedControl}
                open={open} // Changed from isDrawerOpen
                onOpenChange={setOpen} // Changed from setIsDrawerOpen
            />
        </>
    );
}

