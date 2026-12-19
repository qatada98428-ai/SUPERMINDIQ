"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords,
  Users,
  Copy,
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  LogOut,
  ArrowRight,
  Clock,
  Send,
  Loader2,
  Trophy,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Delete,
  MessageCircle,
  Bot,
  Monitor,
  Globe,
  WifiOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { recordRealTrainingSession } from "@/lib/platform-store";
import { getWhatsAppLink } from "@/lib/constants";
import {
  DEFAULT_DUEL_SETTINGS,
  DUEL_DIFFICULTY_LABELS,
  DUEL_OPERATION_LABELS,
  DuelMatchPublicState,
  DuelSettings,
  getProblemFlashDurationMs,
} from "@/lib/duel-engine";
import {
  CharacterAnimState,
  DUEL_AI_PROFILES,
  DuelAiDifficulty,
  getDuelCharacterById,
} from "@/lib/duel-characters";
import DuelSettingsPanel from "@/components/duel/DuelSettingsPanel";
import DuelResultsView from "@/components/duel/DuelResultsView";
import SameScreenDuelArena from "@/components/duel/SameScreenDuelArena";
import AiDuelArena from "@/components/duel/AiDuelArena";
import CharacterSelector from "@/components/duel/CharacterSelector";
import DuelBattleStage, { BattleAttackEffect } from "@/components/duel/DuelBattleStage";

const ARABIC_OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];

function normalizeDuelNumberInput(raw: string): string {
  const converted = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  return converted.replace(/[^0-9-]/g, "");
}

interface OnlineDuelPlayer {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  level: string;
  status: "online" | "in_duel";
}

interface IncomingInvite {
  roomCode: string;
  matchId: string;
  fromUserId: string;
  fromName: string;
  fromLevel: string;
  difficulty: string;
}

const ACTIVE_MATCH_KEY = "supermind_active_duel_id";

export default function SuperMindDuelPage() {
  const { user, profile, extendedProfile } = useAuth();
  const { playFx } = useApp();

  // Lobby & Match State
  const [duelMode, setDuelMode] = useState<"vs_ai" | "same_screen" | "online">("vs_ai");
  const [aiDuelActive, setAiDuelActive] = useState(false);
  const [sameScreenActive, setSameScreenActive] = useState(false);
  const [player1CharId, setPlayer1CharId] = useState("raed");
  const [player2CharId, setPlayer2CharId] = useState("sara");
  const [aiCharId, setAiCharId] = useState("karem");
  const [aiDifficulty, setAiDifficulty] = useState<DuelAiDifficulty>("medium");
  const [localP1Name, setLocalP1Name] = useState("");
  const [localP2Name, setLocalP2Name] = useState("المنافس البطل");
  const [pendingInviteTarget, setPendingInviteTarget] = useState<string | null>(null);
  const [onlineSoundEnabled, setOnlineSoundEnabled] = useState(true);
  const [onlineAttackFx, setOnlineAttackFx] = useState<BattleAttackEffect | null>(null);
  const [settings, setSettings] = useState<DuelSettings>(DEFAULT_DUEL_SETTINGS);
  const [activeMatch, setActiveMatch] = useState<DuelMatchPublicState | null>(null);
  const [openMatches, setOpenMatches] = useState<DuelMatchPublicState[]>([]);
  const [myActiveMatches, setMyActiveMatches] = useState<DuelMatchPublicState[]>([]);
  const [myHistory, setMyHistory] = useState<DuelMatchPublicState[]>([]);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlineDuelPlayer[]>([]);
  const [incomingInvite, setIncomingInvite] = useState<IncomingInvite | null>(null);

  // Form / UI State
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Live Answering State
  const [answerInput, setAnswerInput] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [lastGradedFeedback, setLastGradedFeedback] = useState<{
    key: string;
    isCorrect: boolean;
    points: number;
    speedBonus: number;
  } | null>(null);

  const recordedMatchesRef = useRef<Set<string>>(new Set());
  const timeoutSentRef = useRef<Set<string>>(new Set());
  const autoTimeoutAdvanceRef = useRef<Set<string>>(new Set());
  const lastFlashedIdxRef = useRef<number>(-1);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lobbyChannelRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const roomChannelRef = useRef<any>(null);
  const answerInputRef = useRef<HTMLInputElement | null>(null);

  const myName =
    extendedProfile?.name || profile?.name || user?.email?.split("@")[0] || "بطل العقل الخارق";
  const myAvatar = extendedProfile?.avatarUrl || profile?.avatar_url || null;
  const myLevel = extendedProfile?.currentLevel || "المستوى التأسيسي";

  const getToken = useCallback(async (): Promise<string | null> => {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  }, []);

  const clockInitializedRef = useRef<boolean>(false);
  const syncClockOffset = useCallback((serverNow?: string) => {
    if (!serverNow) return;
    const srv = new Date(serverNow).getTime();
    if (!Number.isFinite(srv)) return;
    const nextOffset = srv - Date.now();
    if (!clockInitializedRef.current) {
      clockInitializedRef.current = true;
      setClockOffsetMs(nextOffset);
    } else {
      setClockOffsetMs((prev) => (Math.abs(nextOffset - prev) > 1500 ? nextOffset : prev));
    }
  }, []);

  const broadcastRoomSync = useCallback(() => {
    try {
      roomChannelRef.current?.send({
        type: "broadcast",
        event: "state_changed",
        payload: { ts: Date.now() },
      });
    } catch {}
  }, []);

  // Fetch lobby (open rooms, active reconnectable matches, recent history)
  const fetchLobby = useCallback(async () => {
    if (!user?.id) return;
    const token = await getToken();
    if (!token) return;
    try {
      const resp = await fetch("/api/duel", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!resp.ok) return;
      const data = await resp.json();
      setOpenMatches(data.openMatches || []);
      setMyActiveMatches(data.myActiveMatches || []);
      setMyHistory(data.myHistory || []);
      syncClockOffset(data.serverNow);
    } catch {}
  }, [user?.id, getToken, syncClockOffset]);

  // Fetch specific match state
  const fetchMatch = useCallback(
    async (matchId: string) => {
      if (!user?.id) return null;
      const token = await getToken();
      if (!token) return null;
      try {
        const resp = await fetch(`/api/duel?matchId=${encodeURIComponent(matchId)}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        if (data.match) {
          syncClockOffset(data.match.serverNow);
          setActiveMatch(data.match);
          return data.match as DuelMatchPublicState;
        }
      } catch {}
      return null;
    },
    [user?.id, getToken, syncClockOffset]
  );

  // Initial lobby load + URL ?code= auto-join + sessionStorage reconnect
  useEffect(() => {
    if (!user?.id) return;
    void fetchLobby();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("code");
      if (urlCode && urlCode.trim().length >= 4) {
        setJoinCodeInput(urlCode.trim().toUpperCase());
      } else {
        const savedId = sessionStorage.getItem(ACTIVE_MATCH_KEY);
        if (savedId) {
          void fetchMatch(savedId);
        }
      }
    }
  }, [user?.id, fetchLobby, fetchMatch]);

  // Keep sessionStorage synced with active match ID
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeMatch && ["waiting", "ready", "in_progress", "tiebreaker"].includes(activeMatch.status)) {
      sessionStorage.setItem(ACTIVE_MATCH_KEY, activeMatch.id);
    } else if (activeMatch && ["completed", "cancelled"].includes(activeMatch.status)) {
      sessionStorage.removeItem(ACTIVE_MATCH_KEY);
    }
  }, [activeMatch]);

  // Supabase Realtime Lobby Presence + Direct Challenge Invites
  useEffect(() => {
    if (!user?.id) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase.channel("supermind-duel-lobby", {
      config: { presence: { key: user.id } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState() as Record<string, OnlineDuelPlayer[]>;
        const list: OnlineDuelPlayer[] = [];
        for (const entries of Object.values(state)) {
          if (entries && entries.length > 0) {
            const p = entries[0];
            if (p.userId !== user.id) list.push(p);
          }
        }
        setOnlinePlayers(list);
      })
      .on("broadcast", { event: "duel_invite" }, ({ payload }) => {
        const inv = payload as IncomingInvite & { targetUserId?: string };
        if (inv && inv.targetUserId === user.id && inv.fromUserId !== user.id) {
          setIncomingInvite(inv);
          playFx("click");
        }
      })
      .on("broadcast", { event: "duel_invite_declined" }, ({ payload }) => {
        const dec = payload as { targetUserId?: string; fromName?: string };
        if (dec && dec.targetUserId === user.id) {
          setPendingInviteTarget(null);
          setErrorBanner(`اعتذر ${dec.fromName || "اللاعب"} عن قبول الدعوة حالياً.`);
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            userId: user.id,
            name: myName,
            avatarUrl: myAvatar,
            level: myLevel,
            status: activeMatch ? "in_duel" : "online",
          });
        }
      });

    lobbyChannelRef.current = channel;
    return () => {
      lobbyChannelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [user?.id, myName, myAvatar, myLevel, activeMatch, playFx]);

  // Poll lobby every 6s when not in an active match
  useEffect(() => {
    if (!user?.id || activeMatch) return;
    const timer = setInterval(() => {
      void fetchLobby();
    }, 6000);
    return () => clearInterval(timer);
  }, [user?.id, activeMatch, fetchLobby]);

  // Per-Match Realtime Channel + Resilient Sync Poll
  useEffect(() => {
    if (!activeMatch?.id || !user?.id) return;
    const matchId = activeMatch.id;
    const supabase = getSupabaseClient();

    if (supabase) {
      const ch = supabase
        .channel(`supermind-duel-room:${matchId}`)
        .on("broadcast", { event: "state_changed" }, () => {
          void fetchMatch(matchId);
        })
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "duel_matches",
            filter: `id=eq.${matchId}`,
          },
          () => {
            void fetchMatch(matchId);
          }
        )
        .subscribe();

      roomChannelRef.current = ch;

      // Resilient background sync poll while match is active
      const poll = setInterval(() => {
        if (["waiting", "ready", "in_progress", "tiebreaker"].includes(activeMatch.status)) {
          void fetchMatch(matchId);
        }
      }, 1800);

      return () => {
        clearInterval(poll);
        roomChannelRef.current = null;
        supabase.removeChannel(ch);
      };
    }
  }, [activeMatch?.id, activeMatch?.status, user?.id, fetchMatch]);

  // 40ms Animation Ticker during live duel playback
  useEffect(() => {
    if (!activeMatch || (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker")) {
      return;
    }
    const id = setInterval(() => {
      setNowTick(Date.now());
    }, 40);
    return () => clearInterval(id);
  }, [activeMatch]);

  // Clear answer input whenever round/problem advances
  const currentProblemKey = activeMatch
    ? `${activeMatch.id}:${activeMatch.currentRound}:${activeMatch.currentProblem}`
    : "";

  useEffect(() => {
    setAnswerInput("");
    setSubmittingAnswer(false);
    lastFlashedIdxRef.current = -1;
  }, [currentProblemKey]);

  // Record completed duel in student's platform training history once
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== "completed" || !user?.id) return;
    if (recordedMatchesRef.current.has(activeMatch.id)) return;
    recordedMatchesRef.current.add(activeMatch.id);

    if (activeMatch.winnerId === user.id) {
      playFx("fanfare");
    } else {
      playFx("correct");
    }

    const myAns = activeMatch.answers.filter((a) => a.userId === user.id);
    const total = myAns.length;
    const correct = myAns.filter((a) => a.isCorrect).length;
    const wrong = total - correct;
    const durationSeconds = Math.max(
      1,
      Math.round(myAns.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
    );

    void recordRealTrainingSession({
      userId: user.id,
      userName: myName,
      type: "flash-anzan",
      title: `مبارزة العباقرة — SUPER MIND DUEL (${DUEL_DIFFICULTY_LABELS[activeMatch.settings.difficulty]})`,
      level: myLevel,
      totalQuestions: total,
      correctAnswers: correct,
      wrongAnswers: wrong,
      durationSeconds,
      studentEmail: user.email || undefined,
    });
  }, [activeMatch, user?.id, user?.email, myName, myLevel, playFx]);

  // ── API Action Helpers ──────────────────────────────────────────────────

  const handleCreateDuel = async (inviteTarget?: OnlineDuelPlayer) => {
    setErrorBanner(null);
    setBusyAction(inviteTarget ? `invite:${inviteTarget.userId}` : "create");
    playFx("click");
    try {
      const token = await getToken();
      if (!token) throw new Error("يرجى تسجيل الدخول أولاً");
      const resp = await fetch("/api/duel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          settings: {
            ...settings,
            hostCharacterId: player1CharId,
            guestCharacterId: player2CharId,
          },
          hostName: myName,
          hostAvatar: myAvatar,
          hostLevel: myLevel,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.match) {
        throw new Error(data.error || "تعذر إنشاء المبارزة");
      }
      syncClockOffset(data.match.serverNow);
      setActiveMatch(data.match);

      if (inviteTarget && lobbyChannelRef.current) {
        setPendingInviteTarget(inviteTarget.name);
        await lobbyChannelRef.current.send({
          type: "broadcast",
          event: "duel_invite",
          payload: {
            targetUserId: inviteTarget.userId,
            roomCode: data.match.roomCode,
            matchId: data.match.id,
            fromUserId: user?.id,
            fromName: myName,
            fromLevel: myLevel,
            difficulty: DUEL_DIFFICULTY_LABELS[settings.difficulty],
          },
        });
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      playFx("wrong");
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoinMatch = async (opts: { matchId?: string; roomCode?: string }) => {
    setErrorBanner(null);
    setBusyAction("join");
    playFx("click");
    try {
      const token = await getToken();
      if (!token) throw new Error("يرجى تسجيل الدخول أولاً");
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "join",
          matchId: opts.matchId,
          roomCode: opts.roomCode?.trim().toUpperCase(),
          playerName: myName,
          playerAvatar: myAvatar,
          playerLevel: myLevel,
          playerCharacterId: player1CharId,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.match) {
        throw new Error(data.error || "تعذر الانضمام إلى المبارزة");
      }
      syncClockOffset(data.match.serverNow);
      setActiveMatch(data.match);
      setIncomingInvite(null);
      setJoinCodeInput("");
      broadcastRoomSync();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "تعذر الانضمام");
      playFx("wrong");
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleReady = async (nextReady: boolean) => {
    if (!activeMatch) return;
    setBusyAction("ready");
    playFx("click");
    try {
      const token = await getToken();
      if (!token) return;
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "ready",
          matchId: activeMatch.id,
          ready: nextReady,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.match) {
        syncClockOffset(data.match.serverNow);
        setActiveMatch(data.match);
        broadcastRoomSync();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitAnswer = useCallback(
    async (submittedVal: number | null, elapsedAnswerMs: number) => {
      if (!activeMatch || !user?.id || submittingAnswer) return;
      setSubmittingAnswer(true);
      setErrorBanner(null);
      try {
        const token = await getToken();
        if (!token) {
          setErrorBanner("انتهت جلسة الدخول — يرجى إعادة تسجيل الدخول.");
          return;
        }
        const resp = await fetch("/api/duel/action", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "answer",
            matchId: activeMatch.id,
            roundNumber: activeMatch.currentRound,
            problemIndex: activeMatch.currentProblem,
            answer: submittedVal,
            responseTimeMs: Math.round(elapsedAnswerMs),
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          // If server already advanced, refresh match immediately; otherwise show error so player can retry!
          if (data.match) {
            syncClockOffset(data.match.serverNow);
            setActiveMatch(data.match);
          } else {
            setErrorBanner(data.error || "تعذر إرسال الإجابة، حاول مرة أخرى.");
          }
          return;
        }
        if (data.match) {
          syncClockOffset(data.match.serverNow);
          setActiveMatch(data.match);
          if (data.graded) {
            setLastGradedFeedback({
              key: `${activeMatch.currentRound}:${activeMatch.currentProblem}`,
              isCorrect: Boolean(data.graded.isCorrect),
              points: Number(data.graded.totalPoints || 0),
              speedBonus: Number(data.graded.speedBonus || 0),
            });
            if (data.graded.isCorrect) {
              const myPrior = (data.match as DuelMatchPublicState).answers.filter(
                (a) => a.userId === user.id
              );
              let streak = 0;
              for (let i = myPrior.length - 1; i >= 0; i--) {
                if (myPrior[i].isCorrect) streak++;
                else break;
              }
              const isSuper = streak > 0 && streak % 3 === 0;
              const myChar = getDuelCharacterById(
                activeMatch.host.id === user.id
                  ? activeMatch.settings.hostCharacterId
                  : activeMatch.settings.guestCharacterId
              );
              setOnlineAttackFx({
                id: Date.now(),
                from: 1,
                type: isSuper ? "super" : "normal",
                superLabel: isSuper ? myChar.superAttackNameAr : undefined,
              });
              setTimeout(() => setOnlineAttackFx(null), 950);
              if (onlineSoundEnabled) playFx(isSuper ? "fanfare" : "correct");
            } else if (onlineSoundEnabled) {
              playFx("wrong");
            }
          }
          broadcastRoomSync();
        }
      } catch {
        setErrorBanner("حدث خطأ في الاتصال أثناء إرسال الإجابة، حاول مجدداً.");
      } finally {
        setSubmittingAnswer(false);
      }
    },
    [activeMatch, user?.id, submittingAnswer, getToken, syncClockOffset, playFx, broadcastRoomSync, onlineSoundEnabled]
  );

  const handleForceTimeoutAdvance = useCallback(async () => {
    if (!activeMatch) return;
    const token = await getToken();
    if (!token) return;
    try {
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "timeout_advance", matchId: activeMatch.id }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.match) {
        syncClockOffset(data.match.serverNow);
        setActiveMatch(data.match);
        broadcastRoomSync();
      }
    } catch {}
  }, [activeMatch, getToken, syncClockOffset, broadcastRoomSync]);

  const handleLeaveMatch = async () => {
    if (!activeMatch) return;
    setBusyAction("leave");
    try {
      const token = await getToken();
      if (token) {
        await fetch("/api/duel/action", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "leave", matchId: activeMatch.id }),
        });
        broadcastRoomSync();
      }
    } finally {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(ACTIVE_MATCH_KEY);
      }
      setActiveMatch(null);
      setBusyAction(null);
      void fetchLobby();
    }
  };

  // ── Live Playback Timeline Derivation ───────────────────────────────────

  const currentProblem = useMemo(() => {
    if (!activeMatch) return null;
    return (
      activeMatch.problems.find(
        (p) =>
          p.roundNumber === activeMatch.currentRound &&
          p.problemIndex === activeMatch.currentProblem
      ) || null
    );
  }, [activeMatch]);

  const myCurrentAnswer = useMemo(() => {
    if (!activeMatch || !user?.id) return null;
    return (
      activeMatch.answers.find(
        (a) =>
          a.userId === user.id &&
          a.roundNumber === activeMatch.currentRound &&
          a.problemIndex === activeMatch.currentProblem
      ) || null
    );
  }, [activeMatch, user?.id]);

  const opponentPlayer = useMemo(() => {
    if (!activeMatch || !user?.id) return null;
    return activeMatch.host.id === user.id ? activeMatch.guest : activeMatch.host;
  }, [activeMatch, user?.id]);

  const opponentCurrentAnswer = useMemo(() => {
    if (!activeMatch || !opponentPlayer) return null;
    return (
      activeMatch.answers.find(
        (a) =>
          a.userId === opponentPlayer.id &&
          a.roundNumber === activeMatch.currentRound &&
          a.problemIndex === activeMatch.currentProblem
      ) || null
    );
  }, [activeMatch, opponentPlayer]);

  const timeline = useMemo(() => {
    if (
      !activeMatch ||
      !currentProblem ||
      !activeMatch.roundStartedAt ||
      (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker")
    ) {
      return null;
    }

    const serverAlignedNow = nowTick + clockOffsetMs;
    const startMs = new Date(activeMatch.roundStartedAt).getTime();
    const elapsedMs = serverAlignedNow - startMs;
    const prepMs = activeMatch.settings.prepSeconds * 1000;
    const intervalMs = currentProblem.speedSeconds * 1000;
    const sequenceMs = currentProblem.terms.length * intervalMs;
    const answerTimeoutMs = activeMatch.settings.answerTimeoutSeconds * 1000;

    if (elapsedMs < 0) {
      return {
        phase: "syncing" as const,
        countdown: Math.ceil(Math.abs(elapsedMs) / 1000),
        answerRemainingMs: answerTimeoutMs,
        answerElapsedMs: 0,
      };
    }

    if (elapsedMs < prepMs) {
      return {
        phase: "prep" as const,
        countdown: Math.max(1, Math.ceil((prepMs - elapsedMs) / 1000)),
        answerRemainingMs: answerTimeoutMs,
        answerElapsedMs: 0,
      };
    }

    if (elapsedMs < prepMs + sequenceMs) {
      const seqElapsed = elapsedMs - prepMs;
      const termIndex = Math.min(
        currentProblem.terms.length - 1,
        Math.floor(seqElapsed / intervalMs)
      );
      const ratioInTerm = (seqElapsed % intervalMs) / intervalMs;
      const isVisible = ratioInTerm < activeMatch.settings.flashVisibleRatio;
      return {
        phase: "flashing" as const,
        termIndex,
        totalTerms: currentProblem.terms.length,
        term: currentProblem.terms[termIndex],
        isVisible,
        answerRemainingMs: answerTimeoutMs,
        answerElapsedMs: 0,
      };
    }

    const answerElapsedMs = elapsedMs - (prepMs + sequenceMs);
    const answerRemainingMs = Math.max(0, answerTimeoutMs - answerElapsedMs);
    return {
      phase: "answering" as const,
      answerElapsedMs,
      answerRemainingMs,
      answerTimeoutMs,
    };
  }, [activeMatch, currentProblem, nowTick, clockOffsetMs]);

  // Subtle click sound on each newly flashed number
  useEffect(() => {
    if (timeline?.phase === "flashing" && timeline.isVisible) {
      if (lastFlashedIdxRef.current !== timeline.termIndex) {
        lastFlashedIdxRef.current = timeline.termIndex;
        playFx("click");
      }
    }
  }, [timeline, playFx]);

  // Auto-focus answer box when answering phase begins
  useEffect(() => {
    if (timeline?.phase === "answering" && !myCurrentAnswer) {
      answerInputRef.current?.focus();
    }
  }, [timeline?.phase, myCurrentAnswer]);

  // Auto-submit timeout if player runs out of time
  useEffect(() => {
    if (
      !activeMatch ||
      !timeline ||
      timeline.phase !== "answering" ||
      myCurrentAnswer ||
      submittingAnswer
    ) {
      return;
    }
    if (timeline.answerRemainingMs <= 0 && !timeoutSentRef.current.has(currentProblemKey)) {
      timeoutSentRef.current.add(currentProblemKey);
      void handleSubmitAnswer(null, activeMatch.settings.answerTimeoutSeconds * 1000);
    }
  }, [
    activeMatch,
    timeline,
    myCurrentAnswer,
    submittingAnswer,
    currentProblemKey,
    handleSubmitAnswer,
  ]);

  // Auto-resolve if opponent disconnected / exceeded timeout + 1.5s grace period (retries every 2.5s so match never sticks!)
  useEffect(() => {
    if (!activeMatch || !currentProblem || !activeMatch.roundStartedAt) return;
    if (!myCurrentAnswer || opponentCurrentAnswer) return;
    if (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker") return;

    const startMs = new Date(activeMatch.roundStartedAt).getTime();
    const flashMs = getProblemFlashDurationMs(currentProblem, activeMatch.settings.prepSeconds);
    const deadlineMs = startMs + flashMs + activeMatch.settings.answerTimeoutSeconds * 1000 + 1500;

    if (nowTick + clockOffsetMs >= deadlineMs) {
      const bucket = Math.floor((nowTick + clockOffsetMs - deadlineMs) / 2500);
      const retryKey = `${currentProblemKey}:${bucket}`;
      if (!autoTimeoutAdvanceRef.current.has(retryKey)) {
        autoTimeoutAdvanceRef.current.add(retryKey);
        void handleForceTimeoutAdvance();
      }
    }
  }, [
    activeMatch,
    currentProblem,
    myCurrentAnswer,
    opponentCurrentAnswer,
    nowTick,
    clockOffsetMs,
    currentProblemKey,
    handleForceTimeoutAdvance,
  ]);

  const handleCopyCode = () => {
    if (!activeMatch?.roomCode) return;
    navigator.clipboard?.writeText(activeMatch.roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // ── VIEW 0A: PLAY VS AI ARENA ───────────────────────────────────────────
  if (aiDuelActive) {
    return (
      <AiDuelArena
        settings={settings}
        player={{
          id: user?.id || "local-p1",
          name: myName,
          avatarUrl: myAvatar,
          level: myLevel,
        }}
        playerCharacterId={player1CharId}
        aiCharacterId={aiCharId}
        aiDifficulty={aiDifficulty}
        onExit={() => setAiDuelActive(false)}
      />
    );
  }

  // ── VIEW 0B: SAME-SCREEN 2-PLAYER LIVE ARENA ────────────────────────────
  if (sameScreenActive) {
    return (
      <SameScreenDuelArena
        settings={settings}
        player1={{
          id: user?.id || "local-p1",
          name: localP1Name.trim() || myName,
          avatarUrl: myAvatar,
          level: myLevel,
        }}
        player2={{
          id: "local-p2",
          name: localP2Name.trim() || "المنافس البطل",
          avatarUrl: null,
          level: "متحدّي مباشر",
        }}
        player1CharacterId={player1CharId}
        player2CharacterId={player2CharId}
        onExit={() => setSameScreenActive(false)}
      />
    );
  }

  // ── VIEW 1: COMPLETED RESULTS ───────────────────────────────────────────
  if (activeMatch && activeMatch.status === "completed" && user?.id) {
    return (
      <div className="py-6 sm:py-10 px-4 sm:px-6">
        <DuelResultsView
          match={activeMatch}
          currentUserId={user.id}
          onNewDuel={() => {
            setActiveMatch(null);
            void fetchLobby();
          }}
          onBackToLobby={() => {
            setActiveMatch(null);
            void fetchLobby();
          }}
        />
      </div>
    );
  }

  // ── VIEW 2: READY ROOM (WAITING / VS) ──────────────────────────────────
  if (activeMatch && (activeMatch.status === "waiting" || activeMatch.status === "ready")) {
    const isHost = activeMatch.host.id === user?.id;
    const myReady = isHost ? activeMatch.host.ready : Boolean(activeMatch.guest?.ready);
    const inviteUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/mental-arithmetic/duel?code=${activeMatch.roomCode}`
        : `https://supermindiq.com/mental-arithmetic/duel?code=${activeMatch.roomCode}`;
    const waShareUrl = getWhatsAppLink(
      `⚔️ أتحداك في لعبة مبارزة العباقرة (SUPER MIND DUEL)!\nرمز المبارزة: ${activeMatch.roomCode}\nاضغط للانضمام المباشر:\n${inviteUrl}`
    );

    return (
      <div dir="rtl" className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-lg">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">
                غرفة الاستعداد — SUPER MIND DUEL
              </h1>
              <p className="text-xs font-bold text-slate-500">
                لا تبدأ المبارزة إلا بعد تأكيد جاهزية اللاعبَين معاً
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLeaveMatch}
            disabled={busyAction === "leave"}
            className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-black flex items-center gap-1.5 hover:bg-rose-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>مغادرة</span>
          </button>
        </div>

        {/* Room Code & Share Bar */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-700 via-indigo-700 to-purple-800 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-right">
            <div className="text-xs font-bold text-indigo-200">رمز الدعوة الخاص بالمبارزة</div>
            <div dir="ltr" className="text-3xl sm:text-4xl font-black tracking-[0.22em] font-mono text-amber-300">
              {activeMatch.roomCode}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black flex items-center gap-1.5 transition-colors"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? "تم النسخ!" : "نسخ الرمز"}</span>
            </button>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>دعوة عبر واتساب</span>
            </a>
          </div>
        </div>

        {/* VS Players Split Card */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Host Card */}
          <div className="clay-card p-6 text-center space-y-3 border-2 border-brand-400/50">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 dark:bg-slate-800 border-2 border-brand-500 overflow-hidden flex items-center justify-center font-black text-3xl text-brand-700">
              {activeMatch.host.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeMatch.host.avatarUrl}
                  alt={activeMatch.host.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{activeMatch.host.name.charAt(0)}</span>
              )}
            </div>
            <div>
              <div className="font-black text-lg text-slate-900 dark:text-white">
                {activeMatch.host.name}
              </div>
              <div className="text-xs font-bold text-slate-500">{activeMatch.host.level}</div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black ${
                activeMatch.host.ready
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {activeMatch.host.ready ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>جاهز للمبارزة</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5" />
                  <span>بانتظار الاستعداد</span>
                </>
              )}
            </span>
          </div>

          {/* VS Emblem */}
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-rose-600 text-white font-black text-2xl flex items-center justify-center shadow-xl border-4 border-white dark:border-slate-900">
              VS
            </div>
          </div>

          {/* Guest Card */}
          <div className="clay-card p-6 text-center space-y-3 border-2 border-indigo-400/50">
            {activeMatch.guest ? (
              <>
                <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-100 dark:bg-slate-800 border-2 border-indigo-500 overflow-hidden flex items-center justify-center font-black text-3xl text-indigo-700">
                  {activeMatch.guest.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeMatch.guest.avatarUrl}
                      alt={activeMatch.guest.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{activeMatch.guest.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <div className="font-black text-lg text-slate-900 dark:text-white">
                    {activeMatch.guest.name}
                  </div>
                  <div className="text-xs font-bold text-slate-500">{activeMatch.guest.level}</div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black ${
                    activeMatch.guest.ready
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                  }`}
                >
                  {activeMatch.guest.ready ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>جاهز للمبارزة</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" />
                      <span>بانتظار الاستعداد</span>
                    </>
                  )}
                </span>
              </>
            ) : (
              <div className="py-6 space-y-3">
                <Loader2 className="w-10 h-10 mx-auto animate-spin text-brand-500" />
                <div className="font-black text-sm text-slate-700 dark:text-slate-200">
                  بانتظار انضمام الخصم...
                </div>
                <p className="text-xs text-slate-500">
                  شارك الرمز <strong>{activeMatch.roomCode}</strong> أو انتظر انضمام طالب من القائمة
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Settings Summary Pills */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300">
            الصعوبة: {DUEL_DIFFICULTY_LABELS[activeMatch.settings.difficulty]}
          </span>
          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300">
            {activeMatch.settings.digits} خانات • {activeMatch.settings.termsCount} أرقام
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
            السرعة: {activeMatch.settings.baseSpeedSeconds}s ({activeMatch.settings.speedMode === "progressive" ? "تصاعدية" : activeMatch.settings.speedMode === "per_round" ? "لكل جولة" : "ثابتة"})
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
            {activeMatch.settings.roundsCount} جولات × {activeMatch.settings.problemsPerRound} مسائل
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {DUEL_OPERATION_LABELS[activeMatch.settings.operationMode]}
          </span>
        </div>

        {/* Ready Button */}
        <div className="text-center">
          <button
            type="button"
            disabled={!activeMatch.guest || busyAction === "ready"}
            onClick={() => handleToggleReady(!myReady)}
            className={`px-8 py-4 rounded-2xl font-black text-base shadow-xl transition-all inline-flex items-center gap-2.5 disabled:opacity-50 ${
              myReady
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950"
            }`}
          >
            <Zap className="w-5 h-5" />
            <span>
              {!activeMatch.guest
                ? "بانتظار دخول الخصم للغرفة..."
                : myReady
                ? "أنت جاهز ✓ (بانتظار الخصم...)"
                : "أنا جاهز للمبارزة! ⚡"}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ── VIEW 3: LIVE DUEL ARENA (IN_PROGRESS / TIEBREAKER) ──────────────────
  if (
    activeMatch &&
    (activeMatch.status === "in_progress" || activeMatch.status === "tiebreaker") &&
    currentProblem
  ) {
    const isHost = activeMatch.host.id === user?.id;
    const myPlayer = isHost ? activeMatch.host : activeMatch.guest!;
    const oppPlayer = isHost ? activeMatch.guest! : activeMatch.host;

    const myChar = getDuelCharacterById(
      isHost ? activeMatch.settings.hostCharacterId : activeMatch.settings.guestCharacterId
    );
    const oppChar = getDuelCharacterById(
      isHost ? activeMatch.settings.guestCharacterId : activeMatch.settings.hostCharacterId
    );

    const totalStdProbs = Math.max(
      1,
      activeMatch.settings.roundsCount * activeMatch.settings.problemsPerRound
    );
    const dmgStep = Math.max(12, Math.round(75 / totalStdProbs));
    const myCorrectCount = activeMatch.answers.filter(
      (a) => a.userId === myPlayer.id && a.isCorrect
    ).length;
    const oppCorrectCount = activeMatch.answers.filter(
      (a) => a.userId === oppPlayer.id && a.isCorrect
    ).length;
    const myHp = Math.max(5, 100 - oppCorrectCount * dmgStep);
    const oppHp = Math.max(5, 100 - myCorrectCount * dmgStep);

    const getStreak = (uid: string) => {
      const list = activeMatch.answers.filter((a) => a.userId === uid);
      let s = 0;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].isCorrect) s++;
        else break;
      }
      return s;
    };
    const myCombo = getStreak(myPlayer.id);
    const oppCombo = getStreak(oppPlayer.id);

    const myAnimState: CharacterAnimState = onlineAttackFx
      ? onlineAttackFx.type === "super"
        ? "super_attack"
        : "normal_attack"
      : timeline?.phase === "flashing"
      ? "thinking"
      : timeline?.phase === "prep"
      ? "ready"
      : "idle";

    const oppAnimState: CharacterAnimState = onlineAttackFx
      ? "hit_reaction"
      : timeline?.phase === "flashing"
      ? "thinking"
      : timeline?.phase === "prep"
      ? "ready"
      : "idle";

    const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!timeline || timeline.phase !== "answering" || myCurrentAnswer || submittingAnswer) return;
      const trimmed = answerInput.trim();
      if (!trimmed || trimmed === "-") return;
      const num = Number(trimmed);
      if (!Number.isFinite(num)) return;
      void handleSubmitAnswer(num, timeline.answerElapsedMs);
    };

    const appendDigit = (ch: string) => {
      if (myCurrentAnswer || submittingAnswer) return;
      if (ch === "-") {
        setAnswerInput((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
        return;
      }
      setAnswerInput((prev) => (prev.length < 12 ? `${prev}${ch}` : prev));
    };

    const onlineCenterContent =
      !timeline || timeline.phase === "syncing" ? (
        <div className="text-center space-y-2">
          {lastGradedFeedback && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black ${
                lastGradedFeedback.isCorrect
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-rose-100 text-rose-700"
              }`}
            >
              {lastGradedFeedback.isCorrect
                ? `صحيح! +${lastGradedFeedback.points} نقطة`
                : "إجابة خاطئة"}
            </div>
          )}
          <Loader2 className="w-8 h-8 mx-auto animate-spin text-brand-600" />
          <div className="text-sm font-black text-slate-700 dark:text-slate-200">
            جاري مزامنة المسألة التالية...
          </div>
        </div>
      ) : timeline.phase === "prep" ? (
        <motion.div
          key={`prep-${timeline.countdown}`}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-1"
        >
          <div className="text-xs font-black text-brand-600">استعد للتركيز!</div>
          <div className="text-7xl sm:text-8xl font-black font-mono text-slate-900 dark:text-white">
            {timeline.countdown}
          </div>
        </motion.div>
      ) : timeline.phase === "flashing" ? (
        <div className="w-full flex flex-col items-center justify-center space-y-3">
          <div className="text-[11px] font-black text-slate-400">
            الرقم {timeline.termIndex + 1} من {timeline.totalTerms}
          </div>
          <div className="h-28 sm:h-36 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {timeline.isVisible ? (
                <motion.div
                  key={`term-${timeline.termIndex}`}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.08 }}
                  dir="ltr"
                  className={`text-6xl sm:text-8xl font-black font-mono tracking-tight ${
                    timeline.term.operator === "-"
                      ? "text-rose-600 dark:text-rose-400"
                      : timeline.term.operator === "×"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-slate-950 dark:text-white"
                  }`}
                >
                  {timeline.term.display}
                </motion.div>
              ) : (
                <div key="blank-gap" className="w-14 h-2 rounded-full bg-slate-200 dark:bg-slate-700" />
              )}
            </AnimatePresence>
          </div>
          <div className="w-full max-w-xs h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-150"
              style={{
                width: `${Math.round(((timeline.termIndex + 1) / timeline.totalTerms) * 100)}%`,
              }}
            />
          </div>
        </div>
      ) : (
        <div className="w-full space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-brand-600 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>الوقت المتبقي</span>
            </span>
            <span
              className={`font-mono text-sm ${
                timeline.answerRemainingMs <= 4000 ? "text-rose-600 animate-pulse" : "text-brand-600"
              }`}
            >
              {(timeline.answerRemainingMs / 1000).toFixed(1)}s
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                timeline.answerRemainingMs <= 4000 ? "bg-rose-500" : "bg-emerald-500"
              }`}
              style={{
                width: `${Math.round(
                  (timeline.answerRemainingMs / (timeline.answerTimeoutMs || 15000)) * 100
                )}%`,
              }}
            />
          </div>

          {myCurrentAnswer ? (
            <div className="text-center py-2 space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 font-black text-sm text-slate-900 dark:text-white">
                {myCurrentAnswer.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500" />
                )}
                <span>
                  {myCurrentAnswer.isCorrect
                    ? `أحسنت! +${myCurrentAnswer.totalPoints} نقطة`
                    : myCurrentAnswer.submittedAnswer === null
                    ? "انتهى وقت الإجابة!"
                    : "إجابة غير صحيحة"}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-500" />
                  <span>بانتظار {oppPlayer.name}...</span>
                </div>
                {timeline.answerRemainingMs <= 0 && (
                  <button
                    type="button"
                    onClick={() => void handleForceTimeoutAdvance()}
                    className="px-3.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                  >
                    متابعة الآن (انتهى وقت الخصم) ⏭️
                  </button>
                )}
              </div>
            </div>
          ) : activeMatch.settings.answerMode === "choices" && currentProblem.choices?.length > 0 ? (
            <div className="space-y-2 pt-1">
              {errorBanner && (
                <div className="p-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold text-center">
                  {errorBanner}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                {currentProblem.choices.map((val, cIdx) => (
                  <button
                    key={`online-choice-${cIdx}`}
                    type="button"
                    disabled={submittingAnswer}
                    onClick={() => void handleSubmitAnswer(val, timeline.answerElapsedMs)}
                    className="py-3 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/60 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                  >
                    <span className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-black flex items-center justify-center shrink-0">
                      {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                    </span>
                    <span dir="ltr" className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      {val}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-2 pt-1">
              {errorBanner && (
                <div className="p-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold text-center">
                  {errorBanner}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  ref={answerInputRef}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="أدخل الناتج"
                  value={answerInput}
                  onChange={(e) => {
                    setAnswerInput(normalizeDuelNumberInput(e.target.value));
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl border-2 border-brand-400 bg-slate-50 dark:bg-slate-800 text-center text-2xl font-black font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingAnswer || !answerInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-black text-sm shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  {submittingAnswer ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>هجوم</span>
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1" dir="ltr">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => appendDigit(k)}
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-black text-sm font-mono text-slate-900 dark:text-white active:scale-95"
                  >
                    {k}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAnswerInput((prev) => prev.slice(0, -1))}
                  aria-label="حذف"
                  className="py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center active:scale-95"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      );

    return (
      <div dir="rtl" className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <DuelBattleStage
          modeBadge="🌐 مبارزة أونلاين (ONLINE DUEL)"
          roundBadge={`الجولة ${activeMatch.currentRound}/${activeMatch.settings.roundsCount} • س${activeMatch.currentProblem}`}
          speedLabel={`${currentProblem.speedSeconds}s / رقم`}
          isTiebreaker={activeMatch.isTiebreaker}
          showRoundsCount={activeMatch.settings.winCondition === "rounds"}
          fighter1={{
            name: `${myPlayer.name} (أنت)`,
            level: myPlayer.level,
            avatarUrl: myPlayer.avatarUrl,
            character: myChar,
            hp: myHp,
            score: myPlayer.score,
            roundsWon: myPlayer.roundsWon,
            combo: myCombo,
            animState: myAnimState,
          }}
          fighter2={{
            name: oppPlayer.name,
            level: oppPlayer.level,
            avatarUrl: oppPlayer.avatarUrl,
            character: oppChar,
            hp: oppHp,
            score: oppPlayer.score,
            roundsWon: oppPlayer.roundsWon,
            combo: oppCombo,
            animState: oppAnimState,
          }}
          attackEffect={onlineAttackFx}
          soundEnabled={onlineSoundEnabled}
          onToggleSound={() => setOnlineSoundEnabled((s) => !s)}
          onExit={handleLeaveMatch}
          centerContent={onlineCenterContent}
        />
      </div>
    );
  }

  // ── VIEW 4: MAIN LOBBY (CREATE / JOIN / ONLINE PLAYERS / HISTORY) ───────
  return (
    <div dir="rtl" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header Banner */}
      <div className="rounded-[2rem] p-6 sm:p-8 bg-gradient-to-br from-slate-950 via-brand-900 to-indigo-950 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              <Swords className="w-4 h-4" />
              <span>مبارزة مباشرة بين طالبين • SUPER MIND DUEL</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black">
              مبارزة العباقرة — تحدي الفلاش أنزان المباشر ⚔️
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 max-w-2xl leading-relaxed">
              تحدَّ زملاءك في الوقت الحقيقي بأرقام وتوقيت متطابق تماماً، واحصد نقاط السرعة والدقة مع جولات فاصلة عند التعادل!
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/mental-arithmetic"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black flex items-center gap-1.5 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>الحساب الذهني</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Incoming Challenge Invite Toast */}
      {incomingInvite && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950/15 flex items-center justify-center shrink-0">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <div className="font-black text-sm sm:text-base">
                ⚔️ تحدٍ مباشر من {incomingInvite.fromName}!
              </div>
              <div className="text-xs font-bold opacity-90">
                المستوى: {incomingInvite.fromLevel} • الصعوبة: {incomingInvite.difficulty} • الرمز:{" "}
                <span className="font-mono">{incomingInvite.roomCode}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleJoinMatch({ matchId: incomingInvite.matchId })}
              className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-black hover:bg-slate-800 transition-colors"
            >
              قبول التحدي الآن ⚡
            </button>
            <button
              type="button"
              onClick={() => {
                if (lobbyChannelRef.current && incomingInvite) {
                  void lobbyChannelRef.current.send({
                    type: "broadcast",
                    event: "duel_invite_declined",
                    payload: {
                      targetUserId: incomingInvite.fromUserId,
                      fromName: myName,
                    },
                  });
                }
                setIncomingInvite(null);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/30 hover:bg-white/45 text-slate-950 text-xs font-black"
            >
              رفض
            </button>
          </div>
        </motion.div>
      )}

      {/* Reconnect Active Match Banner */}
      {myActiveMatches.length > 0 && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-black">
            <RefreshCw className="w-5 h-5 text-emerald-600 animate-spin" />
            <span>
              لديك مبارزة جارية برمز{" "}
              <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-200/70 dark:bg-emerald-900">
                {myActiveMatches[0].roomCode}
              </span>{" "}
              — يمكنك العودة إليها فوراً!
            </span>
          </div>
          <button
            type="button"
            onClick={() => void fetchMatch(myActiveMatches[0].id)}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shrink-0"
          >
            العودة للمبارزة ⚡
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
          {errorBanner}
        </div>
      )}

      {/* THREE MAIN GAME MODE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            id: "vs_ai" as const,
            title: "اللعب ضد الجهاز",
            en: "PLAY VS AI",
            desc: "اختر شخصيتك وخصمك ومستوى ذكاء الجهاز (سهل، متوسط، صعب، محترف)",
            icon: <Bot className="w-6 h-6" />,
            gradient: "from-violet-600 to-indigo-700",
          },
          {
            id: "same_screen" as const,
            title: "اللعب مع صديق على نفس الشاشة",
            en: "LOCAL DUEL",
            desc: "شخصان على نفس الجهاز — اختر شخصية لكل لاعب وتنافسا بالوقت نفسه",
            icon: <Monitor className="w-6 h-6" />,
            gradient: "from-amber-500 to-orange-600",
          },
          {
            id: "online" as const,
            title: "اللعب عبر الإنترنت",
            en: "ONLINE DUEL",
            desc: "تحدَّ صديقك برمز خاص أو ادعُ أي لاعب متصل مباشرةً أونلاين",
            icon: <Globe className="w-6 h-6" />,
            gradient: "from-emerald-600 to-teal-700",
          },
        ].map((card) => {
          const active = duelMode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                playFx("toggle");
                setDuelMode(card.id);
              }}
              className={`p-5 rounded-3xl border-2 text-right transition-all flex flex-col gap-2.5 ${
                active
                  ? "border-brand-600 bg-white dark:bg-slate-900 shadow-xl scale-[1.01] ring-4 ring-brand-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:border-brand-400"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-lg`}
                >
                  {card.icon}
                </div>
                <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {card.en}
                </span>
              </div>
              <div>
                <h2 className="font-black text-base text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Waiting for Invite Acceptance Status */}
      {pendingInviteTarget && !activeMatch && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-300 dark:border-indigo-800 flex items-center justify-between text-xs font-black text-indigo-800 dark:text-indigo-200">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>بانتظار قبول الدعوة من {pendingInviteTarget}...</span>
          </div>
          <button
            type="button"
            onClick={() => setPendingInviteTarget(null)}
            className="text-rose-600 hover:underline"
          >
            إلغاء
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Main Column: Characters + Settings Studio + Launch (7 cols) */}
        <div className="lg:col-span-7 clay-card p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-brand-100 dark:bg-brand-950 text-brand-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-black text-lg text-slate-900 dark:text-white">
                  {duelMode === "vs_ai"
                    ? "إعداد مبارزة ضد الذكاء الاصطناعي 🤖"
                    : duelMode === "same_screen"
                    ? "إعداد مبارزة على نفس الشاشة 👥"
                    : "إعداد مبارزة أونلاين 🌐"}
                </h2>
                <p className="text-xs font-bold text-slate-500">
                  اختر الشخصيات واضبط قواعد Flash Anzan ثم انطلق للمواجهة!
                </p>
              </div>
            </div>
          </div>

          {/* Character Pickers & Mode-Specific Setup */}
          <CharacterSelector
            label={duelMode === "same_screen" ? "اختر شخصية اللاعب الأول (اليمين):" : "اختر شخصيتك في الساحة:"}
            selectedId={player1CharId}
            onSelect={setPlayer1CharId}
            side="right"
          />

          {duelMode === "vs_ai" && (
            <div className="space-y-4 p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60">
              <CharacterSelector
                label="اختر شخصية خصم الذكاء الاصطناعي (اليسار):"
                selectedId={aiCharId}
                onSelect={setAiCharId}
                side="left"
              />
              <div className="space-y-2">
                <div className="text-xs font-black text-indigo-900 dark:text-indigo-200">
                  مستوى ذكاء الخصم (AI):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(["easy", "medium", "hard", "pro"] as DuelAiDifficulty[]).map((lvl) => {
                    const prof = DUEL_AI_PROFILES[lvl];
                    const active = aiDifficulty === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setAiDifficulty(lvl)}
                        className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                          active
                            ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
                            : "border-indigo-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <div className="font-black text-xs">{prof.labelAr}</div>
                        <div className={`text-[9px] mt-0.5 ${active ? "text-indigo-100" : "text-slate-500"}`}>
                          {prof.descAr.split(" • ")[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {duelMode === "same_screen" && (
            <div className="space-y-3 p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
              <CharacterSelector
                label="اختر شخصية اللاعب الثاني (اليسار):"
                selectedId={player2CharId}
                onSelect={setPlayer2CharId}
                side="left"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
                    اسم اللاعب الأول
                  </label>
                  <input
                    type="text"
                    placeholder={myName}
                    value={localP1Name}
                    onChange={(e) => setLocalP1Name(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
                    اسم اللاعب الثاني
                  </label>
                  <input
                    type="text"
                    placeholder="المنافس البطل"
                    value={localP2Name}
                    onChange={(e) => setLocalP2Name(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Preserved Full Flash Anzan Settings Panel */}
          <DuelSettingsPanel settings={settings} onChange={setSettings} />

          {/* Primary Launch Button for Selected Mode */}
          {duelMode === "vs_ai" ? (
            <button
              type="button"
              onClick={() => {
                playFx("fanfare");
                setAiDuelActive(true);
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black text-base shadow-xl flex items-center justify-center gap-2 transition-all"
            >
              <Bot className="w-5 h-5" />
              <span>ابدأ المبارزة ضد الذكاء الاصطناعي الآن ⚔️</span>
            </button>
          ) : duelMode === "same_screen" ? (
            <button
              type="button"
              onClick={() => {
                playFx("fanfare");
                setSameScreenActive(true);
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-base shadow-xl flex items-center justify-center gap-2 transition-all"
            >
              <Swords className="w-5 h-5" />
              <span>ابدأ المبارزة المباشرة على نفس الشاشة الآن ⚔️</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleCreateDuel()}
              disabled={busyAction === "create"}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-base shadow-xl flex items-center justify-center gap-2.5 transition-all disabled:opacity-60"
            >
              {busyAction === "create" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Swords className="w-5 h-5" />
              )}
              <span>إنشاء غرفة أونلاين وتوليد رمز المبارزة ⚔️</span>
            </button>
          )}
        </div>

        {/* Right Column: Join by Code + Online Players + Open Rooms (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Join by Room Code */}
          <div className="clay-card p-5 space-y-3">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-500" />
              <span>الانضمام إلى مبارزة برمز خاص</span>
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                maxLength={8}
                placeholder="مثال: SM48K2"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-black tracking-widest uppercase text-center focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={!joinCodeInput.trim() || busyAction === "join"}
                onClick={() => handleJoinMatch({ roomCode: joinCodeInput })}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors disabled:opacity-50"
              >
                انضمام
              </button>
            </div>
          </div>

          {/* Online Students Ready to Duel */}
          <div className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>الطلاب المتصلون الآن</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">
                {onlinePlayers.length} متصل
              </span>
            </div>

            {onlinePlayers.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500 space-y-1">
                <WifiOff className="w-5 h-5 mx-auto text-slate-400" />
                <div>لا يوجد طلاب آخرون في الساحة هذه اللحظة.</div>
                <div className="font-bold text-brand-600">
                  أنشئ غرفة وشارك الرمز مع صديقك عبر واتساب!
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {onlinePlayers.map((op) => (
                  <div
                    key={op.userId}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-black text-xs text-slate-900 dark:text-white truncate">
                          {op.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">{op.level}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyAction === `invite:${op.userId}`}
                      onClick={() => handleCreateDuel(op)}
                      className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-black shrink-0"
                    >
                      تحدّاه ⚔️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Waiting Rooms */}
          <div className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-600" />
                <span>غرف مبارزة مفتوحة بانتظار خصم</span>
              </h3>
              <button
                type="button"
                onClick={() => void fetchLobby()}
                className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>تحديث</span>
              </button>
            </div>

            {openMatches.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
                لا توجد غرف مفتوحة حالياً — كن أول من ينشئ مبارزة!
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {openMatches.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-xs text-slate-900 dark:text-white truncate">
                        {m.host.name}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {DUEL_DIFFICULTY_LABELS[m.settings.difficulty]} • {m.settings.digits} خانات •{" "}
                        {m.settings.baseSpeedSeconds}s • {m.settings.roundsCount} جولات
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinMatch({ matchId: m.id })}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black shrink-0"
                    >
                      {m.host.id === user?.id ? "دخول غرفتي" : "تحدّي الآن"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Duel History */}
          {myHistory.length > 0 && (
            <div className="clay-card p-5 space-y-3">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>سجل مبارزاتك الأخيرة</span>
              </h3>
              <div className="space-y-2">
                {myHistory.slice(0, 5).map((h) => {
                  const won = h.winnerId === user?.id;
                  const opp = h.host.id === user?.id ? h.guest : h.host;
                  return (
                    <div
                      key={h.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className={`font-black ${won ? "text-emerald-600" : "text-rose-500"}`}>
                          {won ? "فوز 🏆" : "خسارة"}
                        </span>{" "}
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          ضد {opp?.name || "خصم"}
                        </span>
                      </div>
                      <span className="font-mono font-black text-brand-600">
                        {h.host.score} - {h.guest?.score ?? 0}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
