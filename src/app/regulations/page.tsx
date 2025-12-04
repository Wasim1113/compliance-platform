import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Filter, Search, Plus, FileText, Download, Share2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Regulation } from "@/lib/data/regulations";

export default async function RegulationsPage() {
    const supabase = await createClient();
    const { data: regulationsData, error } = await supabase
        .from("regulations")
        .select("*")
        .order("applicability_score", { ascending: false });

    // Map database schema to UI interface
    const regulations: Regulation[] = regulationsData?.map((reg) => {
        // Map database 'status' to UI status
        let status: Regulation["status"] = "New";
        if (reg.status === "active") status = "New";
        else if (reg.status === "draft") status = "Pending";
        else if (reg.status === "archived") status = "Updated";

        // Derive region from source (simple heuristic)
        let region: Regulation["region"] = "Global";
        if (reg.source?.includes("EU")) region = "EU";
        else if (reg.source?.includes("California")) region = "CA";
        else if (reg.source?.includes("SEC") || reg.source?.includes("HHS")) region = "US";

        // Map category to industry
        let industry: Regulation["industry"] = "General";
        if (reg.category === "Tech") industry = "Tech";
        else if (reg.category === "Healthcare") industry = "Healthcare";
        else if (reg.category === "Finance") industry = "Finance";
        else if (reg.category === "Privacy") industry = "General";

        return {
            id: reg.id,
            title: reg.title,
            summary: reg.description || "",
            region,
            industry,
            date: reg.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
            applicabilityScore: reg.applicability_score || 0,
            status,
        };
    }) || [];

    return (
        <div className="flex flex-col h-full space-y-8 max-w-6xl mx-auto w-full">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-serif font-medium tracking-tight text-foreground">Regulations</h1>
                    <p className="text-muted-foreground mt-1">Browse and analyze global regulatory frameworks.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                    </Button>
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Regulation
                    </Button>
                </div>
            </div>

            <div className="flex items-center gap-2 border-b border-border pb-4">
                <div className="relative flex-1 max-w-2xl">
                    <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search regulations..." className="pl-8 bg-background" />
                </div>
            </div>

            {error && (
                <div className="rounded-sm border border-destructive bg-destructive/10 p-4 text-destructive">
                    <p className="font-medium">Error loading regulations</p>
                    <p className="text-sm">{error.message}</p>
                </div>
            )}

            <div className="space-y-4">
                {regulations.map((reg) => (
                    <div key={reg.id} className="group flex flex-col sm:flex-row sm:items-start justify-between p-6 rounded-sm border border-border bg-card hover:shadow-md transition-all cursor-pointer">
                        <div className="flex items-start gap-4 flex-1">
                            <div className="mt-1 p-2 rounded-sm bg-secondary text-secondary-foreground">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div className="space-y-2">
                                <div>
                                    <h3 className="text-lg font-serif font-medium text-foreground group-hover:text-primary transition-colors">{reg.title}</h3>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground uppercase tracking-wider font-medium">
                                        <span>{reg.region}</span>
                                        <span>•</span>
                                        <span>{reg.industry}</span>
                                        <span>•</span>
                                        <span>{reg.date}</span>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">{reg.summary}</p>
                            </div>
                        </div>
                        <div className="flex flex-row sm:flex-col items-center sm:items-end gap-4 mt-4 sm:mt-0 ml-0 sm:ml-6">
                            <div className="text-right">
                                <div className="text-2xl font-serif font-medium">{reg.applicabilityScore}%</div>
                                <div className="text-xs text-muted-foreground">Relevance</div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="ghost" size="icon">
                                    <Download className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon">
                                    <Share2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
