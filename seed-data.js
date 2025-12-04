const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials');
    process.exit(1);
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('⚠️  Warning: SUPABASE_SERVICE_ROLE_KEY not found. RLS policies might block inserts.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedData() {
    console.log('🌱 Seeding demo data via JS client...');

    // 1. Insert Controls
    const controlsData = [
        { code: 'AC-01', title: 'Multi-Factor Authentication (MFA)', description: 'Enforce MFA for all users accessing the production environment and critical systems.', status: 'passing', type: 'technical', owner: 'Identity Team', last_assessed: new Date().toISOString() },
        { code: 'AC-02', title: 'Least Privilege Access', description: 'Access rights are granted based on the principle of least privilege and reviewed quarterly.', status: 'compliant', type: 'administrative', owner: 'Security Ops', last_assessed: new Date().toISOString() },
        { code: 'ENC-01', title: 'Data Encryption at Rest', description: 'All sensitive customer data must be encrypted at rest using AES-256.', status: 'passing', type: 'technical', owner: 'Platform Eng', last_assessed: new Date().toISOString() },
        { code: 'ENC-02', title: 'Data Encryption in Transit', description: 'All data in transit must use TLS 1.2 or higher.', status: 'passing', type: 'technical', owner: 'Platform Eng', last_assessed: new Date().toISOString() },
        { code: 'AI-01', title: 'Human Oversight of High-Risk AI', description: 'High-risk AI systems must have a "human-in-the-loop" capability for intervention.', status: 'in_progress', type: 'technical', owner: 'AI Safety Team', last_assessed: new Date().toISOString() },
        { code: 'AI-02', title: 'AI Bias Testing', description: 'Regular testing for bias in model outputs against protected groups.', status: 'failing', type: 'technical', owner: 'Data Science', last_assessed: new Date().toISOString() },
        { code: 'IR-01', title: 'Incident Response Plan', description: 'Maintain and test an incident response plan annually.', status: 'compliant', type: 'administrative', owner: 'CISO', last_assessed: new Date().toISOString() },
        { code: 'PHY-01', title: 'Data Center Physical Security', description: 'Ensure physical access controls (biometrics, guards) for data centers.', status: 'compliant', type: 'physical', owner: 'Facilities', last_assessed: new Date().toISOString() },
        { code: 'VEN-01', title: 'Vendor Risk Assessment', description: 'All third-party vendors must undergo a security risk assessment before onboarding.', status: 'manual', type: 'administrative', owner: 'GRC Team', last_assessed: new Date().toISOString() },
        { code: 'LOG-01', title: 'Centralized Logging', description: 'Aggregate logs from all production systems to a central SIEM.', status: 'passing', type: 'technical', owner: 'SRE Team', last_assessed: new Date().toISOString() }
    ];

    const { data: insertedControls, error: controlsError } = await supabase
        .from('controls')
        .upsert(controlsData, { onConflict: 'code' }) // Use upsert to avoid duplicates
        .select();

    if (controlsError) {
        console.error('❌ Error inserting controls:', controlsError.message);
        return;
    }
    console.log(`✅ Inserted/Updated ${insertedControls.length} controls.`);

    // 2. Fetch Regulations to map
    const { data: regulations, error: regError } = await supabase.from('regulations').select('id, title');
    if (regError) {
        console.error('❌ Error fetching regulations:', regError.message);
        return;
    }

    // 3. Create Mappings
    const mappings = [];

    // Helper to find regulation ID
    const findReg = (keyword) => regulations.find(r => r.title.includes(keyword))?.id;
    const findControl = (code) => insertedControls.find(c => c.code === code)?.id;

    const gdprId = findReg('GDPR') || findReg('General Data Protection');
    const aiActId = findReg('AI Act');

    if (gdprId) {
        const mfaId = findControl('AC-01');
        if (mfaId) mappings.push({ control_id: mfaId, regulation_id: gdprId, justification: 'MFA is a key measure for ensuring security of processing (Art. 32).' });

        const encId = findControl('ENC-01');
        if (encId) mappings.push({ control_id: encId, regulation_id: gdprId, justification: 'Encryption is explicitly mentioned as a technical measure in Art. 32.' });
    }

    if (aiActId) {
        const humanId = findControl('AI-01');
        if (humanId) mappings.push({ control_id: humanId, regulation_id: aiActId, justification: 'Article 14 requires human oversight measures.' });

        const biasId = findControl('AI-02');
        if (biasId) mappings.push({ control_id: biasId, regulation_id: aiActId, justification: 'Article 10 requires data governance to prevent bias.' });
    }

    if (mappings.length > 0) {
        const { error: mapError } = await supabase.from('control_mappings').upsert(mappings, { onConflict: 'control_id,regulation_id' });
        if (mapError) {
            console.error('❌ Error inserting mappings:', mapError.message);
        } else {
            console.log(`✅ Inserted/Updated ${mappings.length} mappings.`);
        }
    } else {
        console.log('⚠️  No mappings created (missing regulations or controls).');
    }
}

seedData();
