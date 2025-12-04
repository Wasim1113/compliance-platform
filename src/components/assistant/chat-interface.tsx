"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Sparkles, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { chatWithGemini } from "@/app/actions/chat";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
}

export function ChatInterface() {
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [input, setInput] = React.useState("");
    const [isTyping, setIsTyping] = React.useState(false);
    const [sessionId, setSessionId] = React.useState<string | undefined>(undefined);
    const scrollRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsTyping(true);

        try {
            const history = messages
                .filter(m => !(m.role === "assistant" && messages.indexOf(m) === 0))
                .map(m => ({
                    role: m.role,
                    parts: m.content
                }));

            const response = await chatWithGemini(input, history, sessionId);

            if (response.sessionId) {
                setSessionId(response.sessionId);
            }

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: response.text,
            };
            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "An error occurred while communicating with the AI.",
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-12rem)] flex-col rounded-sm border border-border bg-card shadow-sm overflow-hidden">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8">
                {messages.length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                        <div className="mb-6 rounded-full bg-secondary p-4">
                            <Sparkles className="h-8 w-8 text-foreground" />
                        </div>
                        <h3 className="text-xl font-serif font-medium text-foreground">Legal Assistant</h3>
                        <p className="text-sm max-w-md mt-2 leading-relaxed">
                            I can help you analyze regulations, draft controls, or review documents.
                            Upload a file or start typing to begin.
                        </p>
                    </div>
                )}
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={cn(
                            "flex w-full gap-4 max-w-4xl mx-auto",
                            message.role === "user" ? "flex-row-reverse" : ""
                        )}
                    >
                        <div
                            className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border shadow-sm mt-1",
                                message.role === "assistant"
                                    ? "bg-background border-border text-foreground"
                                    : "bg-primary text-primary-foreground border-primary"
                            )}
                        >
                            {message.role === "assistant" ? (
                                <Bot className="h-4 w-4" />
                            ) : (
                                <User className="h-4 w-4" />
                            )}
                        </div>
                        <div
                            className={cn(
                                "text-sm leading-relaxed max-w-[85%]",
                                message.role === "assistant"
                                    ? "text-foreground"
                                    : "text-foreground font-medium"
                            )}
                        >
                            {message.role === "user" ? (
                                <div className="bg-secondary px-4 py-3 rounded-sm text-secondary-foreground">
                                    {message.content}
                                </div>
                            ) : (
                                <div className="prose prose-sm max-w-none dark:prose-invert">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            h1: ({ ...props }) => <h1 className="text-xl font-serif font-medium mt-6 mb-4 text-foreground" {...props} />,
                                            h2: ({ ...props }) => <h2 className="text-lg font-serif font-medium mt-5 mb-3 text-foreground" {...props} />,
                                            h3: ({ ...props }) => <h3 className="text-base font-serif font-medium mt-4 mb-2 text-foreground" {...props} />,
                                            p: ({ ...props }) => <p className="mb-4 leading-relaxed text-foreground/90" {...props} />,
                                            ul: ({ ...props }) => <ul className="list-disc pl-6 mb-4 space-y-1" {...props} />,
                                            ol: ({ ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...props} />,
                                            li: ({ ...props }) => <li className="text-foreground/90" {...props} />,
                                            code: ({ className, children, ...props }: any) => {
                                                const match = /language-(\w+)/.exec(className || '')
                                                return !match ? (
                                                    <code className="bg-secondary px-1.5 py-0.5 rounded-sm text-xs font-mono text-secondary-foreground" {...props}>
                                                        {children}
                                                    </code>
                                                ) : (
                                                    <div className="rounded-sm overflow-hidden my-4 border border-border">
                                                        <div className="bg-muted px-4 py-1.5 text-xs font-mono text-muted-foreground border-b border-border">
                                                            {match[1]}
                                                        </div>
                                                        <pre className="bg-card p-4 overflow-x-auto">
                                                            <code className={className} {...props}>
                                                                {children}
                                                            </code>
                                                        </pre>
                                                    </div>
                                                )
                                            },
                                            blockquote: ({ ...props }) => (
                                                <blockquote className="border-l-2 border-primary pl-4 italic text-muted-foreground my-4" {...props} />
                                            ),
                                            table: ({ ...props }) => (
                                                <div className="my-4 w-full overflow-y-auto rounded-sm border border-border">
                                                    <table className="w-full text-sm" {...props} />
                                                </div>
                                            ),
                                            thead: ({ ...props }) => <thead className="bg-muted/50 text-left font-medium" {...props} />,
                                            tbody: ({ ...props }) => <tbody className="divide-y divide-border" {...props} />,
                                            tr: ({ ...props }) => <tr className="transition-colors hover:bg-muted/50" {...props} />,
                                            th: ({ ...props }) => <th className="px-4 py-3 text-left font-medium text-muted-foreground" {...props} />,
                                            td: ({ ...props }) => <td className="px-4 py-3 align-middle" {...props} />,
                                        }}
                                    >
                                        {message.content}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex w-full gap-4 max-w-4xl mx-auto">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-background shadow-sm mt-1">
                            <Bot className="h-4 w-4" />
                        </div>
                        <div className="flex items-center gap-1 mt-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-bounce" />
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-bounce delay-100" />
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-bounce delay-200" />
                        </div>
                    </div>
                )}
            </div>
            <div className="border-t border-border p-4 bg-background">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSend();
                    }}
                    className="flex gap-2 max-w-4xl mx-auto items-end"
                >
                    <Button type="button" variant="ghost" size="icon" className="mb-0.5">
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Input
                        className="flex-1 bg-transparent border-0 shadow-none focus-visible:ring-0 px-0 py-2 text-base placeholder:text-muted-foreground/50"
                        placeholder="Type your legal query..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <Button type="submit" size="sm" className="mb-0.5" disabled={!input.trim() || isTyping}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </form>
            </div>
        </div>
    );
}
