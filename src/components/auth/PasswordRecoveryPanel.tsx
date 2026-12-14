"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";

export function PasswordRecoveryPanel({ isEn }: { isEn: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (params.get("reset") === "true" || hashParams.get("type") === "recovery") {
      setOpen(true);
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setOpen(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (!open) return null;

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError(
        isEn
          ? "Password must be at least 6 characters long."
          : "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        isEn
          ? "Passwords do not match."
          : "كلمتا المرور غير متطابقتين، يرجى التأكد."
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError(
        isEn
          ? "Authentication service is currently unavailable."
          : "خدمة المصادقة غير مفعلة حالياً."
      );
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError(
          isEn
            ? "Your recovery link is expired or invalid. Please request a new reset email."
            : "انتهت صلاحية رابط الاستعادة أو لم تعد الجلسة نشطة. يرجى طلب رابط جديد."
        );
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        setError(
          isEn
            ? updateErr.message || "Could not update password."
            : "تعذر تحديث كلمة المرور، يرجى المحاولة مرة أخرى."
        );
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1800);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-brand-200 dark:border-brand-800 shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              {isEn ? "Set New Password" : "تعيين كلمة المرور الجديدة"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? "Enter a strong new password for your SUPER MIND account."
                : "أدخل كلمة مرور جديدة وقوية لحماية حسابك في العقل الخارق."}
            </p>
          </div>
        </div>

        {success ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
            <div className="font-black flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                {isEn
                  ? "Password updated successfully!"
                  : "تم تحديث كلمة المرور بنجاح!"}
              </span>
            </div>
            <p className="text-[11px]">
              {isEn
                ? "Redirecting you to your dashboard..."
                : "جاري توجيهك إلى لوحة الطالب..."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isEn ? "New Password" : "كلمة المرور الجديدة"}
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute inset-y-0 end-3 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label="toggle password"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isEn ? "Confirm New Password" : "تأكيد كلمة المرور الجديدة"}
              </label>
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-xs disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <KeyRound className="w-3.5 h-3.5" />
                )}
                <span>
                  {isEn ? "Save New Password" : "حفظ كلمة المرور الجديدة"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200"
              >
                {isEn ? "Close" : "إغلاق"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
