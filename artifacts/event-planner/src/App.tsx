import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

import Landing from "@/pages/Landing";
import Onboarding from "@/pages/Onboarding";
import DashboardCustomer from "@/pages/DashboardCustomer";
import DashboardOrganizer from "@/pages/DashboardOrganizer";
import DashboardAdmin from "@/pages/DashboardAdmin";
import Chat from "@/pages/Chat";
import Events from "@/pages/Events";
import EventDetail from "@/pages/EventDetail";
import Vendors from "@/pages/Vendors";
import Budget from "@/pages/Budget";
import OrganizerEvents from "@/pages/OrganizerEvents";
import InvitationGenerator from "@/pages/InvitationGenerator";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

if (!clerkPubKey) {
  throw new Error("Missing Clerk publishable key");
}

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk" as const,
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#1a5c4e",
    colorForeground: "#111827",
    colorMutedForeground: "#6b7280",
    colorDanger: "#dc2626",
    colorBackground: "#ffffff",
    colorInput: "#f3f4f6",
    colorInputForeground: "#111827",
    colorNeutral: "#e5e7eb",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-2xl font-bold text-gray-900",
    headerSubtitle: "text-sm text-gray-500",
    socialButtonsBlockButtonText: "text-sm font-medium text-gray-700",
    formFieldLabel: "text-sm font-medium text-gray-700",
    footerActionLink: "text-sm font-medium text-emerald-700 hover:text-emerald-800",
    footerActionText: "text-sm text-gray-500",
    dividerText: "text-sm text-gray-500",
    identityPreviewEditButton: "text-sm text-emerald-700",
    formFieldSuccessText: "text-sm text-emerald-600",
    alertText: "text-sm text-gray-700",
    logoBox: "mx-auto",
    logoImage: "w-12 h-12",
    socialButtonsBlockButton: "border border-gray-200 hover:bg-gray-50",
    formButtonPrimary: "bg-emerald-700 hover:bg-emerald-800 text-white",
    formFieldInput: "bg-gray-50 border-gray-200 text-gray-900",
    footerAction: "text-center",
    dividerLine: "bg-gray-200",
    alert: "bg-red-50 border-red-200 text-red-700",
    otpCodeFieldInput: "bg-gray-50 border-gray-200",
    formFieldRow: "gap-4",
    main: "gap-4",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const role = user?.unsafeMetadata?.role as string | undefined;

  useEffect(() => {
    if (user && role) {
      if (role === "customer") setLocation("/dashboard/customer");
      else if (role === "organizer") setLocation("/dashboard/organizer");
      else if (role === "admin") setLocation("/dashboard/admin");
      else setLocation("/onboarding");
    }
  }, [user, role, setLocation]);

  return (
    <>
      <Show when="signed-in">
        {role ? null : <Redirect to="/onboarding" />}
      </Show>
      <Show when="signed-out">
        <Landing />
      </Show>
    </>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/dashboard/customer" component={DashboardCustomer} />
      <Route path="/dashboard/organizer" component={DashboardOrganizer} />
      <Route path="/dashboard/admin" component={DashboardAdmin} />
      <Route path="/chat" component={Chat} />
      <Route path="/events" component={Events} />
      <Route path="/events/:id" component={EventDetail} />
      <Route path="/vendors" component={Vendors} />
      <Route path="/budget/:eventId" component={Budget} />
      <Route path="/organizer-events" component={OrganizerEvents} />
      <Route path="/invitation" component={InvitationGenerator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back to EventAI",
            subtitle: "Sign in to plan your perfect event",
          },
        },
        signUp: {
          start: {
            title: "Join EventAI",
            subtitle: "Create an account to start planning",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
