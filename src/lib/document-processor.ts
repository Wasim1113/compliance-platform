import mammoth from "mammoth";

// =========================================
// POLYFILLS FOR PDF PARSING IN NODE.JS
// =========================================

// 1. DOMMatrix Polyfill (required for pdf-parse / pdfjs)
if (typeof global.DOMMatrix === "undefined") {
    (global as any).DOMMatrix = class DOMMatrix {
        constructor() {
            this.a = 1;
            this.b = 0;
            this.c = 0;
            this.d = 1;
            this.e = 0;
            this.f = 0;
        }
        a: number;
        b: number;
        c: number;
        d: number;
        e: number;
        f: number;
    };
}

// 2. Promise.withResolvers Polyfill (future‑proofing)
if (typeof Promise.withResolvers === "undefined") {
    // @ts-expect-error – not present on the global type definition
    global.Promise.withResolvers = function () {
        let resolve: (value?: any) => void;
        let reject: (reason?: any) => void;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        // @ts-expect-error – we know resolve/reject are defined
        return { promise, resolve, reject };
    };
}

export interface DocumentChunk {
    index: number;
    content: string;
}

/**
 * Extract text from a PDF buffer using pdf-parse.
 * Uses a dynamic import that works for both CommonJS and ESM builds.
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
        console.log("🔍 DEBUG: Starting PDF extraction (pdf-parse v1.1.1 direct lib)...");

        // Use require for CommonJS compatibility
        // DIRECTLY import the lib file to bypass index.js debug logic
        // which causes ENOENT errors in Next.js/Webpack environments
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const pdfParse = require("pdf-parse/lib/pdf-parse.js");

        // pdf-parse v1.1.1 exports a function directly
        const data = await pdfParse(buffer);

        if (!data || !data.text) {
            throw new Error("No text extracted from PDF");
        }

        console.log(`✅ Extracted ${data.text.length} characters from PDF`);
        return data.text;
    } catch (error: any) {
        console.error("❌ Error extracting text from PDF:", error);
        throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
}

/**
 * Extract text from a DOCX buffer.
 */
export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
    try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    } catch (error) {
        console.error("Error extracting text from DOCX:", error);
        throw new Error("Failed to extract text from DOCX");
    }
}

/**
 * Extract text from a plain‑text buffer.
 */
export function extractTextFromTXT(buffer: Buffer): string {
    return buffer.toString("utf-8");
}

/**
 * Split text into chunks for RAG.
 * Chunk size defaults to 800 characters with a 100‑character overlap.
 */
export function chunkText(
    text: string,
    chunkSize = 800,
    overlap = 100
): DocumentChunk[] {
    const chunks: DocumentChunk[] = [];
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    let currentChunk = "";
    let chunkIndex = 0;

    for (const sentence of sentences) {
        const trimmed = sentence.trim();
        if (currentChunk.length + trimmed.length > chunkSize && currentChunk.length > 0) {
            chunks.push({ index: chunkIndex++, content: currentChunk.trim() });
            const words = currentChunk.split(" ");
            const overlapWords = words.slice(-Math.floor(overlap / 5)); // rough estimate
            currentChunk = overlapWords.join(" ") + " " + trimmed;
        } else {
            currentChunk += " " + trimmed;
        }
    }

    if (currentChunk.trim().length > 0) {
        chunks.push({ index: chunkIndex, content: currentChunk.trim() });
    }

    return chunks;
}

/**
 * Process a document based on its MIME type.
 */
export async function processDocument(
    buffer: Buffer,
    fileType: string
): Promise<{ text: string; chunks: DocumentChunk[] }> {
    let text: string;

    switch (fileType.toLowerCase()) {
        case "pdf":
        case "application/pdf":
            text = await extractTextFromPDF(buffer);
            break;
        case "docx":
        case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            text = await extractTextFromDOCX(buffer);
            break;
        case "txt":
        case "text/plain":
            text = extractTextFromTXT(buffer);
            break;
        default:
            throw new Error(`Unsupported file type: ${fileType}`);
    }

    const chunks = chunkText(text);
    return { text, chunks };
}