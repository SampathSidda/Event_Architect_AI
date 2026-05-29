import { useGetEventStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Store, FileText, ArrowRight, Activity, CircleDollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetEventStats();

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Here is the overview of your events and operations.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/chat">
            <Button variant="outline" className="gap-2">
              <Activity className="h-4 w-4" />
              Ask AI Assistant
            </Button>
          </Link>
          <Link href="/events">
            <Button className="gap-2">
              <CalendarIcon className="h-4 w-4" />
              New Event
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-primary/10 hover-elevate">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Events</CardTitle>
              <CalendarIcon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalEvents || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats?.upcomingEvents || 0} upcoming</p>
            </CardContent>
          </Card>
          
          <Card className="border-primary/10 hover-elevate">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget</CardTitle>
              <CircleDollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats?.totalBudget?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Managed across all events</p>
            </CardContent>
          </Card>

          <Card className="border-primary/10 hover-elevate">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Vendors</CardTitle>
              <Store className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.activeVendors || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Available in marketplace</p>
            </CardContent>
          </Card>

          <Card className="border-primary/10 hover-elevate">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Bids</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.pendingBids || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Require your attention</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-serif">Recent Events</h2>
            <Link href="/events" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 rounded-lg" />
              <Skeleton className="h-24 rounded-lg" />
            </div>
          ) : stats?.recentEvents && stats.recentEvents.length > 0 ? (
            <div className="space-y-4">
              {stats.recentEvents.map(event => (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <Card className="hover-elevate cursor-pointer transition-all border-border hover:border-primary/30">
                    <CardContent className="p-5 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <CalendarIcon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{event.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          <span className="truncate">{event.type}</span>
                          {event.date && (
                            <>
                              <span>•</span>
                              <span>{new Date(event.date).toLocaleDateString()}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-2">
                        <Badge variant={event.status === 'planning' ? 'secondary' : 'default'}>
                          {event.status}
                        </Badge>
                        <span className="text-sm font-medium">
                          {event.guestCount ? `${event.guestCount} guests` : 'TBD guests'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="border-dashed bg-muted/30">
              <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <CalendarIcon className="h-8 w-8 text-primary/60" />
                </div>
                <h3 className="text-lg font-medium mb-2">No events yet</h3>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Get started by creating your first event. Set a budget, find vendors, and start planning.
                </p>
                <Link href="/events">
                  <Button>Create Event</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
        
        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Activity className="w-32 h-32" />
            </div>
            <CardHeader className="relative z-10 pb-4">
              <CardTitle className="font-serif text-2xl">AI Assistant</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Your copilot for event planning
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-4">
              <p className="text-sm text-primary-foreground/90 leading-relaxed">
                Stuck on budget allocation? Need venue recommendations in Chicago? Ask the AI assistant to help you untangle complex planning tasks.
              </p>
              <Link href="/chat" className="block w-full">
                <Button variant="secondary" className="w-full bg-background text-foreground hover:bg-background/90">
                  Start Conversation
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
