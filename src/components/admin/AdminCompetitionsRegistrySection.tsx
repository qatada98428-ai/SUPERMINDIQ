"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Trophy,
  Plus,
  RefreshCw,
  Download,
  Search,
  Edit3,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Calendar,
  MapPin,
  Users,
  X,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { downloadExcelXlsx } from "@/lib/excel-export";
import { getWhatsAppLink } from "@/lib/constants";
import {
  DEFAULT_COMPETITION_TRACKS,
  type AnnouncedCompetition,
  type CompetitionRegistration,
} from "@/lib/supabase/cloud-store-helper";

interface AdminCompetitionsRegistrySectionProps {
  onAudioFx?: (fx: "click" | "fanfare") => void;
}

export default function AdminCompetitionsRegistrySection({
  onAudioFx,
}: AdminCompetitionsRegistrySectionProps) {
  const [competitions, setCompetitions] = useState<AnnouncedCompetition[]>([]);
  const [registrations, setRegistrations] = useState<CompetitionRegistration[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  // Filters
  const [selectedCompFilter, setSelectedCompFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state for creating / editing announced competition
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("بطولة الحساب الذهني والسوروبان");
  const [formMode, setFormMode] = useState("حضوري / أونلاين");
  const [formLocation, setFormLocation] = useState("العراق — الأنبار — الرمادي");
  const [formTargetGrades, setFormTargetGrades] = useState("من الروضة حتى السادس الإعدادي");
  const [formEventDate, setFormEventDate] = useState("");
  const [formDeadline, setFormDeadline] = useState("");
  const [formPrizes, setFormPrizes] = useState("");
  const [formRules, setFormRules] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formRegOpen, setFormRegOpen] = useState(true);
  const [savingComp, setSavingComp] = useState(false);

  const showToast = useCallback((ok: boolean, msg: string) => {
    setToast({ ok, msg });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3500);
  }, []);

  const getToken = async (): Promise<string | null> => {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session?.access_token ?? null;
  };

  const loadAll = useCallback(
    async (silent = false) => {
      setLoading(true);
      try {
        const token = await getToken();
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        const [compResp, regResp] = await Promise.all([
          fetch("/api/announced-competitions?includeInactive=1", {
            headers,
            cache: "no-store",
          }),
          fetch("/api/announced-competitions/register", {
            headers,
            cache: "no-store",
          }),
        ]);
        if (compResp.ok) {
          const cd = (await compResp.json()) as { competitions?: AnnouncedCompetition[] };
          setCompetitions(Array.isArray(cd.competitions) ? cd.competitions : []);
        }
        if (regResp.ok) {
          const rd = (await regResp.json()) as { registrations?: CompetitionRegistration[] };
          setRegistrations(Array.isArray(rd.registrations) ? rd.registrations : []);
        }
        if (!silent) {
          showToast(true, "✅ تم تحديث قائمة المسابقات والمسجلين من قاعدة البيانات");
        }
      } catch {
        if (!silent) showToast(false, "تعذر تحديث البيانات من الخادم");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadAll(true);
  }, [loadAll]);

  const openNewModal = () => {
    onAudioFx?.("click");
    setEditingId(null);
    setFormTitle("");
    setFormCategory("بطولة الحساب الذهني والسوروبان");
    setFormMode("حضوري / أونلاين");
    setFormLocation("العراق — الأنبار — الرمادي");
    setFormTargetGrades("من الروضة حتى السادس الإعدادي");
    setFormEventDate("");
    setFormDeadline("");
    setFormPrizes("");
    setFormRules("");
    setFormDescription("");
    setFormRegOpen(true);
    setModalOpen(true);
  };

  const openEditModal = (c: AnnouncedCompetition) => {
    onAudioFx?.("click");
    setEditingId(c.id);
    setFormTitle(c.title);
    setFormCategory(c.category);
    setFormMode(c.mode);
    setFormLocation(c.location || "");
    setFormTargetGrades(c.targetGrades || "");
    setFormEventDate(c.eventDate || "");
    setFormDeadline(c.registrationDeadline || "");
    setFormPrizes(c.prizes || "");
    setFormRules(c.rules || "");
    setFormDescription(c.description || "");
    setFormRegOpen(c.registrationOpen);
    setModalOpen(true);
  };

  const handleSaveCompetition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setSavingComp(true);
    try {
      const token = await getToken();
      const resp = await fetch("/api/announced-competitions", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(
          editingId
            ? {
                id: editingId,
                patch: {
                  title: formTitle.trim(),
                  description: formDescription.trim(),
                  category: formCategory.trim(),
                  mode: formMode.trim(),
                  location: formLocation.trim(),
                  targetGrades: formTargetGrades.trim(),
                  eventDate: formEventDate.trim(),
                  registrationDeadline: formDeadline.trim(),
                  prizes: formPrizes.trim(),
                  rules: formRules.trim(),
                  registrationOpen: formRegOpen,
                },
              }
            : {
                competition: {
                  title: formTitle.trim(),
                  description: formDescription.trim(),
                  category: formCategory.trim(),
                  mode: formMode.trim(),
                  location: formLocation.trim(),
                  targetGrades: formTargetGrades.trim(),
                  eventDate: formEventDate.trim(),
                  registrationDeadline: formDeadline.trim(),
                  prizes: formPrizes.trim(),
                  rules: formRules.trim(),
                  registrationOpen: formRegOpen,
                  isActive: true,
                },
              }
        ),
      });
      if (!resp.ok) {
        const err = (await resp.json()) as { error?: string };
        showToast(false, err.error || "تعذر حفظ المسابقة");
        return;
      }
      onAudioFx?.("fanfare");
      setModalOpen(false);
      showToast(true, editingId ? "✅ تم تحديث إعلان المسابقة" : "🎉 تم إعلان المسابقة وفتح التسجيل للجميع!");
      await loadAll(true);
    } finally {
      setSavingComp(false);
    }
  };

  const handleToggleRegOpen = async (c: AnnouncedCompetition) => {
    setBusyId(c.id);
    try {
      const token = await getToken();
      const resp = await fetch("/api/announced-competitions", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          id: c.id,
          patch: { registrationOpen: !c.registrationOpen },
        }),
      });
      if (resp.ok) {
        onAudioFx?.("click");
        await loadAll(true);
        showToast(true, c.registrationOpen ? "🔒 تم إغلاق باب التسجيل" : "✅ تم فتح باب التسجيل");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteComp = async (id: string) => {
    setBusyId(id);
    try {
      const token = await getToken();
      const resp = await fetch(`/api/announced-competitions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (resp.ok) {
        onAudioFx?.("click");
        await loadAll(true);
        showToast(true, "🗑️ تم حذف المسابقة");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateRegStatus = async (
    regId: string,
    status: CompetitionRegistration["status"]
  ) => {
    setBusyId(regId);
    try {
      const token = await getToken();
      const resp = await fetch("/api/announced-competitions/register", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ id: regId, status }),
      });
      if (resp.ok) {
        onAudioFx?.("click");
        setRegistrations((prev) =>
          prev.map((r) => (r.id === regId ? { ...r, status } : r))
        );
        showToast(true, "✅ تم تحديث حالة المتسابق");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReg = async (regId: string) => {
    setBusyId(regId);
    try {
      const token = await getToken();
      const resp = await fetch(
        `/api/announced-competitions/register?id=${encodeURIComponent(regId)}`,
        {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (resp.ok) {
        onAudioFx?.("click");
        setRegistrations((prev) => prev.filter((r) => r.id !== regId));
        showToast(true, "🗑️ تم حذف تسجيل المتسابق");
      }
    } finally {
      setBusyId(null);
    }
  };

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((r) => {
      if (selectedCompFilter !== "all" && r.competitionId !== selectedCompFilter) {
        return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.governorate || "").toLowerCase().includes(q) ||
        (r.registrationCode || "").toLowerCase().includes(q) ||
        (r.studentLevel || "").toLowerCase().includes(q) ||
        (r.schoolOrCenter || "").toLowerCase().includes(q) ||
        (r.trainerName || "").toLowerCase().includes(q)
      );
    });
  }, [registrations, selectedCompFilter, statusFilter, searchQuery]);

  const handleExportExcel = () => {
    onAudioFx?.("fanfare");
    const statusLabel = (s: string) =>
      s === "approved" ? "مؤكد" : s === "rejected" ? "مرفوض" : "قيد المراجعة";

    const selectedTitle =
      selectedCompFilter === "all"
        ? "جميع_المسابقات"
        : (competitions.find((c) => c.id === selectedCompFilter)?.title || "المسابقة")
            .replace(/\s+/g, "_")
            .slice(0, 30);

    downloadExcelXlsx({
      sheetName: "المسجلين في المسابقة",
      fileName: `سجل_المتسابقين_${selectedTitle}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      rtl: true,
      columns: [
        { header: "التسلسل", width: 10 },
        { header: "رمز التذكرة", width: 14 },
        { header: "الاسم الكامل", width: 28 },
        { header: "رقم الهاتف", width: 18 },
        { header: "العمر", width: 10 },
        { header: "الصف الدراسي", width: 22 },
        { header: "مستوى الطالب", width: 42 },
        { header: "الدولة", width: 14 },
        { header: "المحافظة", width: 18 },
        { header: "المدرسة / المركز", width: 26 },
        { header: "المدرب المشرف", width: 22 },
        { header: "المسابقة", width: 32 },
        { header: "الملاحظات", width: 28 },
        { header: "الحالة", width: 15 },
        { header: "تاريخ التسجيل", width: 22 },
      ],
      rows: filteredRegistrations.map((r, idx) => [
        idx + 1,
        r.registrationCode,
        r.fullName,
        r.phone,
        r.age ?? "",
        r.gradeLevel || "",
        r.studentLevel || "",
        r.country || "العراق",
        r.governorate || "",
        r.schoolOrCenter || "",
        r.trainerName || "",
        r.competitionTitle ||
          DEFAULT_COMPETITION_TRACKS[r.competitionId]?.title ||
          r.competitionId,
        r.notes || "",
        statusLabel(r.status),
        new Date(r.createdAt).toLocaleString("ar-IQ"),
      ]),
    });

    showToast(true, `📊 تم تصدير ${filteredRegistrations.length} سجل إلى ملف Excel (.xlsx) بنجاح!`);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-black flex items-center justify-between ${
            toast.ok
              ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200"
          }`}
        >
          <span>{toast.msg}</span>
        </div>
      )}

      {/* 1. ANNOUNCED COMPETITIONS MANAGEMENT */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>إعلانات المسابقات والبطولات الرسمية ({competitions.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              أعلن عن أي مسابقة جديدة ليظهر نموذج التسجيل فيها مباشرةً داخل قسم المسابقات في المنصة.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => loadAll(false)}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center gap-1.5"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>تحديث</span>
            </button>

            <button
              type="button"
              onClick={openNewModal}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>إعلان عن مسابقة جديدة وفتح التسجيل</span>
            </button>
          </div>
        </div>

        {competitions.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
            <p className="text-sm font-black text-slate-700 dark:text-slate-300">
              لا توجد مسابقات مُعلنة حتى الآن.
            </p>
            <p className="text-xs text-slate-500">
              اضغط على «إعلان عن مسابقة جديدة وفتح التسجيل» لإضافة بطولة وتفعيل استمارة التسجيل فوراً.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitions.map((comp) => (
              <div
                key={comp.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-200">
                      {comp.category}
                    </span>
                    <span
                      className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                        comp.registrationOpen
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {comp.registrationOpen ? "التسجيل مفتوح ✅" : "التسجيل مغلق 🔒"}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {comp.title}
                  </h3>
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                    {comp.eventDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-500" />
                        {comp.eventDate}
                      </span>
                    )}
                    {comp.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {comp.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <Users className="w-3.5 h-3.5" />
                      {comp.registrationsCount ?? 0} مسجّل
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={busyId === comp.id}
                    onClick={() => handleToggleRegOpen(comp)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-black flex items-center gap-1 ${
                      comp.registrationOpen
                        ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                        : "bg-emerald-100 hover:bg-emerald-200 text-emerald-900"
                    }`}
                  >
                    {comp.registrationOpen ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>إغلاق التسجيل</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>فتح التسجيل</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(comp)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === comp.id}
                      onClick={() => handleDeleteComp(comp.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. REGISTRATIONS LIST & EXCEL EXPORT */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <span>أسماء ومعلومات المسجلين في المسابقات ({filteredRegistrations.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              استعرض بيانات المتسابقين، تواصل معهم، واضبط حالتهم، أو حوّل الجدول مباشرةً لملف Excel (.xlsx).
            </p>
          </div>

          <button
            type="button"
            disabled={filteredRegistrations.length === 0}
            onClick={handleExportExcel}
            className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>تحويل وتصدير إلى ملف Excel (.xlsx)</span>
          </button>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم، الهاتف، المحافظة، التذكرة..."
              className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <select
            value={selectedCompFilter}
            onChange={(e) => setSelectedCompFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
          >
            <option value="all">جميع المسابقات ({registrations.length})</option>
            {competitions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
            {Object.values(DEFAULT_COMPETITION_TRACKS)
              .filter((t) => !competitions.some((c) => c.id === t.id))
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
          >
            <option value="all">جميع الحالات</option>
            <option value="pending">قيد المراجعة</option>
            <option value="approved">مؤكد المشاركة</option>
            <option value="rejected">مرفوض</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 font-black">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">التذكرة</th>
                <th className="p-3">الاسم الكامل</th>
                <th className="p-3">الهاتف / واتساب</th>
                <th className="p-3">العمر والصف</th>
                <th className="p-3">المستوى</th>
                <th className="p-3">المحافظة</th>
                <th className="p-3">المدرسة / المدرب</th>
                <th className="p-3">المسابقة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-slate-400 font-bold">
                    لا توجد تسجيلات مطابقة للبحث حالياً.
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map((r, idx) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="p-3 font-mono font-black text-brand-600 dark:text-brand-300 whitespace-nowrap">
                      {r.registrationCode}
                    </td>
                    <td className="p-3 font-black text-slate-900 dark:text-white">
                      <div>{r.fullName}</div>
                      {r.notes && (
                        <div className="text-[10px] font-normal text-slate-500 mt-0.5 max-w-[180px] truncate" title={r.notes}>
                          📝 {r.notes}
                        </div>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <a
                        href={getWhatsAppLink(
                          `مرحباً ${r.fullName}، بخصوص تسجيلكم (${r.registrationCode}) في مسابقة ${r.competitionTitle || "العقل الخارق"}.`,
                          r.phone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-mono font-bold hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span dir="ltr">{r.phone}</span>
                      </a>
                    </td>
                    <td className="p-3">
                      <div className="font-bold">{r.gradeLevel || "—"}</div>
                      {r.age && (
                        <div className="text-[10px] text-slate-500">العمر: {r.age} سنة</div>
                      )}
                    </td>
                    <td className="p-3 min-w-[180px]">
                      {r.studentLevel ? (
                        <div className="flex flex-wrap gap-1">
                          {r.studentLevel.split("|").map((part, i) => (
                            <span
                              key={i}
                              className="inline-block px-2 py-0.5 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-200 text-[10px] font-black"
                            >
                              {part.trim()}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap font-bold">
                      {r.governorate || "—"}
                    </td>
                    <td className="p-3 text-[11px]">
                      {r.schoolOrCenter && <div>🏫 {r.schoolOrCenter}</div>}
                      {r.trainerName && <div className="text-slate-500">👨‍🏫 {r.trainerName}</div>}
                      {!r.schoolOrCenter && !r.trainerName && "—"}
                    </td>
                    <td className="p-3 max-w-[180px] truncate font-bold" title={r.competitionTitle}>
                      {r.competitionTitle}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          r.status === "approved"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : r.status === "rejected"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {r.status === "approved"
                          ? "مؤكد ✅"
                          : r.status === "rejected"
                          ? "مرفوض"
                          : "قيد المراجعة ⏳"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1">
                        {r.status !== "approved" && (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() => handleUpdateRegStatus(r.id, "approved")}
                            className="p-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                            title="تأكيد المشاركة"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {r.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() => handleUpdateRegStatus(r.id, "rejected")}
                            className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-700"
                            title="رفض"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => handleDeleteReg(r.id)}
                          className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700"
                          title="حذف السجل"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT COMPETITION ANNOUNCEMENT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-l from-brand-700 to-indigo-800 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-300" />
                <h3 className="text-base sm:text-lg font-black">
                  {editingId ? "تعديل إعلان المسابقة" : "إعلان عن مسابقة جديدة وفتح التسجيل"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveCompetition}
              className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs"
            >
              <div className="space-y-1">
                <label className="font-black text-slate-700 dark:text-slate-200 block">
                  عنوان المسابقة / البطولة <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="مثال: بطولة العقل الخارق الكبرى للحساب الذهني 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    التصنيف
                  </label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    طريقة الإقامة
                  </label>
                  <input
                    type="text"
                    value={formMode}
                    onChange={(e) => setFormMode(e.target.value)}
                    placeholder="حضوري / أونلاين"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    المكان / القاعة / الرابط
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    الفئات / الصفوف المستهدفة
                  </label>
                  <input
                    type="text"
                    value={formTargetGrades}
                    onChange={(e) => setFormTargetGrades(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    موعد البطولة
                  </label>
                  <input
                    type="text"
                    value={formEventDate}
                    onChange={(e) => setFormEventDate(e.target.value)}
                    placeholder="مثال: الجمعة 2026/12/25 الساعة 10 صباحاً"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-black text-slate-700 dark:text-slate-200 block">
                    آخر موعد للتسجيل
                  </label>
                  <input
                    type="text"
                    value={formDeadline}
                    onChange={(e) => setFormDeadline(e.target.value)}
                    placeholder="مثال: 2026/12/22"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-700 dark:text-slate-200 block">
                  تفاصيل ووصف المسابقة
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="شرح مختصر لطبيعة المنافسة ومستوياتها..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-700 dark:text-slate-200 block">
                  الجوائز والمميزات (اختياري)
                </label>
                <input
                  type="text"
                  value={formPrizes}
                  onChange={(e) => setFormPrizes(e.target.value)}
                  placeholder="مثال: كؤوس ذهبية + ميداليات + شهادات مشاركة معتمدة"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-700 dark:text-slate-200 block">
                  الشروط والتعليمات (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={formRules}
                  onChange={(e) => setFormRules(e.target.value)}
                  placeholder="أي شروط تتعلق بالحضور أو المستويات..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
                />
              </div>

              <label className="flex items-center gap-2 font-black text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formRegOpen}
                  onChange={(e) => setFormRegOpen(e.target.checked)}
                  className="w-4 h-4 accent-brand-600"
                />
                <span>فتح باب التسجيل فوراً للطلاب والمشاركين</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingComp}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-black flex items-center gap-2 shadow-md disabled:opacity-60"
                >
                  {savingComp && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingId ? "حفظ التعديلات" : "نشر الإعلان وفتح التسجيل 🚀"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
