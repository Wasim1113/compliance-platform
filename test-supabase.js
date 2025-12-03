const { createClient } = require("@supabase/supabase-js");

async function testSupabase() {
    const url = "https://lrjgcioarftgovatnheq.supabase.co";
    const key = "sb_publishable_w7JwHMu1sqv8kCtvS_80UA_1PW9O1Mx";

    console.log("Testing Supabase connection...");
    const supabase = createClient(url, key);

    try {
        const { data, error } = await supabase.from("test").select("*").limit(1);
        if (error) {
            // It's expected to fail if table doesn't exist, but we want to see IF it connects.
            // A connection error or auth error is what we are looking for.
            console.log("Connection result:", error.message);
        } else {
            console.log("Connection successful!");
        }
    } catch (e) {
        console.error("Unexpected error:", e);
    }
}

testSupabase();
