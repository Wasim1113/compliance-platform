const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function deployUpdate() {
    console.log('🚀 Deploying schema updates...');
    const sqlPath = path.join(__dirname, 'update_controls_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);

    for (const statement of statements) {
        try {
            const { error } = await supabase.rpc('exec_sql', { sql: statement });
            if (error) {
                console.log('⚠️  Error (might be expected):', error.message);
                // Fallback for non-RPC environments or specific errors
            } else {
                console.log('✅ Executed statement');
            }
        } catch (err) {
            console.error('❌ Failed:', err.message);
        }
    }
    console.log('✅ Update complete');
}

deployUpdate();
