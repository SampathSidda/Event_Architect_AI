import { Link } from "wouter";
import { useListEvents } from "@workspace/api-client-react";
import { useListVendors } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import {
  Search, Calendar, Store, CircleDollarSign, ArrowRight,
  MessageSquare, TrendingUp
} from "lucide-react";

export default function DashboardOrganizer() {
  const { user } = useAuth();
  const { data: events, isLoading: eventsLoading } = useListEvents();
  const { data: vendors, isLoading: vendorsLoading } = useListVendors();

  const openEvents = events?.filter(e => e.status === "planning" || e.status === "open_for_bids") || [];
  const myServices = vendors?.filter(v => v.userId === user?.id) || [];

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Organizer Dashboard</h1>
            <p className="text-muted-foreground mt-1">Find events and grow your business.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/organizer-events">
              <Button className="gap-2">
                <Search className="h-4 w-4" />
                Browse Events
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Open Events</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{openEvents.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Available for bidding</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">My Services</CardTitle>
              <Store className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{myServices.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Listed on marketplace</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Bids</CardTitle>
              <CircleDollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">0</div>
              <p className="text-xs text-muted-foreground mt-1">Submitted proposals</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">--</div>
              <p className="text-xs text-muted-foreground mt-1">Accepted bids</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Open Events</h2>
              <Link href="/organizer-events" className="text-sm text-primary hover:underline flex items-center gap-1">
                Browse all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {eventsLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
              </div>
            ) : openEvents.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No open events right now. Check back soon!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {openEvents.slice(0, 5).map(event => (
                  <Link key={event.id} href={`/events/${event.id}`}>
                    <Card className="border-primary/10 hover-elevate cursor-pointer">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Calendar className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">{event.type} {event.date && ` - ${event.date}`} {event.guestCount && ` - ${event.guestCount} guests`}</p>
                          </div>
                        </div>
                        <Badge variant="secondary">{event.status}</Badge>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">My Services</h2>
              <Link href="/vendors" className="text-sm text-primary hover:underline flex items-center gap-1">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {vendorsLoading ? (
              <div className="space-y-3">
                {[1,2].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
              </div>
            ) : myServices.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <Store className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No services listed yet. Add your first service!</p>
                  <Link href="/vendors">
                    <Button className="mt-4">Add Service</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {myServices.map(service => (
                  <Card key={service.id} className="border-primary/10">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Store className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-sm text-muted-foreground">{service.category} {service.priceRange && ` - ${service.priceRange}`}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
