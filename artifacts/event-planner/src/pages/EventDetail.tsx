import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { 
  useGetEvent, 
  useUpdateEvent, 
  useDeleteEvent, 
  useListBids, 
  getGetEventQueryKey,
  getListBidsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, DollarSign, Edit, Trash2, ChevronLeft, Store, FileText, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const updateEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.string().min(1, "Type is required"),
  date: z.string().optional(),
  location: z.string().optional(),
  guestCount: z.coerce.number().optional(),
  totalBudget: z.coerce.number().optional(),
  status: z.string().optional(),
  description: z.string().optional(),
  theme: z.string().optional(),
});

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const eventId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: event, isLoading: isLoadingEvent } = useGetEvent(eventId, {
    query: { enabled: !!eventId, queryKey: getGetEventQueryKey(eventId) }
  });

  const { data: bids, isLoading: isLoadingBids } = useListBids(eventId, {
    query: { enabled: !!eventId, queryKey: getListBidsQueryKey(eventId) }
  });

  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof updateEventSchema>>({
    resolver: zodResolver(updateEventSchema),
    values: event ? {
      title: event.title,
      type: event.type,
      date: event.date ? event.date.split('T')[0] : "",
      location: event.location || "",
      guestCount: event.guestCount || undefined,
      totalBudget: event.totalBudget || undefined,
      status: event.status,
      description: event.description || "",
      theme: event.theme || "",
    } : {
      title: "",
      type: "Wedding",
    },
  });

  if (!id || isNaN(eventId)) {
    return <div className="p-8">Invalid Event ID</div>;
  }

  if (isLoadingEvent) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-64 col-span-2" />
          <Skeleton className="h-64 col-span-1" />
        </div>
      </div>
    );
  }

  if (!event) {
    return <div className="p-8">Event not found</div>;
  }

  const handleUpdate = (data: z.infer<typeof updateEventSchema>) => {
    updateEvent.mutate(
      { id: eventId, data: { ...data, date: data.date ? new Date(data.date).toISOString() : undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId) });
          toast({ title: "Event updated successfully" });
          setIsEditDialogOpen(false);
        },
        onError: () => {
          toast({ title: "Failed to update event", variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = () => {
    deleteEvent.mutate(
      { id: eventId },
      {
        onSuccess: () => {
          toast({ title: "Event deleted" });
          setLocation("/events");
        },
        onError: () => {
          toast({ title: "Failed to delete event", variant: "destructive" });
        }
      }
    );
  };

  return (
    <AppLayout>
    <div className="p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      <Link href="/events" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Events
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant={event.status === 'planning' ? 'secondary' : 'default'} className="uppercase">
              {event.status}
            </Badge>
            <Badge variant="outline">{event.type}</Badge>
          </div>
          <h1 className="text-4xl font-serif font-bold text-foreground">{event.title}</h1>
        </div>
        
        <div className="flex gap-2">
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Edit className="h-4 w-4" /> Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Event</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Title</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Event Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Wedding">Wedding</SelectItem>
                              <SelectItem value="Corporate">Corporate</SelectItem>
                              <SelectItem value="Birthday">Birthday</SelectItem>
                              <SelectItem value="Conference">Conference</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="planning">Planning</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="guestCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estimated Guests</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="totalBudget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Budget ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="theme"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Theme / Style</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g. Rustic, Modern, Black Tie" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description / Notes</FormLabel>
                        <FormControl>
                          <Textarea className="h-24 resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={updateEvent.isPending}>
                      {updateEvent.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="gap-2">
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Event?</DialogTitle>
                <CardDescription>
                  This action cannot be undone. This will permanently delete the event "{event.title}".
                </CardDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={deleteEvent.isPending}>
                  {deleteEvent.isPending ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Calendar className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Date</p>
                    <p className="font-medium">{event.date ? new Date(event.date).toLocaleDateString() : 'TBD'}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Location</p>
                    <p className="font-medium">{event.location || 'TBD'}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Guest Count</p>
                    <p className="font-medium">{event.guestCount || 'TBD'}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <DollarSign className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Total Budget</p>
                    <p className="font-medium">{event.totalBudget ? `$${event.totalBudget.toLocaleString()}` : 'TBD'}</p>
                  </div>
                </div>
              </div>

              {event.theme && (
                <div className="pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground font-medium mb-1">Theme</p>
                  <p>{event.theme}</p>
                </div>
              )}

              {event.description && (
                <div className="pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground font-medium mb-1">Description / Notes</p>
                  <p className="text-sm whitespace-pre-wrap">{event.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Vendor Bids</CardTitle>
                <CardDescription>Offers from interested vendors</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingBids ? (
                <div className="space-y-3 mt-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : bids && bids.length > 0 ? (
                <div className="space-y-4 mt-4">
                  {bids.map((bid) => (
                    <div key={bid.id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/30 transition-colors bg-muted/5">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Store className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{bid.vendorName}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{bid.vendorCategory}</span>
                            <span>•</span>
                            <span className="font-medium text-foreground">${bid.amount.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant={bid.status === 'accepted' ? 'default' : bid.status === 'rejected' ? 'destructive' : 'secondary'}>
                        {bid.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No bids received yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Budget Planning</CardTitle>
              <CardDescription>Manage allocation across categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-background rounded-lg border border-primary/10 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Budget</p>
                    <p className="font-bold text-lg">{event.totalBudget ? `$${event.totalBudget.toLocaleString()}` : 'Not set'}</p>
                  </div>
                </div>
                
                <Link href={`/budget/${eventId}`} className="block w-full">
                  <Button className="w-full gap-2">
                    Open Budget Planner <ChevronLeft className="h-4 w-4 rotate-180" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/chat">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Ask AI for Venue Ideas
                </Button>
              </Link>
              <Link href="/vendors">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Store className="h-4 w-4 text-primary" /> Browse Vendors
                </Button>
              </Link>
              <Link href="/chat">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Generate Schedule
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </AppLayout>
  );
}
