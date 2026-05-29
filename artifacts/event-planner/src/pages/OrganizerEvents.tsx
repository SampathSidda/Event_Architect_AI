import { useState } from "react";
import { Link } from "wouter";
import { useListEvents } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Calendar, MapPin, Users, CircleDollarSign } from "lucide-react";

export default function OrganizerEvents() {
  const { data: events, isLoading } = useListEvents();
  const [search, setSearch] = useState("");

  const openEvents = events?.filter(e =>
    (e.status === "planning" || e.status === "open_for_bids") &&
    (!search || e.title.toLowerCase().includes(search.toLowerCase()) || e.type.toLowerCase().includes(search.toLowerCase()))
  ) || [];

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Available Events</h1>
            <p className="text-muted-foreground mt-1">Events open for bidding. Submit your proposal.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
          </div>
        ) : openEvents.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No open events available right now.</p>
              <p className="text-sm text-muted-foreground mt-1">Check back later or refine your search.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openEvents.map(event => (
              <Link key={event.id} href={`/events/${event.id}`}>
                <Card className="border-primary/10 hover-elevate cursor-pointer h-full">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{event.title}</h3>
                        <p className="text-sm text-muted-foreground">{event.type}</p>
                      </div>
                      <Badge variant="secondary">{event.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      {event.date && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {event.date}
                        </div>
                      )}
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </div>
                      )}
                      {event.guestCount && (
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {event.guestCount} guests
                        </div>
                      )}
                      {(event.minBudget || event.maxBudget) && (
                        <div className="flex items-center gap-1">
                          <CircleDollarSign className="h-3 w-3" />
                          ${Number(event.minBudget || 0).toLocaleString()} - ${Number(event.maxBudget || 0).toLocaleString()}
                        </div>
                      )}
                    </div>
                    {event.requiredServices && (
                      <div className="flex flex-wrap gap-1">
                        {event.requiredServices.split(",").map(s => (
                          <Badge key={s} variant="outline" className="text-xs">{s.trim()}</Badge>
                        ))}
                      </div>
                    )}
                    <Button className="w-full" size="sm">View & Bid</Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
