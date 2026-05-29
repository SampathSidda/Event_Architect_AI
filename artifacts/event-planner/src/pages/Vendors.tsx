import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListVendorsByCategory, useCreateVendor, getListVendorsByCategoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Store, MapPin, Search, Star, Plus, Mail, Phone, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const VENDOR_CATEGORIES = [
  "Photography", "Catering", "Decoration", "Venue", "Entertainment", "Florist", "Other"
];

const vendorSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  location: z.string().optional(),
  priceRange: z.string().optional(),
  description: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
});

export default function Vendors() {
  const { data: vendorGroups, isLoading } = useListVendorsByCategory();
  const createVendor = useCreateVendor();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const form = useForm<z.infer<typeof vendorSchema>>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: "",
      category: "Catering",
      location: "",
      priceRange: "$$",
      description: "",
      contactEmail: "",
      contactPhone: "",
    },
  });

  const onSubmit = (data: z.infer<typeof vendorSchema>) => {
    createVendor.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListVendorsByCategoryQueryKey() });
          toast({ title: "Vendor registered successfully" });
          setIsDialogOpen(false);
          form.reset();
        },
        onError: () => {
          toast({ title: "Failed to register vendor", variant: "destructive" });
        }
      }
    );
  };

  const allVendors = vendorGroups?.flatMap(g => g.vendors) || [];
  
  const filteredVendors = allVendors.filter(v => 
    (activeTab === "all" || v.category.toLowerCase() === activeTab.toLowerCase()) &&
    (v.name.toLowerCase().includes(search.toLowerCase()) || 
     (v.location && v.location.toLowerCase().includes(search.toLowerCase())) ||
     (v.description && v.description.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <AppLayout>
    <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Vendor Marketplace</h1>
          <p className="text-muted-foreground mt-1">Discover and manage vendors for your events.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Register Vendor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Register New Vendor</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input placeholder="E.g., Sweet Treats Catering" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {VENDOR_CATEGORIES.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="priceRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price Range</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select range" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="$">$ (Budget)</SelectItem>
                            <SelectItem value="$$">$$ (Moderate)</SelectItem>
                            <SelectItem value="$$$">$$$ (Premium)</SelectItem>
                            <SelectItem value="$$$$">$$$$ (Luxury)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="City or Region" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="contact@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="(555) 123-4567" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Brief description of services..." className="resize-none h-20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createVendor.isPending}>
                    {createVendor.isPending ? "Registering..." : "Register Vendor"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col md:flex-row gap-4 items-center mb-6">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search vendors..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <TabsList className="w-full md:w-auto overflow-x-auto justify-start self-start h-auto p-1">
            <TabsTrigger value="all" className="px-4 py-2">All Vendors</TabsTrigger>
            {vendorGroups?.map(group => (
              <TabsTrigger key={group.category} value={group.category} className="px-4 py-2">
                {group.category}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value={activeTab} className="mt-0 outline-none">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Skeleton key={i} className="h-[280px] rounded-xl" />
              ))}
            </div>
          ) : filteredVendors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredVendors.map(vendor => (
                <Card key={vendor.id} className="hover-elevate overflow-hidden flex flex-col">
                  <CardContent className="p-0 flex-1 flex flex-col">
                    <div className="p-6 border-b border-border/50 bg-muted/10 relative">
                      <div className="absolute top-4 right-4 flex gap-2">
                        {vendor.priceRange && (
                          <Badge variant="outline" className="bg-background">
                            {vendor.priceRange}
                          </Badge>
                        )}
                        {vendor.rating && (
                          <Badge variant="secondary" className="gap-1 bg-background shadow-sm">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            {vendor.rating}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                        <Store className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-1 pr-16">{vendor.name}</h3>
                      <p className="text-sm font-medium text-primary">{vendor.category}</p>
                    </div>
                    
                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                        {vendor.description || "No description provided."}
                      </p>
                      
                      <div className="space-y-2 text-sm mt-auto">
                        {vendor.location && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4 shrink-0" />
                            <span className="truncate">{vendor.location}</span>
                          </div>
                        )}
                        {vendor.contactEmail && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4 shrink-0" />
                            <a href={`mailto:${vendor.contactEmail}`} className="truncate hover:text-primary hover:underline">
                              {vendor.contactEmail}
                            </a>
                          </div>
                        )}
                        {vendor.contactPhone && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-4 w-4 shrink-0" />
                            <span className="truncate">{vendor.contactPhone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card rounded-xl border border-dashed">
              <Store className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No vendors found</h3>
              <p className="text-muted-foreground mt-1 mb-4">Try adjusting your search or register a new vendor.</p>
              <Button variant="outline" onClick={() => setIsDialogOpen(true)}>Register Vendor</Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
    </AppLayout>
  );
}
