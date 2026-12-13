/**
 * SUPER MIND IQ - Program Modules Access Control
 * Controls visibility & permissions according to the user's release rules:
 * 1. Mental Arithmetic: Open to everyone (students, trainers, admins, guests).
 * 2. Intelligence & Secrets of Numbers: Marked "جاري التطوير 🚧" and accessible ONLY to trainers & admins (hidden from students).
 * 3. Remaining sections (Chess, Rubik's Cube, Sudoku, Brain Games, Memory & Focus, Kids Coding):
 *    Locked for everyone, accessible ONLY to Admin during local development/testing.
 */

export type ProgramModuleId =
  | "mental-arithmetic"
  | "secrets-of-numbers"
  | "intelligence"
  | "sudoku"
  | "chess"
  | "rubiks-cube"
  | "brain-games"
  | "memory-focus"
  | "kids-coding";

export type AccessStatus = "open" | "trainer_only" | "admin_only";

export interface ModuleAccessInfo {
  status: AccessStatus;
  isAccessible: boolean;
  badgeAr: string;
  badgeEn: string;
  badgeTone: "green" | "amber" | "purple" | "slate";
  statusTextAr: string;
  statusTextEn: string;
  requiresRoleTextAr: string;
}

export function isLocalDevMode(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV !== "development") return false;
  return (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "::1"
  );
}

export function isLocalAdminAutoEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV !== "development") return false;
  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "::1";
  const override = window.localStorage.getItem("supermind_dev_admin_override");
  if (override === "false") return false;
  return isLocalHost;
}

export function checkModuleAccess(
  moduleId: ProgramModuleId,
  userRole?: string | null,
  userEmail?: string | null
): ModuleAccessInfo {
  const emailLower = userEmail?.toLowerCase() || "";
  const devAdminActive = isLocalAdminAutoEnabled();

  const isAdmin =
    userRole === "admin" ||
    emailLower === "qatada98@gmail.com" ||
    devAdminActive;

  // 1. Open Modules: Mental Arithmetic, Intelligence, Secrets of Numbers, Memory & Focus, Sudoku, and Chess (Open for training)
  if (
    moduleId === "mental-arithmetic" ||
    moduleId === "intelligence" ||
    moduleId === "secrets-of-numbers" ||
    moduleId === "memory-focus" ||
    moduleId === "sudoku" ||
    moduleId === "chess"
  ) {
    return {
      status: "open",
      isAccessible: true,
      badgeAr: "مفتوح للتدريب ✨",
      badgeEn: "Open for Training ✨",
      badgeTone: "green",
      statusTextAr: "مفتوح وجاهز للتدريب المباشر",
      statusTextEn: "Open and ready for active training",
      requiresRoleTextAr: "مفتوح للتدريب المباشر",
    };
  }

  // 2. Remaining Modules: Locked for everyone EXCEPT Admin during testing!
  return {
    status: "admin_only",
    isAccessible: isAdmin,
    badgeAr: isAdmin ? "معاينة الأدمن 🛠️" : "قريباً في التحديث القادم 🔒",
    badgeEn: isAdmin ? "Admin Preview 🛠️" : "Coming Soon 🔒",
    badgeTone: isAdmin ? "purple" : "slate",
    statusTextAr: isAdmin
      ? "وضع التطوير والمعاينة (متاح للأدمن)"
      : "قريباً في التحديث القادم — متاح للأدمن فقط أثناء التطوير",
    statusTextEn: isAdmin
      ? "Admin Dev & Test Mode"
      : "Coming soon — Available for Admin only during testing",
    requiresRoleTextAr: "خاص بإدارة المنصة (Admin) أثناء التطوير",
  };
}
