import { Link } from "wouter";
import { useAuth } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Calendar, MessageSquare, Store, Sparkles, Users, ArrowRight,
  Search, Image, CreditCard, Shield, Star
} from "lucide-react";

export default function Landing() {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Calendar className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-bold text-primary">EventAI</span>
          </div>
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <Link href="/">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/sign-in">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/sign-up">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="h-3 w-3" />
            AI-Powered Event Planning Marketplace
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-foreground tracking-tight">
            Plan Events, Get Bids, <br />
            <span className="text-primary">Create Memories</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            EventAI connects clients with professional organizers. Post your event, receive competitive bids, and let AI help you plan every detail.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2">
                Start Planning <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button size="lg" variant="outline" className="gap-2">
                <Store className="h-4 w-4" /> Become an Organizer
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-serif font-bold text-center mb-12">Everything You Need</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-primary/10">
              <CardContent className="pt-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">AI Planning</h3>
                <p className="text-sm text-muted-foreground">Chat with our AI assistant for themes, budgets, and vendor recommendations.</p>
              </CardContent>
            </Card>
            <Card className="border-primary/10">
              <CardContent className="pt-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Search className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Reverse Bidding</h3>
                <p className="text-sm text-muted-foreground">Post your event and receive competitive bids from professional organizers.</p>
              </CardContent>
            </Card>
            <Card className="border-primary/10">
              <CardContent className="pt-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Image className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">AI Invitations</h3>
                <p className="text-sm text-muted-foreground">Generate beautiful custom invitations with AI in seconds.</p>
              </CardContent>
            </Card>
            <Card className="border-primary/10">
              <CardContent className="pt-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Verified Vendors</h3>
                <p className="text-sm text-muted-foreground">Browse and hire verified organizers with ratings and reviews.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-serif font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold text-lg">1</div>
              <h3 className="font-semibold text-lg">Create an Event</h3>
              <p className="text-sm text-muted-foreground">Tell us your event details. AI helps fill in gaps and suggests budget ranges.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold text-lg">2</div>
              <h3 className="font-semibold text-lg">Receive Bids</h3>
              <p className="text-sm text-muted-foreground">Organizers submit competitive bids with full breakdowns and timelines.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold text-lg">3</div>
              <h3 className="font-semibold text-lg">Choose & Celebrate</h3>
              <p className="text-sm text-muted-foreground">Compare bids, pick the best organizer, and enjoy your perfect event.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary/5">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-serif font-bold">Ready to Plan Your Next Event?</h2>
          <p className="text-muted-foreground">Join thousands of happy clients and professional organizers on EventAI.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg">Get Started Free</Button>
            </Link>
            <Link href="/sign-up">
              <Button size="lg" variant="outline">Join as Organizer</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Calendar className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-sm">EventAI</span>
          </div>
          <p className="text-sm text-muted-foreground">All-in-one event planning marketplace powered by AI.</p>
        </div>
      </footer>
    </div>
  );
}
