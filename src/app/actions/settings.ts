"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface UserSettings {
    custom_instructions: string | null;
    model_temperature: number;
    theme: string;
    notifications_enabled: boolean;
}

export async function getSettings(): Promise<UserSettings | null> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("user_id", user.id)
        .single();

    if (error && error.code !== "PGRST116") { // PGRST116 is "no rows returned"
        console.error("Error fetching settings:", error);
        return null;
    }

    if (!data) {
        // Return defaults if no settings exist
        return {
            custom_instructions: null,
            model_temperature: 0.7,
            theme: "system",
            notifications_enabled: true,
        };
    }

    return data as UserSettings;
}

export async function updateSettings(settings: Partial<UserSettings>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "Not authenticated" };
    }

    // Check if settings exist
    const { data: existing } = await supabase
        .from("user_settings")
        .select("user_id")
        .eq("user_id", user.id)
        .single();

    let error;
    if (existing) {
        const { error: updateError } = await supabase
            .from("user_settings")
            .update({
                ...settings,
                updated_at: new Date().toISOString(),
            })
            .eq("user_id", user.id);
        error = updateError;
    } else {
        const { error: insertError } = await supabase
            .from("user_settings")
            .insert({
                user_id: user.id,
                ...settings,
            });
        error = insertError;
    }

    if (error) {
        console.error("Error updating settings:", error);
        return { success: false, error: error.message };
    }

    revalidatePath("/settings");
    return { success: true };
}
