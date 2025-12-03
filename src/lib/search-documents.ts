import { createClient } from "@/lib/supabase/server";

export interface SearchResult {
    chunkId: string;
    documentId: string;
    filename: string;
    category: string | null;
    content: string;
    chunkIndex: number;
    relevance: number;
}

/**
 * Search documents using PostgreSQL full-text search
 */
export async function searchDocuments(
    query: string,
    limit = 5
): Promise<SearchResult[]> {
    const supabase = await createClient();

    try {
        const { data, error } = await supabase.rpc("search_document_chunks", {
            search_query: query,
            match_count: limit,
        });

        if (error) {
            console.error("❌ Search error:", error);
            return [];
        }

        return (data || []).map((result: any) => ({
            chunkId: result.chunk_id,
            documentId: result.document_id,
            filename: result.filename,
            category: result.category,
            content: result.content,
            chunkIndex: result.chunk_index,
            relevance: result.relevance,
        }));
    } catch (error) {
        console.error("❌ Search exception:", error);
        return [];
    }
}

/**
 * Format search results into context for RAG
 */
export function formatSearchResultsForRAG(results: SearchResult[]): string {
    if (results.length === 0) {
        return "";
    }

    const context = results
        .map((result, index) => {
            return `[Document ${index + 1}: ${result.filename}]\n${result.content}`;
        })
        .join("\n\n---\n\n");

    return context;
}
