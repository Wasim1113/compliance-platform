import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Regulation } from "@/lib/data/regulations";
import { ArrowRight, ShieldAlert, Globe, Calendar } from "lucide-react";

interface RegulationCardProps {
    regulation: Regulation;
}

export function RegulationCard({ regulation }: RegulationCardProps) {
    return (
        <Card className="hover:border-primary/50 transition-colors duration-300 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="border-primary/20 text-primary">
                                {regulation.region}
                            </Badge>
                            <Badge variant="secondary">{regulation.industry}</Badge>
                            {regulation.applicabilityScore > 80 && (
                                <Badge variant="destructive" className="animate-pulse">
                                    High Impact
                                </Badge>
                            )}
                        </div>
                        <CardTitle className="text-xl">{regulation.title}</CardTitle>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {regulation.date}
                        </span>
                        <span className="flex items-center gap-1">
                            <ShieldAlert className="h-3 w-3" />
                            Score: {regulation.applicabilityScore}%
                        </span>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <CardDescription className="text-base">
                    {regulation.summary}
                </CardDescription>
            </CardContent>
            <CardFooter className="flex justify-between">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                    Dismiss
                </Button>
                <Button variant="outline" size="sm" className="gap-2 group">
                    Analyze Impact
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
            </CardFooter>
        </Card>
    );
}
