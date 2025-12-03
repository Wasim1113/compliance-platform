"use client";

import React from "react";
import { uploadDocument } from "@/app/actions/documents";

export function DocumentUpload({ onUploadComplete }: { onUploadComplete?: () => void }) {
    const [isUploading, setIsUploading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [success, setSuccess] = React.useState<string | null>(null);
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const [category, setCategory] = React.useState("other");

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setError(null);
            setSuccess(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedFile) {
            setError("Please select a file");
            return;
        }

        setIsUploading(true);
        setError(null);
        setSuccess(null);

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("category", category);

            const result = await uploadDocument(formData);

            if (result.success && result.document) {
                setSuccess(`Successfully uploaded ${result.document.filename} (${result.document.chunks} chunks created)`);
                setSelectedFile(null);
                setCategory("other");

                // Reset file input
                const fileInput = document.getElementById("file-upload") as HTMLInputElement;
                if (fileInput) fileInput.value = "";

                // Notify parent to refresh list
                if (onUploadComplete) {
                    onUploadComplete();
                }
            } else {
                setError(result.error || "Upload failed");
            }
        } catch (err: any) {
            setError(err.message || "An error occurred during upload");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* File Input */}
                <div>
                    <label htmlFor="file-upload" className="block text-sm font-medium mb-2">
                        Select File (PDF, DOCX, or TXT)
                    </label>
                    <input
                        id="file-upload"
                        type="file"
                        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                        onChange={handleFileChange}
                        disabled={isUploading}
                        className="block w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 disabled:opacity-50"
                    />
                    {selectedFile && (
                        <p className="mt-2 text-sm text-muted-foreground">
                            Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                        </p>
                    )}
                </div>

                {/* Category Select */}
                <div>
                    <label htmlFor="category" className="block text-sm font-medium mb-2">
                        Category
                    </label>
                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        disabled={isUploading}
                        className="block w-full rounded-md border border-border bg-input px-3 py-2 text-sm disabled:opacity-50"
                    >
                        <option value="regulation">Regulation</option>
                        <option value="policy">Policy</option>
                        <option value="control">Control</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isUploading || !selectedFile}
                    className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isUploading ? "Uploading..." : "Upload Document"}
                </button>

                {/* Status Messages */}
                {error && (
                    <div className="rounded-md bg-destructive/10 border border-destructive p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-md bg-success/10 border border-success p-3 text-sm text-success">
                        {success}
                    </div>
                )}
            </form>
        </div>
    );
}
