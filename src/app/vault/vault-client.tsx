"use client";

import React from "react";
import { DocumentUpload } from "@/components/vault/document-upload";
import { DocumentList } from "@/components/vault/document-list";

interface Document {
    id: string;
    filename: string;
    file_type: string;
    file_size: number;
    category: string | null;
    upload_status: string;
    created_at: string;
}

export function VaultClient({ initialDocuments }: { initialDocuments: Document[] }) {
    const [documents, setDocuments] = React.useState<Document[]>(initialDocuments);
    const [refreshKey, setRefreshKey] = React.useState(0);

    // Refresh documents list
    const refreshDocuments = () => {
        setRefreshKey(prev => prev + 1);
        // Trigger page refresh to get updated documents
        window.location.reload();
    };

    return (
        <div className="grid gap-8 lg:grid-cols-3">
            {/* Upload Section - 1 column */}
            <div className="lg:col-span-1">
                <DocumentUpload onUploadComplete={refreshDocuments} />
            </div>

            {/* Documents List - 2 columns */}
            <div className="lg:col-span-2">
                <DocumentList documents={documents} onDelete={refreshDocuments} />
            </div>
        </div>
    );
}
