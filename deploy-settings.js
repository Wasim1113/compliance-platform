require('dotenv').config({ path: '.env.local' });
const postgres = require('postgres');
const fs = require('fs');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('DATABASE_URL is not set in .env.local');
    process.exit(1);
}

const sql = postgres(connectionString);

async function deploySettings() {
    try {
        console.log('Deploying settings schema...');
        const schemaSql = fs.readFileSync('update_settings_schema.sql', 'utf8');
        await sql.unsafe(schemaSql);
        console.log('✅ Settings schema deployed successfully.');
    } catch (error) {
        console.error('❌ Error deploying settings:', error);
    } finally {
        await sql.end();
    }
}

deploySettings();
