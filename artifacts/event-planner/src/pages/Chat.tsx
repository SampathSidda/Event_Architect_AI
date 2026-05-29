import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation, 
  useDeleteOpenaiConversation,
  useListOpenaiMessages,
  getListOpenaiConversationsQueryKey,
  getListOpenaiMessagesQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Send, Plus, Trash2, User, Bot, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export default function Chat() {
  const { data: conversations, isLoading: isLoadingConversations } = useListOpenaiConversations();
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  
  const { data: messages, isLoading: isLoadingMessages } = useListOpenaiMessages(
    activeConversationId as number,
    { query: { enabled: !!activeConversationId, queryKey: getListOpenaiMessagesQueryKey(activeConversationId as number) } }
  );

  const createConversation = useCreateOpenaiConversation();
  const deleteConversation = useDeleteOpenaiConversation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [inputMessage, setInputMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-select first conversation if none selected
  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  // Scroll to bottom when messages change or streaming
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText, isStreaming]);

  const handleNewConversation = () => {
    createConversation.mutate(
      { data: { title: "New Conversation" } },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          setActiveConversationId(newConv.id);
        }
      }
    );
  };

  const handleDeleteConversation = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteConversation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          if (activeConversationId === id) {
            setActiveConversationId(null);
          }
          toast({ title: "Conversation deleted" });
        }
      }
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeConversationId || isStreaming) return;

    const messageContent = inputMessage;
    setInputMessage("");
    setIsStreaming(true);
    setStreamingText("");

    // Optimistically add user message to cache
    const currentMessages = queryClient.getQueryData<any[]>(getListOpenaiMessagesQueryKey(activeConversationId)) || [];
    const optimisticMessage = {
      id: Date.now(),
      conversationId: activeConversationId,
      role: "user",
      content: messageContent,
      createdAt: new Date().toISOString()
    };
    
    queryClient.setQueryData(getListOpenaiMessagesQueryKey(activeConversationId), [...currentMessages, optimisticMessage]);

    try {
      const response = await fetch(`/api/openai/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageContent })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamingText(prev => prev + data.content);
              }
              if (data.done) {
                // Finalize streaming
              }
            } catch (e) {
              console.error("Error parsing SSE data", e);
            }
          }
        }
      }
      
      // Reload messages list
      queryClient.invalidateQueries({ queryKey: getListOpenaiMessagesQueryKey(activeConversationId) });
      
    } catch (error) {
      console.error("Failed to send message", error);
      toast({ title: "Failed to get response", variant: "destructive" });
      // Revert optimistic update
      queryClient.setQueryData(getListOpenaiMessagesQueryKey(activeConversationId), currentMessages);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
    }
  };

  return (
    <AppLayout>
    <div className="flex h-full w-full overflow-hidden animate-in fade-in duration-500 bg-card rounded-tl-xl border-t border-l border-border shadow-sm">
      {/* Sidebar */}
      <div className="w-80 border-r border-border bg-muted/20 flex flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <Button onClick={handleNewConversation} className="w-full gap-2" disabled={createConversation.isPending}>
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>
        
        <ScrollArea className="flex-1 p-3">
          {isLoadingConversations ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full rounded-md" />
              <Skeleton className="h-12 w-full rounded-md" />
            </div>
          ) : conversations?.length ? (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversationId(conv.id)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-md cursor-pointer transition-colors group text-sm",
                    activeConversationId === conv.id 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    <span className="truncate font-medium">{conv.title}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity",
                      activeConversationId === conv.id ? "hover:bg-primary-foreground/20 text-primary-foreground" : "hover:bg-destructive/10 hover:text-destructive"
                    )}
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-4 text-sm text-muted-foreground">
              No conversations yet.
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-background relative">
        {activeConversationId ? (
          <>
            <div className="p-4 border-b border-border bg-card/50 flex items-center shadow-sm z-10">
              <h2 className="font-semibold flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                AI Planning Assistant
              </h2>
            </div>
            
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"
            >
              {isLoadingMessages && (!messages || messages.length === 0) ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {messages?.length === 0 && !isStreaming ? (
                    <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
                      <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                        <Bot className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold">How can I help you plan?</h3>
                      <p className="text-muted-foreground">
                        I can help you build budgets, suggest themes, find vendors, or draft schedules for your events.
                      </p>
                      <div className="grid grid-cols-1 gap-2 w-full mt-4">
                        <Button variant="outline" className="justify-start text-left h-auto py-3 px-4" onClick={() => setInputMessage("Draft a budget breakdown for a 150-person wedding with a $50k total budget.")}>
                          "Draft a budget breakdown for a 150-person wedding..."
                        </Button>
                        <Button variant="outline" className="justify-start text-left h-auto py-3 px-4" onClick={() => setInputMessage("Suggest some unique themes for a corporate tech conference.")}>
                          "Suggest some unique themes for a tech conference..."
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {messages?.map((msg) => (
                        <div 
                          key={msg.id} 
                          className={cn(
                            "flex w-full", 
                            msg.role === "user" ? "justify-end" : "justify-start"
                          )}
                        >
                          <div className={cn(
                            "flex gap-3 max-w-[80%]",
                            msg.role === "user" ? "flex-row-reverse" : "flex-row"
                          )}>
                            <div className={cn(
                              "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                              msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            )}>
                              {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                            </div>
                            <div className={cn(
                              "p-4 rounded-xl shadow-sm text-sm",
                              msg.role === "user" 
                                ? "bg-primary text-primary-foreground rounded-tr-sm" 
                                : "bg-card border border-border rounded-tl-sm prose dark:prose-invert max-w-none"
                            )}>
                              {msg.role === 'user' ? (
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                              ) : (
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {isStreaming && (
                        <div className="flex w-full justify-start">
                          <div className="flex gap-3 max-w-[80%] flex-row">
                            <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-muted text-muted-foreground">
                              <Bot className="h-4 w-4" />
                            </div>
                            <div className="p-4 rounded-xl shadow-sm text-sm bg-card border border-border rounded-tl-sm prose dark:prose-invert max-w-none">
                              <div className="whitespace-pre-wrap">{streamingText}</div>
                              <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse"></span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>

            <div className="p-4 border-t border-border bg-card">
              <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative flex items-center">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about event planning, budgets, vendors..."
                  className="pr-12 py-6 rounded-full bg-background border-border focus-visible:ring-primary shadow-sm"
                  disabled={isStreaming}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="absolute right-2 h-9 w-9 rounded-full"
                  disabled={!inputMessage.trim() || isStreaming}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
            <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
            <p>Select a conversation or start a new one.</p>
          </div>
        )}
      </div>
    </div>
    </AppLayout>
  );
}
