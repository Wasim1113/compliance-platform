const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('--- System Debug ---');
console.log('URL:', supabaseUrl ? 'Set' : 'Missing');
console.log('Anon Key:', anonKey ? 'Set' : 'Missing');
console.log('Service Key:', serviceKey ? 'Set' : 'Missing');

async function runDebug() {
    if (!supabaseUrl || !anonKey) return;

    // 1. Try Anon Client (Simulates User/Public)
    console.log('\n1. Checking Anon Client (RLS Applied)...');
    const anonClient = createClient(supabaseUrl, anonKey);
    const { data: anonData, error: anonError } = await anonClient.from('controls').select('count');

    if (anonError) console.log('❌ Anon Error:', anonError.message);
    else console.log(`✅ Anon Count: ${anonData.length} rows returned (might be empty if RLS blocks)`);

    // 2. Try Service Client (Bypasses RLS)
    if (serviceKey) {
        console.log('\n2. Checking Service Client (Bypasses RLS)...');
        const serviceClient = createClient(supabaseUrl, serviceKey);
        const { data: serviceData, error: serviceError } = await serviceClient.from('controls').select('*');

        if (serviceError) console.log('❌ Service Error:', serviceError.message);
        else console.log(`✅ Service Count: ${serviceData.length} rows found in DB.`);

        if (serviceData && serviceData.length > 0) {
            console.log('Sample Row:', JSON.stringify(serviceData[0], null, 2));
        }
    } else {
        console.log('\n⚠️ Skipping Service Client check (No Key)');
    }
}

runDebug();
