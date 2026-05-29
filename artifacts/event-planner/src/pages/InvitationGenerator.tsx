import { useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Download, Image, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function InvitationGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: "Please enter a prompt", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    try {
      const fullPrompt = eventName
        ? `Elegant invitation card for ${eventName} (${eventType || "event"}). ${prompt}. Beautiful, professional design suitable for printing. No text in the image itself.`
        : prompt;

      const response = await fetch("/api/openai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fullPrompt, size: "1024x1024" }),
      });
      if (!response.ok) throw new Error("Failed to generate image");
      const data = await response.json();
      setGeneratedImage(data.b64_json);
      toast({ title: "Invitation generated!" });
    } catch (err) {
      toast({ title: "Failed to generate", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${generatedImage}`;
    link.download = `invitation-${eventName || "event"}.png`;
    link.click();
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">AI Invitation Generator</h1>
          <p className="text-muted-foreground mt-1">Create stunning custom invitations with AI.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Event Name</label>
                  <Input
                    placeholder="e.g., Sarah & James Wedding"
                    value={eventName}
                    onChange={e => setEventName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Event Type</label>
                  <Input
                    placeholder="e.g., Wedding, Birthday, Corporate"
                    value={eventType}
                    onChange={e => setEventType(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Design Description</label>
                  <Textarea
                    placeholder="Describe your ideal invitation: colors, theme, style, mood..."
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    rows={4}
                  />
                </div>
                <Button
                  className="w-full gap-2"
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                >
                  {isGenerating ? (
                    <>
                      <Wand2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Invitation
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Prompt Ideas</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Elegant floral wedding invitation with gold accents",
                  "Modern minimalist birthday party card with balloons",
                  "Luxury corporate gala invitation with dark blue and gold",
                  "Rustic garden party invitation with watercolor flowers",
                  "Vibrant Indian wedding invitation with mandala patterns",
                ].map(idea => (
                  <button
                    key={idea}
                    onClick={() => setPrompt(idea)}
                    className="px-3 py-1.5 rounded-full bg-muted text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Preview</h3>
            <div className="aspect-square rounded-xl border border-border bg-muted flex items-center justify-center overflow-hidden">
              {isGenerating ? (
                <div className="space-y-2 w-3/4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                  <p className="text-sm text-muted-foreground text-center mt-4">Creating your invitation...</p>
                </div>
              ) : generatedImage ? (
                <div className="relative w-full h-full">
                  <img
                    src={`data:image/png;base64,${generatedImage}`}
                    alt="Generated invitation"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-4 right-4">
                    <Button size="sm" className="gap-2" onClick={handleDownload}>
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <Image className="h-12 w-12 text-muted-foreground mx-auto" />
                  <p className="text-sm text-muted-foreground">Your invitation will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
