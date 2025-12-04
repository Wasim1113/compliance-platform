import { createClient } from "@/lib/supabase/server";

export type ControlStatus = 'passing' | 'failing' | 'manual' | 'not_implemented' | 'compliant' | 'in_progress' | 'not_started' | 'non_compliant';
export type ControlType = 'technical' | 'administrative' | 'physical';

export interface Control {
    id: string;
    code: string;
    title: string;
    description: string;
    status: ControlStatus;
    type?: ControlType;
    owner: string;
    last_assessed?: string;
    last_checked_at?: string;
    created_at: string;
}

export async function getControls(): Promise<Control[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('controls')
        .select('*')
        .order('code', { ascending: true });

    if (error) {
        console.error('Error fetching controls:', error);
        return [];
    }

    return data as Control[];
}
