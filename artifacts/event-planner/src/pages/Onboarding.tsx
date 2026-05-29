import { useState } from "react";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Store, Sparkles } from "lucide-react";

export default function Onboarding() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole || !user) return;
    setIsSaving(true);
    try {
      await user.update({
        unsafeMetadata: { role: selectedRole },
      });
      // Also sync with our backend
      await fetch("/api/auth/role", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole }),
      });
      if (selectedRole === "customer") setLocation("/dashboard/customer");
      else if (selectedRole === "organizer") setLocation("/dashboard/organizer");
      else setLocation("/dashboard/admin");
    } catch (err) {
      console.error("Failed to save role", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-serif font-bold">Welcome to EventAI</h1>
          <p className="text-muted-foreground">How will you be using the platform?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card
            className={`cursor-pointer transition-all border-2 ${
              selectedRole === "customer"
                ? "border-primary bg-primary/5"
                : "border-transparent hover:border-primary/20"
            }`}
            onClick={() => setSelectedRole("customer")}
          >
            <CardContent className="pt-6 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">I am a Client</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  I want to plan events and hire organizers. Post events, receive bids, and manage budgets.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all border-2 ${
              selectedRole === "organizer"
                ? "border-primary bg-primary/5"
                : "border-transparent hover:border-primary/20"
            }`}
            onClick={() => setSelectedRole("organizer")}
          >
            <CardContent className="pt-6 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Store className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">I am an Organizer</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  I provide event services. Browse available events, submit bids, and grow my business.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Button
          className="w-full"
          size="lg"
          disabled={!selectedRole || isSaving}
          onClick={handleContinue}
        >
          {isSaving ? "Saving..." : "Continue"}
        </Button>
      </div>
    </div>
  );
}
