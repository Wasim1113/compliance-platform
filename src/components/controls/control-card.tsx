import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Control } from "@/lib/data/controls";
import { CheckCircle2, AlertCircle, XCircle, Edit } from "lucide-react";

interface ControlCardProps {
    control: Control;
}

export function ControlCard({ control }: ControlCardProps) {
    const statusIcon = {
        Implemented: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        Partial: <AlertCircle className="h-4 w-4 text-yellow-500" />,
        Missing: <XCircle className="h-4 w-4 text-red-500" />,
    };

    const statusVariant = {
        Implemented: "success",
        Partial: "warning",
        Missing: "destructive",
    } as const;

    return (
        <Card className="hover:border-primary/50 transition-colors duration-300">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs">
                            {control.code}
                        </Badge>
                        <CardTitle className="text-lg font-sans">{control.title}</CardTitle>
                    </div>
                    <Badge variant={statusVariant[control.status]} className="gap-1">
                        {statusIcon[control.status]}
                        {control.status}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                    {control.description}
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Owner: {control.owner}</span>
                    <span>Updated: {control.lastUpdated}</span>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end pt-0">
                <Button variant="ghost" size="sm" className="gap-2">
                    <Edit className="h-3 w-3" />
                    Edit
                </Button>
            </CardFooter>
        </Card>
    );
}
