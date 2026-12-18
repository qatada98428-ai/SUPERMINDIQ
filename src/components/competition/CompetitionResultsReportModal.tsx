"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Trophy,
  FileSpreadsheet,
  Printer,
  Medal,
  Loader2,
  Scale,
  CheckCircle2,
} from "lucide-react";
import {
  LeaderboardRankingMode,
  RankedCompetitionEntry,
  rankAssignmentSubmissions,
} from "@/lib/competition-leaderboard";
import { downloadCompetitionResultsExcelXlsx } from "@/lib/excel-export";
import type { AssignmentSubmission } from "@/lib/platform-store";

interface CompetitionResultsReportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  totalQuestions: number;
  submissions: AssignmentSubmission[];
  questionSeedMode?: "unified" | "randomized";
}

export default function CompetitionResultsReportModal({
  open,
  onClose,
  title,
  subtitle,
  totalQuestions,
  submissions,
  questionSeedMode,
}: CompetitionResultsReportModalProps) {
  const [rankingMode, setRankingMode] = useState<LeaderboardRankingMode>("official");
  const [exportingExcel, setExportingExcel] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const rankedEntries: RankedCompetitionEntry[] = useMemo(
    () => rankAssignmentSubmissions(submissions || [], rankingMode),
    [submissions, rankingMode]
  );

  const topThree = useMemo(
    () => rankedEntries.filter((e) => e.rank >= 1 && e.rank <= 3),
    [rankedEntries]
  );

  // Chunk into clean A4 print pages (first page holds Podium + up to 16 rows; subsequent pages hold 24 rows)
  const printPages = useMemo(() => {
    if (rankedEntries.length === 0) return [[]];
    const pages: RankedCompetitionEntry[][] = [];
    pages.push(rankedEntries.slice(0, 16));
    let cursor = 16;
    while (cursor < rankedEntries.length) {
      pages.push(rankedEntries.slice(cursor, cursor + 24));
      cursor += 24;
    }
    return pages;
  }, [rankedEntries]);

  if (!open) return null;

  const handleExportExcel = async () => {
    if (exportingExcel) return;
    setExportingExcel(true);
    try {
      const safeSlug =
        title
          .replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 32) || "competition";
      await downloadCompetitionResultsExcelXlsx({
        title,
        subtitle:
          subtitle ||
          (questionSeedMode === "unified"
            ? "أسئلة موحّدة لجميع المشاركين"
            : "أسئلة عشوائية لكل متسابق بنفس القواعد"),
        rankingMode,
        totalQuestions,
        entries: rankedEntries,
        fileName: `supermind-results-${safeSlug}-${new Date().toISOString().slice(0, 10)}.xlsx`,
      });
      setNotice("تم تصدير كشف الفائزين والنتائج بصيغة Excel (.xlsx) بنجاح!");
      setTimeout(() => setNotice(null), 3500);
    } finally {
      setExportingExcel(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
    setNotice("تم فتح نافذة الطباعة / الحفظ كـ PDF احترافي بحجم A4!");
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <>
      <div
        className="no-print fixed inset-0 z-[145] flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          dir="rtl"
          className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border-2 border-amber-400/70 shadow-2xl p-5 sm:p-7 my-6 space-y-5 max-h-[92vh] flex flex-col text-right"
        >
          {/* Modal Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>ترتيب الفائزين والنتائج الرسمية</span>
                </span>
                {questionSeedMode && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      questionSeedMode === "unified"
                        ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {questionSeedMode === "unified"
                      ? "📌 أسئلة موحّدة للجميع"
                      : "🎲 أسئلة عشوائية بنفس القواعد"}
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="text-xs text-slate-500">
                إجمالي المشاركين: <strong className="font-mono">{rankedEntries.length}</strong> •
                عدد الأسئلة: <strong className="font-mono">{totalQuestions}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>تصدير / طباعة PDF</span>
              </button>
              <button
                type="button"
                disabled={exportingExcel || rankedEntries.length === 0}
                onClick={handleExportExcel}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                {exportingExcel ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                <span>تصدير Excel</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {notice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-black flex items-center gap-2 shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Ranking Rule Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shrink-0">
            <span className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-brand-600" />
              <span>معيار احتساب الفائزين:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRankingMode("official")}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-all ${
                  rankingMode === "official"
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                الأعلى صحة ثم الأسرع وقتاً (المعتمد)
              </button>
              <button
                type="button"
                onClick={() => setRankingMode("net_score")}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-all ${
                  rankingMode === "net_score"
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                صافي النقاط (الصحيحة − الخاطئة) ثم الأسرع وقتاً
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-5 pr-1">
            {rankedEntries.length === 0 ? (
              <div className="p-10 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2">
                <Medal className="w-10 h-10 text-amber-400 mx-auto" />
                <div className="text-sm font-black text-slate-700 dark:text-slate-200">
                  لا توجد نتائج مشاركين مسجلة في هذه المسابقة بعد
                </div>
              </div>
            ) : (
              <>
                {/* Top 3 Winners Podium */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {topThree.map((winner) => {
                    const cardTone =
                      winner.rank === 1
                        ? "bg-gradient-to-br from-amber-50 to-yellow-100/70 dark:from-amber-950/50 dark:to-amber-900/20 border-amber-400"
                        : winner.rank === 2
                        ? "bg-gradient-to-br from-slate-50 to-slate-200/60 dark:from-slate-800/80 dark:to-slate-900 border-slate-400"
                        : "bg-gradient-to-br from-orange-50 to-amber-100/60 dark:from-orange-950/40 dark:to-slate-900 border-orange-400";
                    return (
                      <div
                        key={winner.id}
                        className={`p-4 rounded-2xl border-2 shadow-xs space-y-2 ${cardTone}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {winner.rankBadgeText}
                          </span>
                          <span className="font-mono text-xs font-black text-emerald-700 dark:text-emerald-300">
                            {winner.accuracy}%
                          </span>
                        </div>
                        <div className="text-base font-black text-slate-950 dark:text-white truncate">
                          {winner.studentName}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 font-mono">
                          <span className="text-emerald-700 dark:text-emerald-300">
                            ✓ {winner.correctAnswers}/{winner.totalQuestions}
                          </span>
                          <span className="text-rose-600 dark:text-rose-400">
                            ✕ {winner.wrongAnswers}
                          </span>
                          <span>⏱ {winner.formattedTime}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Full Sequential Leaderboard Table */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-900 text-white font-black">
                          <th className="py-2.5 px-3 text-center">المركز</th>
                          <th className="py-2.5 px-3">اسم الطالب</th>
                          <th className="py-2.5 px-3 text-center">الوقت</th>
                          <th className="py-2.5 px-3 text-center">الصحيحة</th>
                          <th className="py-2.5 px-3 text-center">الخاطئة</th>
                          <th className="py-2.5 px-3 text-center">غير المحلولة</th>
                          <th className="py-2.5 px-3 text-center">الدقة %</th>
                          <th className="py-2.5 px-3 text-center">صافي النقاط</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {rankedEntries.map((row) => (
                          <tr
                            key={row.id}
                            className={
                              row.rank === 1
                                ? "bg-amber-50/70 dark:bg-amber-950/20 font-black"
                                : row.rank === 2
                                ? "bg-slate-50 dark:bg-slate-800/40 font-bold"
                                : row.rank === 3
                                ? "bg-orange-50/50 dark:bg-orange-950/15 font-bold"
                                : "bg-white dark:bg-slate-900"
                            }
                          >
                            <td className="py-2.5 px-3 text-center font-black">
                              {row.rankBadgeText}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-black text-slate-900 dark:text-white">
                                {row.studentName}
                              </div>
                              {row.governorate && (
                                <div className="text-[10px] text-slate-400">
                                  {row.governorate}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                              {row.formattedTime}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-black text-emerald-700 dark:text-emerald-400">
                              {row.correctAnswers}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-rose-600 dark:text-rose-400">
                              {row.wrongAnswers}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono text-slate-600 dark:text-slate-400">
                              {row.unansweredCount}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-black text-indigo-700 dark:text-indigo-300">
                              {row.accuracy}%
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-black">
                              {row.netScore}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Dedicated A4 Print Portal (Zero blank pages on Save as PDF) */}
      {mounted &&
        createPortal(
          <div
            id="worksheet-print-root"
            className="worksheet-print-only-portal hidden print:block"
          >
            {printPages.map((pageRows, pageIdx) => {
              const pageNumber = pageIdx + 1;
              return (
                <article
                  key={`comp-report-p-${pageNumber}`}
                  dir="rtl"
                  className="worksheet-print-page w-[210mm] h-[294mm] bg-white text-slate-900 p-[8mm] flex flex-col justify-between gap-3 overflow-hidden"
                >
                  <div className="space-y-3">
                    {pageNumber === 1 ? (
                      <>
                        <div className="rounded-2xl bg-indigo-700 text-white px-5 py-3 flex items-center justify-between">
                          <div>
                            <div className="text-[10px] font-bold text-indigo-100">
                              منصة برنامج العقل الخارق (SUPER MIND) — كشف النتائج الرسمي
                            </div>
                            <h2 className="text-lg font-black">{title}</h2>
                          </div>
                          <div className="text-left text-xs font-bold">
                            <div>التاريخ: {new Date().toLocaleDateString("ar-IQ")}</div>
                            <div>
                              المشاركون: {rankedEntries.length} • الأسئلة: {totalQuestions}
                            </div>
                          </div>
                        </div>

                        {topThree.length > 0 && (
                          <div className="grid grid-cols-3 gap-2.5">
                            {topThree.map((w) => (
                              <div
                                key={`print-w-${w.id}`}
                                className="rounded-xl border-2 border-amber-400 bg-amber-50/50 p-2.5 space-y-1"
                              >
                                <div className="text-xs font-black text-slate-900">
                                  {w.rankBadgeText}
                                </div>
                                <div className="text-sm font-black text-indigo-950 truncate">
                                  {w.studentName}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-slate-700">
                                  صحيح: {w.correctAnswers}/{w.totalQuestions} ({w.accuracy}%) • وقت:{" "}
                                  {w.formattedTime}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs font-black">
                        <span>{title}</span>
                        <span>تتمة الترتيب التسلسلي</span>
                      </div>
                    )}

                    <table className="w-full text-right border-collapse text-[11px] border border-slate-300">
                      <thead>
                        <tr className="bg-slate-900 text-white font-black">
                          <th className="py-2 px-2 border border-slate-700 text-center">المركز</th>
                          <th className="py-2 px-2 border border-slate-700">اسم الطالب</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الوقت</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الصحيحة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الخاطئة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">غير المحلولة</th>
                          <th className="py-2 px-2 border border-slate-700 text-center">الدقة %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((row) => (
                          <tr
                            key={`print-row-${row.id}`}
                            className={row.rank <= 3 ? "bg-amber-50 font-black" : "bg-white"}
                          >
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-black">
                              {row.rankBadgeText}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 font-bold">
                              {row.studentName}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono">
                              {row.formattedTime}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono font-bold text-emerald-700">
                              {row.correctAnswers}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono text-rose-600">
                              {row.wrongAnswers}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono">
                              {row.unansweredCount}
                            </td>
                            <td className="py-1.5 px-2 border border-slate-300 text-center font-mono font-bold">
                              {row.accuracy}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <footer className="worksheet-a4-footer pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <span>
                      منصة برنامج العقل الخارق (SUPER MIND) —{" "}
                      <strong dir="ltr" className="text-indigo-700 font-mono">
                        https://supermindiq.com
                      </strong>
                    </span>
                    <span className="font-mono">
                      صفحة {pageNumber} من {printPages.length}
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
