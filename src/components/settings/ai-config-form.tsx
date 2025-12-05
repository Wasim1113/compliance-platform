"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getSettings, updateSettings } from "@/app/actions/settings";
import { Loader2 } from "lucide-react";

export function AIConfigForm() {
    const [instructions, setInstructions] = useState("");
    const [temperature, setTemperature] = useState(0.7);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function loadSettings() {
            const settings = await getSettings();
            if (settings) {
                setInstructions(settings.custom_instructions || "");
                setTemperature(settings.model_temperature);
            }
            setIsLoading(false);
        }
        loadSettings();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                custom_instructions: instructions,
                model_temperature: temperature,
            });
            // Optional: Show success toast
        } catch (error) {
            console.error("Failed to save settings", error);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">AI Configuration</h3>
                <p className="text-sm text-muted-foreground">
                    Customize how the AI Assistant behaves and interacts with you.
                </p>
            </div>
            <Separator />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Persona & Instructions</CardTitle>
                        <CardDescription>
                            Define the personality and constraints for the AI.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="instructions" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Custom Instructions
                            </label>
                            <textarea
                                id="instructions"
                                className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="e.g., You are a strict compliance auditor. Always cite specific regulation sections."
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                These instructions will be appended to the system prompt for every chat.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Model Parameters</CardTitle>
                        <CardDescription>
                            Fine-tune the creativity and responsiveness of the model.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-4">
                            <div className="flex justify-between">
                                <label htmlFor="temperature" className="text-sm font-medium">
                                    Temperature (Creativity)
                                </label>
                                <span className="text-sm text-muted-foreground">{temperature}</span>
                            </div>
                            <input
                                id="temperature"
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                value={temperature}
                                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                            />
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Precise</span>
                                <span>Balanced</span>
                                <span>Creative</span>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="border-t px-6 py-4">
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isSaving ? "Saving..." : "Save Changes"}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
