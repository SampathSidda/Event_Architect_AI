import { useState } from "react";
import { Link } from "wouter";
import { useListEvents } from "@workspace/api-client-react";
import { useListVendors } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Users, Calendar, Store, CircleDollarSign, FileText,
  CheckCircle, XCircle, ArrowRight, Shield
} from "lucide-react";

export default function DashboardAdmin() {
  const { data: events, isLoading: eventsLoading } = useListEvents();
  const { data: vendors, isLoading: vendorsLoading } = useListVendors();
  const [activeTab, setActiveTab] = useState("events");

  const stats = {
    totalEvents: events?.length || 0,
    openEvents: events?.filter(e => e.status === "planning" || e.status === "open_for_bids").length || 0,
    confirmedEvents: events?.filter(e => e.status === "confirmed").length || 0,
    totalVendors: vendors?.length || 0,
    totalBudget: events?.reduce((sum, e) => sum + (Number(e.totalBudget) || 0), 0) || 0,
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Platform overview and management.</p>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Admin Access</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Events</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalEvents}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats.openEvents} open for bids</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Vendors</CardTitle>
              <Store className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalVendors}</div>
              <p className="text-xs text-muted-foreground mt-1">Active on marketplace</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget</CardTitle>
              <CircleDollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.totalBudget.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Across all events</p>
            </CardContent>
          </Card>
          <Card className="border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Confirmed</CardTitle>
              <CheckCircle className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.confirmedEvents}</div>
              <p className="text-xs text-muted-foreground mt-1">Events confirmed</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2 border-b border-border pb-2">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === "events" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setActiveTab("events")}
            >
              All Events
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === "vendors" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setActiveTab("vendors")}
            >
              All Vendors
            </button>
          </div>

          {activeTab === "events" ? (
            <div className="space-y-3">
              {eventsLoading ? (
                <div className="space-y-3">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}
                </div>
              ) : events?.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No events yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {events?.map(event => (
                    <Link key={event.id} href={`/events/${event.id}`}>
                      <Card className="border-primary/10 hover-elevate cursor-pointer">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Calendar className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{event.title}</p>
                              <p className="text-sm text-muted-foreground">{event.type} - {event.status} - {event.guestCount} guests</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium">${Number(event.totalBudget || 0).toLocaleString()}</span>
                            <Badge variant={event.status === "confirmed" ? "default" : "secondary"}>{event.status}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {vendorsLoading ? (
                <div className="space-y-3">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}
                </div>
              ) : vendors?.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Store className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No vendors yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {vendors?.map(vendor => (
                    <Card key={vendor.id} className="border-primary/10">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Store className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{vendor.name}</p>
                            <p className="text-sm text-muted-foreground">{vendor.category} - {vendor.location || "No location"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {vendor.rating && (
                            <Badge variant="outline">{vendor.rating} / 5</Badge>
                          )}
                          <Badge variant="secondary">{vendor.priceRange || "No price"}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
