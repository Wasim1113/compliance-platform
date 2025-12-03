"use server";

import { createClient } from "@/lib/supabase/server";
import { processDocument } from "@/lib/document-processor";

export async function uploadDocument(formData: FormData) {
    const supabase = await createClient();

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }

    try {
        const file = formData.get("file") as File;
        const category = formData.get("category") as string || "other";

        if (!file) {
            return { success: false, error: "No file provided" };
        }

        // Validate file type
        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain"
        ];

        if (!allowedTypes.includes(file.type)) {
            return {
                success: false,
                error: "Invalid file type. Only PDF, DOCX, and TXT files are allowed."
            };
        }

        // Validate file size (10MB limit)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return {
                success: false,
                error: "File too large. Maximum size is 10MB."
            };
        }

        console.log("📄 Processing file upload:", file.type, file.size);

        // Generate unique storage path
        const timestamp = Date.now();
        const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const storagePath = `${user.id}/${timestamp}-${sanitizedFilename}`;

        // Upload to Supabase Storage
        const fileBuffer = await file.arrayBuffer();
        const { error: uploadError } = await supabase.storage
            .from("compliance-documents")
            .upload(storagePath, fileBuffer, {
                contentType: file.type,
                upsert: false,
            });

        if (uploadError) {
            console.error("❌ Storage upload error:", uploadError);
            return { success: false, error: `Upload failed: ${uploadError.message}` };
        }

        console.log("✅ File uploaded to storage:", storagePath);

        // Create document record
        const { data: document, error: dbError } = await supabase
            .from("documents")
            .insert({
                user_id: user.id,
                filename: file.name,
                file_type: file.type,
                file_size: file.size,
                storage_path: storagePath,
                category: category,
                upload_status: "processing",
            })
            .select()
            .single();

        if (dbError) {
            console.error("❌ Database insert error:", dbError);
            // Cleanup uploaded file
            await supabase.storage.from("compliance-documents").remove([storagePath]);
            return { success: false, error: `Database error: ${dbError.message}` };
        }

        console.log("✅ Document record created:", document.id);

        // Process document (extract text and create chunks)
        try {
            const buffer = Buffer.from(fileBuffer);
            const { text, chunks } = await processDocument(buffer, file.type);

            console.log(`📝 Extracted ${text.length} characters, ${chunks.length} chunks`);

            // Update document with extracted text
            const { error: updateError } = await supabase
                .from("documents")
                .update({
                    extracted_text: text,
                    upload_status: "completed",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", document.id);

            if (updateError) {
                console.error("⚠️ Failed to update document text:", updateError);
            }

            // Insert chunks
            const chunksToInsert = chunks.map(chunk => ({
                document_id: document.id,
                chunk_index: chunk.index,
                content: chunk.content,
            }));

            const { error: chunksError } = await supabase
                .from("document_chunks")
                .insert(chunksToInsert);

            if (chunksError) {
                console.error("⚠️ Failed to insert chunks:", chunksError);
            } else {
                console.log(`✅ Inserted ${chunks.length} chunks`);
            }

            return {
                success: true,
                document: {
                    id: document.id,
                    filename: document.filename,
                    category: document.category,
                    chunks: chunks.length,
                },
            };
        } catch (processingError: any) {
            console.error("❌ Document processing error:", processingError);

            // Update document status to failed
            await supabase
                .from("documents")
                .update({
                    upload_status: "failed",
                    error_message: processingError.message,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", document.id);

            return {
                success: false,
                error: `Processing failed: ${processingError.message}`,
            };
        }
    } catch (error: any) {
        console.error("❌ Upload error:", error);
        return {
            success: false,
            error: error.message || "Upload failed",
        };
    }
}

export async function getDocuments() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "Not authenticated", documents: [] };
    }

    const { data: documents, error } = await supabase
        .from("documents")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        return { success: false, error: error.message, documents: [] };
    }

    return { success: true, documents };
}

export async function deleteDocument(documentId: string) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "Not authenticated" };
    }

    // Get document to find storage path
    const { data: document } = await supabase
        .from("documents")
        .select("storage_path")
        .eq("id", documentId)
        .eq("user_id", user.id)
        .single();

    if (!document) {
        return { success: false, error: "Document not found" };
    }

    // Delete from storage
    await supabase.storage
        .from("compliance-documents")
        .remove([document.storage_path]);

    // Delete document record (chunks will cascade delete)
    const { error } = await supabase
        .from("documents")
        .delete()
        .eq("id", documentId)
        .eq("user_id", user.id);

    if (error) {
        return { success: false, error: error.message };
    }

    return { success: true };
}
