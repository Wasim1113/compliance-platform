"use client";

import React from "react";
import { deleteDocument } from "@/app/actions/documents";

interface Document {
    id: string;
    filename: string;
    file_type: string;
    file_size: number;
    category: string | null;
    upload_status: string;
    created_at: string;
}

export function DocumentList({
    documents,
    onDelete
}: {
    documents: Document[];
    onDelete?: () => void;
}) {
    const [deletingId, setDeletingId] = React.useState<string | null>(null);

    const handleDelete = async (documentId: string, filename: string) => {
        if (!confirm(`Are you sure you want to delete "${filename}"?`)) {
            return;
        }

        setDeletingId(documentId);
        try {
            const result = await deleteDocument(documentId);
            if (result.success) {
                if (onDelete) onDelete();
            } else {
                alert(result.error || "Failed to delete document");
            }
        } catch (error) {
            alert("An error occurred while deleting");
        } finally {
            setDeletingId(null);
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getCategoryBadgeColor = (category: string | null): string => {
        switch (category) {
            case "regulation": return "bg-blue-500/20 text-blue-400";
            case "policy": return "bg-green-500/20 text-green-400";
            case "control": return "bg-purple-500/20 text-purple-400";
            default: return "bg-muted text-muted-foreground";
        }
    };

    const getStatusBadge = (status: string): React.ReactElement => {
        switch (status) {
            case "completed":
                return <span className="text-xs text-success">✓ Processed</span>;
            case "processing":
                return <span className="text-xs text-warning">⏳ Processing...</span>;
            case "failed":
                return <span className="text-xs text-destructive">✗ Failed</span>;
            default:
                return <span className="text-xs text-muted-foreground">{status}</span>;
        }
    };

    if (documents.length === 0) {
        return (
            <div className="rounded-lg border border-border bg-muted/50 p-8 text-center">
                <p className="text-muted-foreground">
                    No documents uploaded yet. Upload your first document above to get started.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your Documents ({documents.length})</h2>

            <div className="space-y-3">
                {documents.map((doc) => (
                    <div
                        key={doc.id}
                        className="rounded-lg border border-border bg-card p-4 hover:border-primary/50 transition-colors"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold text-foreground truncate">
                                        {doc.filename}
                                    </h3>
                                    {doc.category && (
                                        <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${getCategoryBadgeColor(doc.category)}`}>
                                            {doc.category}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span>{formatFileSize(doc.file_size)}</span>
                                    <span>•</span>
                                    <span>{formatDate(doc.created_at)}</span>
                                    <span>•</span>
                                    {getStatusBadge(doc.upload_status)}
                                </div>
                            </div>

                            <button
                                onClick={() => handleDelete(doc.id, doc.filename)}
                                disabled={deletingId === doc.id}
                                className="px-3 py-1.5 text-sm rounded-md border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {deletingId === doc.id ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
