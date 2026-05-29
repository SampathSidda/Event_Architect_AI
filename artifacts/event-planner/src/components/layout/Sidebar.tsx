import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useUser, useClerk } from "@clerk/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, MessageSquare, Calendar, Store,
  Calculator, Search, Image, Settings, LogOut
} from "lucide-react";

const customerNav = [
  { href: "/dashboard/customer", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
  { href: "/events", label: "My Events", icon: Calendar },
  { href: "/vendors", label: "Vendors", icon: Store },
  { href: "/invitation", label: "AI Invitations", icon: Image },
];

const organizerNav = [
  { href: "/dashboard/organizer", label: "Dashboard", icon: LayoutDashboard },
  { href: "/organizer-events", label: "Available Events", icon: Search },
  { href: "/vendors", label: "My Services", icon: Store },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
];

const adminNav = [
  { href: "/dashboard/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/events", label: "All Events", icon: Calendar },
  { href: "/vendors", label: "All Vendors", icon: Store },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
];

export function Sidebar() {
  const [location] = useLocation();
  const { role } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();

  const navItems = role === "organizer" ? organizerNav : role === "admin" ? adminNav : customerNav;
  const label = role === "organizer" ? "Organizer" : role === "admin" ? "Admin" : "Client";

  return (
    <aside className="w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Calendar className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-primary">EventAI</h1>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors font-medium text-sm",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="flex items-center gap-3">
          {user?.imageUrl ? (
            <img src={user.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
              {user?.firstName?.[0] || "U"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.firstName || "User"}</p>
            <p className="text-xs text-muted-foreground truncate">{label}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
