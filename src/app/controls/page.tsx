import { ControlCard } from "@/components/controls/control-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Control } from "@/lib/data/controls";

export default async function ControlsPage() {
    const supabase = await createClient();
    const { data: controlsData, error } = await supabase.from("controls").select("*");

    const controls: Control[] = controlsData?.map((ctrl) => {
        let status: Control["status"] = "Missing";
        if (ctrl.status === "compliant") status = "Implemented";
        else if (ctrl.status === "in_progress") status = "Partial";
        else if (ctrl.status === "not_started") status = "Missing";

        return {
            id: ctrl.id,
            code: ctrl.code,
            title: ctrl.title,
            description: ctrl.description || "",
            status: status,
            owner: ctrl.owner || "Unassigned",
            lastUpdated: ctrl.last_assessed
                ? new Date(ctrl.last_assessed).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
        };
    }) || [];

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
                        Control Library
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your internal controls and map them to regulatory requirements.
                    </p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Control
                </Button>
            </div>

            {error && (
                <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
                    <p className="font-semibold">Error loading controls</p>
                    <p className="text-sm">{error.message}</p>
                </div>
            )}

            {controls.length === 0 && !error && (
                <div className="rounded-lg border border-border bg-muted/50 p-8 text-center">
                    <p className="text-muted-foreground">
                        No controls found. Run the database deployment script to seed data.
                    </p>
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                {controls.map((control) => (
                    <ControlCard key={control.id} control={control} />
                ))}
            </div>
        </div>
    );
}
