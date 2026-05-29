import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4 border-border">
        <CardContent className="pt-6 text-center">
          <div className="flex mb-4 gap-2 justify-center">
            <AlertCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">404 - Page Not Found</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            The page you are looking for does not exist.
          </p>
          <Link href="/">
            <Button className="mt-6 gap-2">
              <Home className="h-4 w-4" /> Go Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
