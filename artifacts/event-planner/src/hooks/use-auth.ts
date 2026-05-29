import { useState, useEffect } from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/react";

export type UserRole = "customer" | "organizer" | "admin" | null;

export interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: UserRole;
}

export function useAuth() {
  const { user, isLoaded: userLoaded } = useUser();
  const { isSignedIn, isLoaded: authLoaded } = useClerkAuth();
  const [localUser, setLocalUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoaded || !userLoaded) {
      setIsLoading(true);
      return;
    }
    if (!isSignedIn || !user) {
      setLocalUser(null);
      setIsLoading(false);
      return;
    }

    // Check if user has a role stored in our DB
    const role = user.unsafeMetadata?.role as UserRole || null;

    setLocalUser({
      id: user.id,
      email: user.primaryEmailAddress?.emailAddress || null,
      firstName: user.firstName || null,
      lastName: user.lastName || null,
      profileImageUrl: user.imageUrl || null,
      role,
    });
    setIsLoading(false);
  }, [authLoaded, userLoaded, isSignedIn, user]);

  const isAuthenticated = !!localUser;
  const needsOnboarding = isAuthenticated && !localUser?.role;

  return {
    user: localUser,
    isLoading,
    isAuthenticated,
    needsOnboarding,
    role: localUser?.role || null,
  };
}

export function useRequireAuth() {
  const { isAuthenticated, isLoading, needsOnboarding } = useAuth();
  return { isAuthenticated, isLoading, needsOnboarding };
}
