const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyControls() {
    console.log('🔍 Verifying controls data...');

    const { data, error } = await supabase
        .from('controls')
        .select('*');

    if (error) {
        console.error('❌ Error fetching controls:', error.message);
        return;
    }

    console.log(`✅ Found ${data.length} controls.`);
    if (data.length > 0) {
        console.log('Sample:', data[0]);
    } else {
        console.log('⚠️  Table is empty.');
    }
}

verifyControls();
