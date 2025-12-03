import { RegulationCard } from "@/components/regulations/regulation-card";
import { Button } from "@/components/ui/button";
import { Filter, Search } from "lucide-react";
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
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
                        Regulations
                    </h1>
                    <p className="text-muted-foreground">
                        Browse and analyze global regulatory frameworks.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                    </Button>
                    <Button variant="default" size="sm" className="gap-2">
                        <Search className="h-4 w-4" />
                        Search
                    </Button>
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
                    <p className="font-semibold">Error loading regulations</p>
                    <p className="text-sm">{error.message}</p>
                </div>
            )}

            {regulations.length === 0 && !error && (
                <div className="rounded-lg border border-border bg-muted/50 p-8 text-center">
                    <p className="text-muted-foreground">
                        No regulations found. Run the database deployment script to seed data.
                    </p>
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                {regulations.map((regulation) => (
                    <RegulationCard key={regulation.id} regulation={regulation} />
                ))}
            </div>
        </div>
    );
}
