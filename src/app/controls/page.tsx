import { getControls } from "@/lib/data/controls";
import { ControlsTable } from "@/components/controls/controls-table";
import { Button } from "@/components/ui/button";
import { Plus, Download, Filter } from "lucide-react";

export default async function ControlsPage() {
    const controls = await getControls();

    return (
        <div className="flex flex-col h-full space-y-6 p-8 max-w-[1600px] mx-auto">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-medium text-foreground tracking-tight">Controls Library</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl leading-relaxed">
                        Manage and monitor your organization's compliance controls.
                        Link technical implementations to regulatory requirements.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" size="sm" className="h-9">
                        <Filter className="mr-2 h-4 w-4" />
                        Filter
                    </Button>
                    <Button variant="outline" size="sm" className="h-9">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                    <Button size="sm" className="h-9">
                        <Plus className="mr-2 h-4 w-4" />
                        New Control
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-2">
                <div className="p-4 rounded-sm border border-border bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Total Controls</div>
                    <div className="text-2xl font-serif font-medium">{controls.length}</div>
                </div>
                <div className="p-4 rounded-sm border border-border bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Passing</div>
                    <div className="text-2xl font-serif font-medium text-emerald-600">
                        {controls.filter(c => c.status === 'passing' || c.status === 'compliant').length}
                    </div>
                </div>
                <div className="p-4 rounded-sm border border-border bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Failing</div>
                    <div className="text-2xl font-serif font-medium text-red-600">
                        {controls.filter(c => c.status === 'failing' || c.status === 'non_compliant').length}
                    </div>
                </div>
                <div className="p-4 rounded-sm border border-border bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Coverage</div>
                    <div className="text-2xl font-serif font-medium">
                        {Math.round((controls.filter(c => c.status === 'passing' || c.status === 'compliant').length / (controls.length || 1)) * 100)}%
                    </div>
                </div>
            </div>

            <ControlsTable controls={controls} />
        </div>
    );
}
