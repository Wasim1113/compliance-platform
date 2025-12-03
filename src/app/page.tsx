import { RegulationCard } from "@/components/regulations/regulation-card";
import { Button } from "@/components/ui/button";
import { Filter, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Regulation } from "@/lib/data/regulations";

export default async function Home() {
  const supabase = await createClient();
  const { data: regulationsData } = await supabase.from("regulations").select("*");

  const regulations: Regulation[] = regulationsData?.map((reg) => ({
    id: reg.id,
    title: reg.title,
    summary: reg.description || "",
    region: (reg.source as any) || "Global",
    industry: (reg.category as any) || "General",
    date: new Date(reg.created_at).toISOString().split("T")[0],
    applicabilityScore: reg.applicability_score || 0,
    status: reg.status === "active" ? "New" : "Pending", // Simple mapping for now
  })) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
            Regulatory Feed
          </h1>
          <p className="text-muted-foreground">
            Stay updated with the latest compliance requirements tailored to your organization.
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

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {regulations.map((regulation) => (
          <RegulationCard key={regulation.id} regulation={regulation} />
        ))}
      </div>
    </div>
  );
}
