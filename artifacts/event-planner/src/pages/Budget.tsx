import { useEffect, useRef } from "react";
import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetBudget, useUpsertBudget, useGetEvent, getGetBudgetQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Save, DollarSign, PieChart, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const budgetSchema = z.object({
  totalAmount: z.coerce.number().min(0, "Total must be positive"),
  venue: z.coerce.number().optional(),
  catering: z.coerce.number().optional(),
  photography: z.coerce.number().optional(),
  decoration: z.coerce.number().optional(),
  entertainment: z.coerce.number().optional(),
  miscellaneous: z.coerce.number().optional(),
});

export default function Budget() {
  const { eventId: eventIdStr } = useParams<{ eventId: string }>();
  const eventId = parseInt(eventIdStr || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: event, isLoading: isLoadingEvent } = useGetEvent(eventId, {
    query: { enabled: !!eventId, queryKey: getGetEventQueryKey(eventId) }
  });

  const { data: budget, isLoading: isLoadingBudget } = useGetBudget(eventId, {
    query: { enabled: !!eventId, queryKey: getGetBudgetQueryKey(eventId) }
  });

  const upsertBudget = useUpsertBudget();

  const form = useForm<z.infer<typeof budgetSchema>>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      totalAmount: 0,
      venue: 0,
      catering: 0,
      photography: 0,
      decoration: 0,
      entertainment: 0,
      miscellaneous: 0,
    },
  });

  const initializedForId = useRef<number | null>(null);

  useEffect(() => {
    if (budget && initializedForId.current !== budget.id) {
      initializedForId.current = budget.id;
      form.reset({
        totalAmount: budget.totalAmount,
        venue: budget.venue || 0,
        catering: budget.catering || 0,
        photography: budget.photography || 0,
        decoration: budget.decoration || 0,
        entertainment: budget.entertainment || 0,
        miscellaneous: budget.miscellaneous || 0,
      });
    } else if (event && !budget && initializedForId.current !== -1) {
      initializedForId.current = -1; // -1 indicates initialized from event with no budget
      form.reset({
        totalAmount: event.totalBudget || 0,
        venue: 0,
        catering: 0,
        photography: 0,
        decoration: 0,
        entertainment: 0,
        miscellaneous: 0,
      });
    }
  }, [budget, event, form]);

  const watchedValues = form.watch();
  
  const allocated = 
    (watchedValues.venue || 0) + 
    (watchedValues.catering || 0) + 
    (watchedValues.photography || 0) + 
    (watchedValues.decoration || 0) + 
    (watchedValues.entertainment || 0) + 
    (watchedValues.miscellaneous || 0);

  const total = watchedValues.totalAmount || 0;
  const remaining = total - allocated;
  const isOverBudget = remaining < 0;

  const onSubmit = (data: z.infer<typeof budgetSchema>) => {
    upsertBudget.mutate(
      { eventId, data },
      {
        onSuccess: (updatedBudget) => {
          queryClient.setQueryData(getGetBudgetQueryKey(eventId), updatedBudget);
          toast({ title: "Budget saved successfully" });
        },
        onError: () => {
          toast({ title: "Failed to save budget", variant: "destructive" });
        }
      }
    );
  };

  if (!eventIdStr || isNaN(eventId)) {
    return <div className="p-8">Invalid Event ID</div>;
  }

  if (isLoadingEvent || isLoadingBudget) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96 lg:col-span-1" />
        </div>
      </div>
    );
  }

  if (!event) {
    return <div className="p-8">Event not found</div>;
  }

  const getPercentage = (value: number) => {
    if (!total || total === 0) return 0;
    return Math.min(100, Math.round((value / total) * 100));
  };

  const categories = [
    { key: 'venue' as const, label: 'Venue & Location', color: 'bg-chart-1' },
    { key: 'catering' as const, label: 'Food & Catering', color: 'bg-chart-2' },
    { key: 'photography' as const, label: 'Photography & Media', color: 'bg-chart-3' },
    { key: 'decoration' as const, label: 'Decoration & Setup', color: 'bg-chart-4' },
    { key: 'entertainment' as const, label: 'Entertainment & Music', color: 'bg-chart-5' },
    { key: 'miscellaneous' as const, label: 'Miscellaneous', color: 'bg-muted-foreground' },
  ];

  return (
    <AppLayout>
    <div className="p-8 max-w-6xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-4">
        <Link href={`/events/${eventId}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to {event.title}
        </Link>
        <Button onClick={form.handleSubmit(onSubmit)} disabled={upsertBudget.isPending} className="gap-2 shadow-sm">
          <Save className="h-4 w-4" />
          {upsertBudget.isPending ? "Saving..." : "Save Budget"}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-6 border-b border-border">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground flex items-center gap-3">
            <PieChart className="h-8 w-8 text-primary" />
            Budget Planner
          </h1>
          <p className="text-muted-foreground mt-1">Manage allocations for {event.title}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Breakdown</CardTitle>
              <CardDescription>Enter your planned amounts for each category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-border">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-muted-foreground mb-1 block">Total Event Budget</label>
                    <Input 
                      type="number" 
                      className="text-lg font-bold max-w-[200px]"
                      {...form.register("totalAmount")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categories.map(({ key, label, color }) => (
                    <div key={key} className="space-y-2 group">
                      <label className="text-sm font-medium flex justify-between items-center">
                        <span className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${color}`} />
                          {label}
                        </span>
                        <span className="text-muted-foreground text-xs">{getPercentage(watchedValues[key] || 0)}%</span>
                      </label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</div>
                        <Input 
                          type="number" 
                          className="pl-8 focus-visible:ring-primary transition-all"
                          {...form.register(key)}
                        />
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${color} transition-all duration-500`}
                          style={{ width: `${getPercentage(watchedValues[key] || 0)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={`border-2 ${isOverBudget ? 'border-destructive/50 bg-destructive/5' : 'border-primary/20 bg-card'}`}>
            <CardHeader className="pb-4">
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Total Budget</span>
                  <span className="font-bold">${total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Allocated</span>
                  <span className="font-medium">${allocated.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className={isOverBudget ? "text-destructive font-semibold" : "text-primary font-semibold"}>
                    {isOverBudget ? "Over Budget" : "Remaining"}
                  </span>
                  <span className={`font-bold text-xl ${isOverBudget ? "text-destructive" : "text-primary"}`}>
                    ${Math.abs(remaining).toLocaleString()}
                  </span>
                </div>

                <div className="pt-4 h-4 w-full bg-muted rounded-full overflow-hidden flex">
                  {categories.map(({ key, color }) => {
                    const pct = getPercentage(watchedValues[key] || 0);
                    if (pct === 0) return null;
                    return (
                      <div 
                        key={key} 
                        className={`h-full ${color} border-r border-background/20 last:border-0`} 
                        style={{ width: `${pct}%` }} 
                        title={`${categories.find(c => c.key === key)?.label}: ${pct}%`}
                      />
                    );
                  })}
                  {!isOverBudget && remaining > 0 && (
                    <div className="h-full bg-muted" style={{ width: `${getPercentage(remaining)}%` }} />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {isOverBudget && (
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertTitle>Budget Exceeded</AlertTitle>
              <AlertDescription>
                You have allocated ${Math.abs(remaining).toLocaleString()} more than your total budget.
              </AlertDescription>
            </Alert>
          )}

          <Card className="bg-primary/5 border-none">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" /> AI Tip
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                For a {event.type.toLowerCase()}, standard allocation suggests 40-50% for venue and catering, 10-15% for photography, and 10% for decoration. Consider asking the AI Assistant for a detailed breakdown recommendation.
              </p>
              <Link href="/chat">
                <Button variant="link" className="px-0 mt-2 h-auto text-primary">Ask Assistant →</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </AppLayout>
  );
}
