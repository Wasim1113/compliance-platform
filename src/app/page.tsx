import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Filter, Search, Plus, FileText, AlertCircle, Clock } from "lucide-react";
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
    status: reg.status === "active" ? "New" : "Pending",
  })) || [];

  return (
    <div className="flex flex-col h-full space-y-8 max-w-6xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-medium tracking-tight text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">Welcome back. Here is your compliance summary.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter View
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Matter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans font-medium text-muted-foreground uppercase tracking-wider">Active Matters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-medium">12</div>
            <p className="text-xs text-muted-foreground mt-1">3 urgent updates</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans font-medium text-muted-foreground uppercase tracking-wider">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-medium">5</div>
            <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans font-medium text-muted-foreground uppercase tracking-wider">Compliance Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-medium">94%</div>
            <p className="text-xs text-muted-foreground mt-1">+2% from last week</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-lg font-serif font-medium">Recent Updates</h2>
          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search updates..." className="pl-8 bg-background" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {regulations.map((reg) => (
            <div key={reg.id} className="group flex items-center justify-between p-4 rounded-sm border border-transparent hover:border-border hover:bg-card transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {reg.status === 'New' ? (
                    <AlertCircle className="h-5 w-5 text-blue-600" />
                  ) : (
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{reg.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{reg.summary}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="uppercase tracking-wider font-medium">{reg.region}</span>
                    <span>•</span>
                    <span>{reg.date}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-medium">{reg.applicabilityScore}%</div>
                  <div className="text-xs text-muted-foreground">Relevance</div>
                </div>
                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Clock className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
