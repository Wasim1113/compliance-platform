import { ChatInterface } from "@/components/assistant/chat-interface";

export default function AssistantPage() {
    return (
        <div className="space-y-4 h-full">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
                    Compliance Assistant
                </h1>
                <p className="text-muted-foreground">
                    Your AI partner for regulatory research and drafting.
                </p>
            </div>
            <ChatInterface />
        </div>
    );
}
