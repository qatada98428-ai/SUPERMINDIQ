"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, Session } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { UserProfile, UserRole } from "@/lib/supabase/types";
import {
  getGuestProgress,
  hasGuestProgress,
  recordGuestAnswer,
  migrateGuestProgressToSupabase,
  GuestProgressData,
} from "@/lib/guest-storage";
import {
  recordRealTrainingSession,
  syncExtendedProfileFromSupabase,
  unpackProfilePhoneColumn,
  evaluateSubscription,
  getExtendedProfile,
  type ExtendedUserProfile,
} from "@/lib/platform-store";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  extendedProfile: ExtendedUserProfile | null;
  isSubscribed: boolean;
  isVerifiedTrainer: boolean;
  refreshProfile: () => Promise<ExtendedUserProfile | null>;
  role: UserRole | "guest";
  isGuest: boolean;
  isLoading: boolean;
  isSupabaseReady: boolean;
  isGoogleConfigured: boolean;
  guestProgress: GuestProgressData;
  hasUnmigratedGuestData: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithEmail: (
    email: string,
    pass: string,
    name: string,
    phone?: string,
    requestedRole?: "student" | "trainer"
  ) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  resetPasswordForEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  enterGuestMode: () => void;
  migrateGuestDataNow: () => Promise<{ success: boolean; migratedAnswers: number; error?: string }>;
  recordProgressAnswer: (params: {
    answerId: string;
    exerciseType: string;
    level: string;
    isCorrect: boolean;
    score?: number;
    durationSeconds?: number;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY_GUEST_FLAG = "supermind_active_mode";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [extendedProfile, setExtendedProfile] = useState<ExtendedUserProfile | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [guestProgress, setGuestProgress] = useState<GuestProgressData>(getGuestProgress());
  const [isGoogleConfigured, setIsGoogleConfigured] = useState<boolean>(false);
  const [localAdminActive, setLocalAdminActive] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "development") {
      setLocalAdminActive(false);
      return;
    }
    const h = window.location.hostname;
    const isLocalHost = h === "localhost" || h === "127.0.0.1" || h === "::1";
    const override = window.localStorage.getItem("supermind_dev_admin_override");
    setLocalAdminActive(override !== "false" && isLocalHost);
  }, []);

  const supabaseReady = isSupabaseConfigured();

  // Fetch or refresh user profile from public.profiles
  const fetchProfile = useCallback(async (userId: string, userEmail?: string | null): Promise<ExtendedUserProfile | null> => {
    const supabase = getSupabaseClient();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (!error && data) {
        const rawRow = data as UserProfile;
        const unpacked = unpackProfilePhoneColumn(rawRow.phone);
        const syncedExt = await syncExtendedProfileFromSupabase(userId);
        const resolvedExt =
          syncedExt ||
          getExtendedProfile(userId, {
            email: rawRow.email,
            name: rawRow.name,
            role: rawRow.role,
            phone: rawRow.phone,
            avatarUrl: rawRow.avatar_url,
          });
        let effectiveRole: UserRole =
          rawRow.role === "admin"
            ? "admin"
            : rawRow.role === "trainer" ||
              unpacked.meta?.role === "trainer" ||
              unpacked.meta?.isVerifiedTrainer === true
            ? "trainer"
            : "student";

        let serverVerifiedTrainer =
          effectiveRole === "admin" ||
          effectiveRole === "trainer" ||
          Boolean(resolvedExt.isVerifiedTrainer);

        // Authoritative server check across profiles, admin_audit_logs, and active trainer_applications (email or phone)
        try {
          const { data: sessionRes } = await supabase.auth.getSession();
          const accessToken = sessionRes?.session?.access_token;
          if (accessToken && typeof window !== "undefined") {
            const entResp = await fetch("/api/auth/entitlements", {
              headers: { Authorization: `Bearer ${accessToken}` },
              cache: "no-store",
            });
            if (entResp.ok) {
              const ent = (await entResp.json()) as {
                authenticated?: boolean;
                role?: UserRole;
                isVerifiedTrainer?: boolean;
              };
              if (ent.authenticated) {
                if (ent.role === "admin") {
                  effectiveRole = "admin";
                  serverVerifiedTrainer = true;
                } else if (ent.role === "trainer" || ent.isVerifiedTrainer) {
                  effectiveRole = "trainer";
                  serverVerifiedTrainer = true;
                }
              }
            }
          }
        } catch {
          // Non-blocking fallback below
        }

        // Direct DB fallback if entitlements route couldn't run
        if (effectiveRole === "student" && rawRow.email) {
          try {
            const { data: approvedApp } = await supabase
              .from("trainer_applications")
              .select("id")
              .eq("status", "active")
              .ilike("email", rawRow.email.trim())
              .limit(1)
              .maybeSingle();
            if (approvedApp?.id) {
              effectiveRole = "trainer";
              serverVerifiedTrainer = true;
            }
          } catch {
            // Non-blocking fallback
          }
        }

        const safeExt =
          effectiveRole === "admin" || effectiveRole === "trainer"
            ? {
                ...resolvedExt,
                role: effectiveRole,
                isVerifiedTrainer: serverVerifiedTrainer || effectiveRole === "trainer",
              }
            : { ...resolvedExt, role: "student" as const };

        setExtendedProfile(safeExt);
        setProfile({
          ...rawRow,
          role: effectiveRole,
          phone: unpacked.cleanPhone || null,
        });
        return safeExt;
      } else {
        // Fallback default profile if trigger hasn't fired yet
        setProfile({
          id: userId,
          email: userEmail || null,
          name: "بطل العقل الخارق",
          role: "student",
          status: "active",
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString(),
        });
        return null;
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
      return null;
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    const supabase = getSupabaseClient();

    if (!supabase) {
      // Supabase is not configured yet - default smoothly to Guest Mode
      setIsGuest(true);
      setIsLoading(false);
      return;
    }

    // Check if Google OAuth is configured via environment flag if desired
    setIsGoogleConfigured(true);

    // Get current session (await profile + subscription sync before marking ready!)
    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        setIsGuest(false);
        await fetchProfile(currentSession.user.id, currentSession.user.email);
      } else {
        const mode = localStorage.getItem(STORAGE_KEY_GUEST_FLAG);
        setIsGuest(mode !== "auth");
      }
      setIsLoading(false);
    });

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (newSession?.user) {
          setSession(newSession);
          setUser(newSession.user);
          setIsGuest(false);
          try {
            localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "auth");
          } catch {}
          await fetchProfile(newSession.user.id, newSession.user.email);
        } else if (event === "SIGNED_OUT") {
          setSession(null);
          setUser(null);
          setProfile(null);
          setExtendedProfile(null);
          setIsGuest(true);
          try {
            localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "guest");
          } catch {}
        }
        setIsLoading(false);
      }
    );

    // iOS Safari / Mobile PWA lifecycle resilience:
    // Restart auto-refresh cleanly on tab resume / bfcache pageshow / reconnect
    // so expired 1-hour access tokens refresh smoothly instead of forcing re-login.
    supabase.auth.startAutoRefresh();

    const handleResumeSession = async () => {
      if (document.visibilityState === "hidden") {
        supabase.auth.stopAutoRefresh();
        return;
      }
      supabase.auth.startAutoRefresh();
      try {
        const { data: { session: resumed } } = await supabase.auth.getSession();
        if (resumed?.user) {
          setSession(resumed);
          setUser(resumed.user);
          setIsGuest(false);
          // If access token is expired or within 2 minutes of expiry, refresh cleanly
          const nowSec = Math.floor(Date.now() / 1000);
          if (resumed.expires_at && resumed.expires_at - nowSec < 120) {
            const { data: refreshed } = await supabase.auth.refreshSession();
            if (refreshed.session?.user) {
              setSession(refreshed.session);
              setUser(refreshed.session.user);
            }
          }
        }
      } catch {
        // Never wipe a logged-in user on transient iOS wake-up network errors
      }
    };

    const handlePageShow = (ev: PageTransitionEvent) => {
      if (ev.persisted) {
        handleResumeSession();
      }
    };

    document.addEventListener("visibilitychange", handleResumeSession);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("online", handleResumeSession);

    return () => {
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", handleResumeSession);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("online", handleResumeSession);
    };
  }, [fetchProfile]);

  // Live refresh subscription & profile whenever student returns to tab or local profile updates
  const refreshProfile = useCallback(async (): Promise<ExtendedUserProfile | null> => {
    if (!user?.id) return null;
    return await fetchProfile(user.id, user.email);
  }, [user?.id, user?.email, fetchProfile]);

  useEffect(() => {
    if (typeof window === "undefined" || !user?.id) return;

    let lastSyncMs = Date.now();

    const syncIfStale = () => {
      const now = Date.now();
      if (now - lastSyncMs < 10_000) return;
      lastSyncMs = now;
      fetchProfile(user.id, user.email);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncIfStale();
    };

    const handleProfileEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<ExtendedUserProfile>).detail;
      if (detail && detail.id === user.id) {
        setExtendedProfile(detail);
      }
    };

    window.addEventListener("focus", syncIfStale);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("supermind:profile-updated", handleProfileEvent);
    return () => {
      window.removeEventListener("focus", syncIfStale);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("supermind:profile-updated", handleProfileEvent);
    };
  }, [user?.id, user?.email, fetchProfile]);

  // Keep guestProgress in sync
  useEffect(() => {
    setGuestProgress(getGuestProgress());
  }, [isGuest]);

  // Actions
  const enterGuestMode = useCallback(() => {
    setIsGuest(true);
    localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "guest");
    setGuestProgress(getGuestProgress());
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          success: false,
          error: "خدمة المصادقة السحابية (Supabase) غير مهيأة بعد. يرجى إدخال مفاتيح الربط في ملف البيئة.",
        };
      }

      setIsLoading(true);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pass,
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          setUser(data.user);
          setSession(data.session);
          setIsGuest(false);
          localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "auth");
          await fetchProfile(data.user.id, data.user.email);
        }

        setIsLoading(false);
        return { success: true };
      } catch (err: unknown) {
        setIsLoading(false);
        const msg = err instanceof Error ? err.message : "فشل تسجيل الدخول";
        return { success: false, error: msg };
      }
    },
    [fetchProfile]
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      pass: string,
      name: string,
      phone?: string,
      requestedRole: "student" | "trainer" = "student"
    ): Promise<{ success: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          success: false,
          error: "خدمة المصادقة السحابية (Supabase) غير مهيأة بعد. يرجى إدخال مفاتيح الربط في ملف البيئة.",
        };
      }

      setIsLoading(true);
      try {
        // Enforce safe role: normal signups are strictly "student" by default in auth.users
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: pass,
          options: {
            data: {
              name: name.trim(),
              full_name: name.trim(),
              phone: phone?.trim() || null,
              requested_role: requestedRole,
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          setUser(data.user);
          setSession(data.session);
          setIsGuest(false);
          localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "auth");
          await fetchProfile(data.user.id, data.user.email);
        }

        setIsLoading(false);
        return { success: true };
      } catch (err: unknown) {
        setIsLoading(false);
        const msg = err instanceof Error ? err.message : "فشل إنشاء الحساب";
        return { success: false, error: msg };
      }
    },
    [fetchProfile]
  );

  const signInWithGoogle = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return {
        success: false,
        error: "خدمة المصادقة السحابية (Supabase) غير مهيأة بعد.",
      };
    }

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/dashboard`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "فشل المتابعة باستخدام Google";
      return { success: false, error: msg };
    }
  }, []);

  const resetPasswordForEmail = useCallback(async (email: string): Promise<{ success: boolean; error?: string }> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { success: false, error: "خدمة المصادقة غير مهيأة بعد." };
    }

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${origin}/login?reset=true`,
      });

      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "فشل إرسال رابط الاستعادة";
      return { success: false, error: msg };
    }
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut({ scope: "local" });
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    setExtendedProfile(null);
    setIsGuest(true);
    try {
      localStorage.setItem(STORAGE_KEY_GUEST_FLAG, "guest");
    } catch {}
  }, []);

  const migrateGuestDataNow = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) {
      return { success: false, migratedAnswers: 0, error: "يجب تسجيل الدخول أولاً لنقل البيانات" };
    }

    const res = await migrateGuestProgressToSupabase(supabase, user.id);
    if (res.success) {
      setGuestProgress(getGuestProgress());
      await fetchProfile(user.id, user.email);
    }
    return res;
  }, [user, fetchProfile]);

  // Unified answer recorder
  const recordProgressAnswer = useCallback(
    async (params: {
      answerId: string;
      exerciseType: string;
      level: string;
      isCorrect: boolean;
      score?: number;
      durationSeconds?: number;
    }) => {
      // 1. Always record locally (fast, zero latency, offline-friendly)
      const updatedGuest = recordGuestAnswer(params);
      setGuestProgress(updatedGuest);

      // 1b. Also record in real platform sessions & profile stats
      const activeUserId = user?.id || "guest-local";
      const mapType = (t: string): "abacus" | "flash-anzan" | "competition" | "quiz" | "balloon" | "multiplication" => {
        if (t.includes("flash")) return "flash-anzan";
        if (t.includes("comp")) return "competition";
        if (t.includes("quiz") || t.includes("intel")) return "quiz";
        if (t.includes("balloon")) return "balloon";
        if (t.includes("mult")) return "multiplication";
        return "abacus";
      };
      await recordRealTrainingSession({
        userId: activeUserId,
        userName: profile?.name,
        type: mapType(params.exerciseType),
        title: params.exerciseType,
        level: params.level,
        totalQuestions: 1,
        correctAnswers: params.isCorrect ? 1 : 0,
        durationSeconds: params.durationSeconds || 5,
      });

      // 2. If user is logged in and Supabase is configured, sync to database
      const supabase = getSupabaseClient();
      if (supabase && user) {
        try {
          const { data: currentProg } = await supabase
            .from("user_progress")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

          const newTotal = (currentProg?.total_answers || 0) + 1;
          const newCorrect = (currentProg?.correct_answers || 0) + (params.isCorrect ? 1 : 0);
          const newWrong = (currentProg?.wrong_answers || 0) + (params.isCorrect ? 0 : 1);
          const newAccuracy = Math.round((newCorrect / newTotal) * 100);
          const newBestScore = Math.max(currentProg?.best_score || 0, params.score || 0);

          await supabase.from("user_progress").upsert({
            user_id: user.id,
            total_answers: newTotal,
            correct_answers: newCorrect,
            wrong_answers: newWrong,
            accuracy_rate: newAccuracy,
            current_level: params.level,
            last_exercise: params.exerciseType,
            best_score: newBestScore,
            last_activity: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        } catch (err) {
          console.warn("Background progress sync notice:", err);
        }
      }
    },
    [user, profile?.name]
  );

  const effectiveRole: UserRole | "guest" = localAdminActive
    ? "admin"
    : isGuest
    ? "guest"
    : profile?.role || "student";

  const effectiveProfile: UserProfile | null =
    profile ??
    (localAdminActive
      ? {
          id: "local-admin-preview",
          email: "qatada98@gmail.com",
          name: "حساب الأدمن (معاينة محلية)",
          role: "admin",
          status: "active",
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString(),
        }
      : null);

  const effectiveIsGuest = localAdminActive ? false : isGuest;

  const isVerifiedTrainer = Boolean(
    effectiveRole === "admin" ||
      effectiveRole === "trainer" ||
      extendedProfile?.isVerifiedTrainer === true
  );

  const isSubscribed = Boolean(
    effectiveRole === "admin" ||
      effectiveRole === "trainer" ||
      isVerifiedTrainer ||
      (extendedProfile && evaluateSubscription(extendedProfile.subscription).isActive)
  );

  const hasUnmigratedGuestData = !effectiveIsGuest && hasGuestProgress();

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile: effectiveProfile,
        extendedProfile,
        isSubscribed,
        isVerifiedTrainer,
        refreshProfile,
        role: effectiveRole,
        isGuest: effectiveIsGuest,
        isLoading,
        isSupabaseReady: supabaseReady,
        isGoogleConfigured,
        guestProgress,
        hasUnmigratedGuestData,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        resetPasswordForEmail,
        signOut,
        enterGuestMode,
        migrateGuestDataNow,
        recordProgressAnswer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
