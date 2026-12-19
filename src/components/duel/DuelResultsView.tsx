"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Crown,
  CheckCircle2,
  XCircle,
  Clock,
  Target,
  Swords,
  ArrowRight,
  Flame,
  Sparkles,
} from "lucide-react";
import type { DuelMatchPublicState, DuelPlayerSummary } from "@/lib/duel-engine";
import { getDuelCharacterById } from "@/lib/duel-characters";
import DuelCharacterSprite from "./DuelCharacterSprite";

interface DuelResultsViewProps {
  match: DuelMatchPublicState;
  currentUserId: string;
  hostCharacterId?: string;
  guestCharacterId?: string;
  onNewDuel: () => void;
  onBackToLobby: () => void;
}

function computePlayerStats(match: DuelMatchPublicState, playerId: string) {
  const ans = match.answers.filter((a) => a.userId === playerId);
  const total = ans.length;
  const correct = ans.filter((a) => a.isCorrect).length;
  const wrong = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const avgSpeedSec =
    total > 0
      ? Number((ans.reduce((s, a) => s + a.responseTimeMs, 0) / total / 1000).toFixed(2))
      : 0;
  return { total, correct, wrong, accuracy, avgSpeedSec };
}

export default function DuelResultsView({
  match,
  currentUserId,
  hostCharacterId,
  guestCharacterId,
  onNewDuel,
  onBackToLobby,
}: DuelResultsViewProps) {
  const isTug = match.settings.gameType === "tug_of_war";
  const hostChar = getDuelCharacterById(hostCharacterId || match.settings.hostCharacterId || "raed");
  const guestChar = getDuelCharacterById(guestCharacterId || match.settings.guestCharacterId || "sara");
  const hostWon = match.winnerId === match.host.id;
  const guestWon = Boolean(match.guest && match.winnerId === match.guest.id);
  const hostStats = computePlayerStats(match, match.host.id);
  const guestStats = match.guest
    ? computePlayerStats(match, match.guest.id)
    : { total: 0, correct: 0, wrong: 0, accuracy: 0, avgSpeedSec: 0 };

  const iAmWinner = match.winnerId === currentUserId;
  const winnerPlayer: DuelPlayerSummary | null =
    match.winnerId === match.host.id
      ? match.host
      : match.guest && match.winnerId === match.guest.id
      ? match.guest
      : null;

  return (
    <div dir="rtl" className="max-w-5xl mx-auto space-y-6">
      {/* Celebratory Hero Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative overflow-hidden rounded-[2rem] p-6 sm:p-10 text-center text-white shadow-2xl ${
          iAmWinner
            ? "bg-gradient-to-br from-amber-500 via-orange-600 to-purple-800"
            : "bg-gradient-to-br from-slate-800 via-indigo-900 to-purple-950"
        }`}
      >
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-xs font-black">
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>
              {isTug
                ? "🏆 CHAMPIONS — نتائج مسابقة شد الحبل SUPER MIND TUG OF WAR"
                : "🏆 VICTORY — نتائج مبارزة العباقرة SUPER MIND DUEL"}
            </span>
          </div>

          {/* Animated Confetti Sparkles */}
          <div aria-hidden="true" className="flex items-center justify-center gap-3 text-2xl animate-bounce">
            <span>🎆</span>
            <span>🎉</span>
            <span>✨</span>
            <span>🎊</span>
            <span>🎇</span>
          </div>

          {/* Animated Winner & Opponent Characters */}
          <div className="flex items-center justify-center gap-6 sm:gap-10 py-2">
            <div className="flex flex-col items-center gap-1">
              <DuelCharacterSprite
                character={hostChar}
                state={hostWon ? "victory" : "defeat"}
                side="right"
                size="md"
              />
              <span className="text-xs font-black text-amber-200">{match.host.name}</span>
            </div>
            {match.guest && (
              <div className="flex flex-col items-center gap-1">
                <DuelCharacterSprite
                  character={guestChar}
                  state={guestWon ? "victory" : "defeat"}
                  side="left"
                  size="md"
                />
                <span className="text-xs font-black text-cyan-200">{match.guest.name}</span>
              </div>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-black">
            {isTug
              ? iAmWinner
                ? "CHAMPIONS! فريقك بطل شد الحبل 🏆"
                : "CHAMPIONS! انتهت مسابقة شد الحبل 👏"
              : iAmWinner
              ? "VICTORY! ألف مبروك أنت البطل 🏆"
              : "VICTORY! انتهت المبارزة بأداء رائع 👏"}
          </h1>

          {winnerPlayer && (
            <p className="text-sm sm:text-base text-white/90 font-bold">
              الفائز بالمبارزة:{" "}
              <span className="px-2.5 py-0.5 rounded-lg bg-black/25 font-black text-amber-200">
                👑 {winnerPlayer.name}
              </span>
              {match.isTiebreaker && (
                <span className="mr-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/80 text-[11px] font-black">
                  <Flame className="w-3 h-3" />
                  حُسمت بجولة فاصلة
                </span>
              )}
            </p>
          )}
        </div>
      </motion.div>

      {/* Side-by-Side VS Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { player: match.host, stats: hostStats, isWin: match.winnerId === match.host.id },
          ...(match.guest
            ? [
                {
                  player: match.guest,
                  stats: guestStats,
                  isWin: match.winnerId === match.guest.id,
                },
              ]
            : []),
        ].map(({ player, stats, isWin }) => (
          <div
            key={player.id}
            className={`rounded-3xl p-5 sm:p-6 bg-white dark:bg-slate-900 border-2 shadow-lg space-y-4 ${
              isWin
                ? "border-amber-400 ring-4 ring-amber-400/15"
                : "border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-brand-100 dark:bg-slate-800 border-2 border-brand-500 overflow-hidden flex items-center justify-center font-black text-xl text-brand-700 shrink-0">
                  {player.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={player.avatarUrl}
                      alt={player.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{player.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-black text-base text-slate-900 dark:text-white">
                      {player.name}
                    </h3>
                    {isWin && <Crown className="w-4 h-4 text-amber-500" />}
                  </div>
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {player.level}
                  </div>
                </div>
              </div>
              <div className="text-left">
                <div className="text-2xl font-black text-brand-600 dark:text-brand-400 font-mono">
                  {player.score}
                </div>
                <div className="text-[11px] font-bold text-slate-500">نقطة</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30">
                <div className="text-lg font-black text-emerald-600">{stats.correct}</div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  صحيحة
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30">
                <div className="text-lg font-black text-rose-600">{stats.wrong}</div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  خاطئة
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                <div className="text-lg font-black text-indigo-600 flex items-center justify-center gap-0.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>{stats.accuracy}%</span>
                </div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  الدقة
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30">
                <div className="text-lg font-black text-amber-600 flex items-center justify-center gap-0.5 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{stats.avgSpeedSec}s</span>
                </div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  متوسط السرعة
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Round-by-Round Breakdown */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-black text-base text-slate-900 dark:text-white">
            تفاصيل جميع الجولات والمسائل
          </h2>
          <span className="text-xs font-bold text-slate-500">
            {match.problems.length} مسألة
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 font-black">
              <tr>
                <th className="p-3">الجولة</th>
                <th className="p-3">المسألة</th>
                <th className="p-3">الناتج الصحيح</th>
                <th className="p-3">{match.host.name}</th>
                {match.guest && <th className="p-3">{match.guest.name}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {match.problems.map((prob) => {
                const hAns = match.answers.find(
                  (a) =>
                    a.userId === match.host.id &&
                    a.roundNumber === prob.roundNumber &&
                    a.problemIndex === prob.problemIndex
                );
                const gAns = match.guest
                  ? match.answers.find(
                      (a) =>
                        a.userId === match.guest!.id &&
                        a.roundNumber === prob.roundNumber &&
                        a.problemIndex === prob.problemIndex
                    )
                  : undefined;

                return (
                  <tr
                    key={`${prob.roundNumber}-${prob.problemIndex}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="p-3 font-black whitespace-nowrap">
                      {prob.isTiebreaker ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px]">
                          فاصلة 🔥
                        </span>
                      ) : (
                        `ج${prob.roundNumber} - س${prob.problemIndex}`
                      )}
                    </td>
                    <td dir="ltr" className="p-3 font-mono text-slate-700 dark:text-slate-300">
                      {prob.terms.map((t) => t.display).join(" ")}
                    </td>
                    <td dir="ltr" className="p-3 font-mono font-black text-brand-600 dark:text-brand-400">
                      {prob.correctAnswer ?? "—"}
                    </td>
                    <td className="p-3">
                      {hAns ? (
                        <div className="flex items-center gap-1.5">
                          {hAns.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                          <span dir="ltr" className="font-mono font-bold">
                            {hAns.submittedAnswer ?? "انتهى الوقت"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ({(hAns.responseTimeMs / 1000).toFixed(1)}s • +{hAns.totalPoints})
                          </span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    {match.guest && (
                      <td className="p-3">
                        {gAns ? (
                          <div className="flex items-center gap-1.5">
                            {gAns.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            )}
                            <span dir="ltr" className="font-mono font-bold">
                              {gAns.submittedAnswer ?? "انتهى الوقت"}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              ({(gAns.responseTimeMs / 1000).toFixed(1)}s • +{gAns.totalPoints})
                            </span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onNewDuel}
          className="px-6 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-lg shadow-brand-500/25 flex items-center gap-2 transition-all"
        >
          <Swords className="w-4 h-4" />
          <span>{isTug ? "مسابقة شد حبل جديدة 🪢" : "مبارزة جديدة ⚔️"}</span>
        </button>
        <button
          type="button"
          onClick={onBackToLobby}
          className="px-6 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-black text-sm flex items-center gap-2 transition-all"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{isTug ? "العودة إلى ساحة شد الحبل" : "العودة إلى ساحة المبارزات"}</span>
        </button>
      </div>
    </div>
  );
}
