# Database Schema Deployment Guide

The database schema needs to be deployed to your Supabase project. The Supabase JavaScript client cannot execute DDL (CREATE TABLE) statements, so we need to use the Supabase SQL Editor.

## Steps to Deploy Schema

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Select your project

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Deploy Schema**
   - Copy the contents of `supabase_schema.sql`
   - Paste into the SQL Editor
   - Click "Run" to execute

4. **Deploy Seed Data**
   - Click "New query" again
   - Copy the contents of `supabase_seed.sql`
   - Paste into the SQL Editor
   - Click "Run" to execute

## Alternative: Use This Combined Script

I can create a single combined SQL file that you can run once. Would you like me to:

**Option A:** Create a combined `deploy-all.sql` file for you to run manually in Supabase SQL Editor

**Option B:** I can open a browser and guide you through the process visually

**Option C:** Skip manual deployment and use Supabase CLI to deploy (requires `supabase` CLI installed)

## After Deployment

Once the schema is deployed, I'll verify it by running:
```bash
node deploy-db.js
```

This will check that all tables exist and show the record counts.
