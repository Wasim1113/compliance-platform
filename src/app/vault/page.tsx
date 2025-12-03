import { getDocuments } from "@/app/actions/documents";
import { VaultClient } from "./vault-client";

export default async function VaultPage() {
    const { documents } = await getDocuments();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="mb-2 text-3xl font-bold">Document Vault</h1>
                <p className="text-muted-foreground">
                    Upload compliance documents, policies, and regulations. The AI assistant can search
                    and reference these documents when answering your questions.
                </p>
            </div>

            <VaultClient initialDocuments={documents || []} />
        </div>
    );
}
