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
  Flame,
  Wifi,
  WifiOff,
  Loader2,
  Trophy,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Delete,
  MessageCircle,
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
import DuelSettingsPanel from "@/components/duel/DuelSettingsPanel";
import DuelResultsView from "@/components/duel/DuelResultsView";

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

  const syncClockOffset = useCallback((serverNow?: string) => {
    if (!serverNow) return;
    const srv = new Date(serverNow).getTime();
    if (Number.isFinite(srv)) {
      setClockOffsetMs(srv - Date.now());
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
          settings,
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
            action: "answer",
            matchId: activeMatch.id,
            roundNumber: activeMatch.currentRound,
            problemIndex: activeMatch.currentProblem,
            answer: submittedVal,
            responseTimeMs: Math.round(elapsedAnswerMs),
          }),
        });
        const data = await resp.json();
        if (resp.ok && data.match) {
          syncClockOffset(data.match.serverNow);
          setActiveMatch(data.match);
          if (data.graded) {
            setLastGradedFeedback({
              key: `${activeMatch.currentRound}:${activeMatch.currentProblem}`,
              isCorrect: Boolean(data.graded.isCorrect),
              points: Number(data.graded.totalPoints || 0),
              speedBonus: Number(data.graded.speedBonus || 0),
            });
            playFx(data.graded.isCorrect ? "correct" : "wrong");
          }
          broadcastRoomSync();
        }
      } finally {
        setSubmittingAnswer(false);
      }
    },
    [activeMatch, user?.id, submittingAnswer, getToken, syncClockOffset, playFx, broadcastRoomSync]
  );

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

  // Auto-resolve if opponent disconnected / exceeded timeout + 1.5s grace period
  useEffect(() => {
    if (!activeMatch || !currentProblem || !activeMatch.roundStartedAt) return;
    if (!myCurrentAnswer || opponentCurrentAnswer) return;
    if (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker") return;

    const startMs = new Date(activeMatch.roundStartedAt).getTime();
    const flashMs = getProblemFlashDurationMs(currentProblem, activeMatch.settings.prepSeconds);
    const deadlineMs = startMs + flashMs + activeMatch.settings.answerTimeoutSeconds * 1000 + 1500;

    if (nowTick + clockOffsetMs >= deadlineMs && !autoTimeoutAdvanceRef.current.has(currentProblemKey)) {
      autoTimeoutAdvanceRef.current.add(currentProblemKey);
      void (async () => {
        const token = await getToken();
        if (!token) return;
        const resp = await fetch("/api/duel/action", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "timeout_advance", matchId: activeMatch.id }),
        });
        const data = await resp.json();
        if (resp.ok && data.match) {
          syncClockOffset(data.match.serverNow);
          setActiveMatch(data.match);
          broadcastRoomSync();
        }
      })();
    }
  }, [
    activeMatch,
    currentProblem,
    myCurrentAnswer,
    opponentCurrentAnswer,
    nowTick,
    clockOffsetMs,
    currentProblemKey,
    getToken,
    syncClockOffset,
    broadcastRoomSync,
  ]);

  const handleCopyCode = () => {
    if (!activeMatch?.roomCode) return;
    navigator.clipboard?.writeText(activeMatch.roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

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

    const totalScoreSum = Math.max(1, myPlayer.score + oppPlayer.score);
    const myScorePct = Math.round((myPlayer.score / totalScoreSum) * 100);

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

    return (
      <div dir="rtl" className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-5">
        {/* Top Live VS Scoreboard */}
        <div className="rounded-3xl bg-slate-950 text-white p-4 sm:p-5 shadow-2xl border border-indigo-500/30 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              {activeMatch.isTiebreaker ? (
                <span className="px-3 py-1 rounded-full bg-rose-600 text-white font-black flex items-center gap-1 animate-pulse">
                  <Flame className="w-3.5 h-3.5" />
                  <span>جولة فاصلة حاسمة 🔥</span>
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-brand-600 text-white font-black">
                  الجولة {activeMatch.currentRound} / {activeMatch.settings.roundsCount} • المسألة{" "}
                  {activeMatch.currentProblem} / {activeMatch.settings.problemsPerRound}
                </span>
              )}
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-amber-300 font-bold">
                <Zap className="w-3 h-3" />
                {currentProblem.speedSeconds}s / رقم
              </span>
            </div>

            <button
              type="button"
              onClick={handleLeaveMatch}
              className="text-slate-400 hover:text-rose-400 font-bold flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>انسحاب</span>
            </button>
          </div>

          {/* Players VS Row */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            {/* Me */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-brand-600 border-2 border-brand-400 overflow-hidden flex items-center justify-center font-black text-lg shrink-0">
                {myPlayer.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={myPlayer.avatarUrl} alt={myPlayer.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{myPlayer.name.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-black text-xs sm:text-sm truncate">{myPlayer.name} (أنت)</div>
                <div className="text-[10px] text-indigo-300 truncate">{myPlayer.level}</div>
                <div className="text-lg sm:text-2xl font-black text-amber-300 font-mono leading-tight">
                  {myPlayer.score}
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-amber-400 to-rose-600 font-black text-sm sm:text-base flex items-center justify-center shadow-lg">
                VS
              </div>
              {activeMatch.settings.winCondition === "rounds" && (
                <div className="text-[10px] font-mono font-bold text-slate-300 mt-1">
                  {myPlayer.roundsWon} - {oppPlayer.roundsWon}
                </div>
              )}
            </div>

            {/* Opponent */}
            <div className="flex items-center justify-end gap-2.5 sm:gap-3 text-left">
              <div className="min-w-0">
                <div className="font-black text-xs sm:text-sm truncate flex items-center justify-end gap-1">
                  <Wifi className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{oppPlayer.name}</span>
                </div>
                <div className="text-[10px] text-indigo-300 truncate">{oppPlayer.level}</div>
                <div className="text-lg sm:text-2xl font-black text-cyan-300 font-mono leading-tight">
                  {oppPlayer.score}
                </div>
              </div>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-cyan-600 border-2 border-cyan-400 overflow-hidden flex items-center justify-center font-black text-lg shrink-0">
                {oppPlayer.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={oppPlayer.avatarUrl} alt={oppPlayer.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{oppPlayer.name.charAt(0)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Live Tug-of-War Points Bar */}
          <div className="h-2.5 rounded-full bg-cyan-500/40 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-brand-500 transition-all duration-500"
              style={{ width: `${myPlayer.score === 0 && oppPlayer.score === 0 ? 50 : myScorePct}%` }}
            />
          </div>
        </div>

        {/* Center Stage: Flash Display / Countdown / Answer Input */}
        <div className="min-h-[340px] sm:min-h-[380px] rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden">
          {!timeline || timeline.phase === "syncing" ? (
            <div className="text-center space-y-4">
              {lastGradedFeedback && (
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-black ${
                    lastGradedFeedback.isCorrect
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {lastGradedFeedback.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>إجابة صحيحة! +{lastGradedFeedback.points} نقطة</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" />
                      <span>إجابة غير صحيحة — استعد للمسألة التالية!</span>
                    </>
                  )}
                </div>
              )}
              <Loader2 className="w-10 h-10 mx-auto animate-spin text-brand-600" />
              <div className="text-lg font-black text-slate-800 dark:text-white">
                جاري مزامنة المسألة التالية...
              </div>
            </div>
          ) : timeline.phase === "prep" ? (
            <motion.div
              key={`prep-${timeline.countdown}`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-3"
            >
              <div className="text-sm font-black text-brand-600 dark:text-brand-400">
                استعد... ستبدأ الأرقام الآن!
              </div>
              <div className="text-8xl sm:text-9xl font-black text-slate-900 dark:text-white font-mono">
                {timeline.countdown}
              </div>
            </motion.div>
          ) : timeline.phase === "flashing" ? (
            <div className="w-full flex flex-col items-center justify-center space-y-6">
              <div className="text-xs font-black text-slate-400">
                الرقم {timeline.termIndex + 1} من {timeline.totalTerms}
              </div>
              <div className="h-44 sm:h-52 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {timeline.isVisible ? (
                    <motion.div
                      key={`term-${timeline.termIndex}`}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.08 }}
                      dir="ltr"
                      className={`text-7xl sm:text-9xl font-black font-mono tracking-tight ${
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
                    <div key="blank-gap" className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
                  )}
                </AnimatePresence>
              </div>
              {/* Sequence Progress Bar */}
              <div className="w-full max-w-md h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-brand-600 transition-all duration-150"
                  style={{
                    width: `${Math.round(((timeline.termIndex + 1) / timeline.totalTerms) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            /* ANSWERING PHASE */
            <div className="w-full max-w-md space-y-5">
              {/* Countdown Timer Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>الوقت المتبقي للإجابة</span>
                  </span>
                  <span
                    className={`font-mono text-base ${
                      timeline.answerRemainingMs <= 4000 ? "text-rose-600 animate-pulse" : "text-brand-600"
                    }`}
                  >
                    {(timeline.answerRemainingMs / 1000).toFixed(1)}s
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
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
              </div>

              {myCurrentAnswer ? (
                <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center space-y-3">
                  <div
                    className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
                      myCurrentAnswer.isCorrect
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-rose-100 text-rose-600"
                    }`}
                  >
                    {myCurrentAnswer.isCorrect ? (
                      <CheckCircle2 className="w-8 h-8" />
                    ) : (
                      <XCircle className="w-8 h-8" />
                    )}
                  </div>
                  <div className="font-black text-lg text-slate-900 dark:text-white">
                    {myCurrentAnswer.isCorrect
                      ? `أحسنت! +${myCurrentAnswer.totalPoints} نقطة`
                      : myCurrentAnswer.submittedAnswer === null
                      ? "انتهى وقت الإجابة!"
                      : "إجابة غير صحيحة"}
                  </div>
                  {myCurrentAnswer.isCorrect && myCurrentAnswer.speedBonus > 0 && (
                    <div className="text-xs font-bold text-amber-600">
                      ⚡ مكافأة السرعة: +{myCurrentAnswer.speedBonus} نقطة
                    </div>
                  )}
                  <div className="pt-2 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                    <span>بانتظار إنهاء {oppPlayer.name} للإجابة...</span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="text-center text-sm font-black text-slate-700 dark:text-slate-200">
                    أدخل الناتج النهائي بأسرع وقت! ⚡
                  </div>
                  <input
                    ref={answerInputRef}
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    placeholder="؟"
                    value={answerInput}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9-]/g, "");
                      setAnswerInput(v);
                    }}
                    className="w-full py-4 px-4 rounded-2xl border-2 border-brand-400 bg-slate-50 dark:bg-slate-800 text-center text-4xl font-black font-mono text-slate-900 dark:text-white focus:ring-4 focus:ring-brand-500/20 focus:outline-none"
                  />

                  {/* Touch-Friendly Mobile Keypad */}
                  <div className="grid grid-cols-3 gap-2" dir="ltr">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0"].map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => appendDigit(k)}
                        className="py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-black text-lg font-mono text-slate-900 dark:text-white active:scale-95 transition-all"
                      >
                        {k}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setAnswerInput((prev) => prev.slice(0, -1))}
                      aria-label="حذف"
                      className="py-3 rounded-xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center active:scale-95 transition-all"
                    >
                      <Delete className="w-5 h-5" />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingAnswer || !answerInput.trim()}
                    className="w-full py-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-base shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                  >
                    {submittingAnswer ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                    <span>إرسال الإجابة الآن</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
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
              onClick={() => setIncomingInvite(null)}
              className="px-3 py-2.5 rounded-xl bg-white/30 text-slate-950 text-xs font-black"
            >
              تجاهل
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Main Column: Create Duel Settings Studio (7 cols) */}
        <div className="lg:col-span-7 clay-card p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-brand-100 dark:bg-brand-950 text-brand-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-black text-lg text-slate-900 dark:text-white">
                  إنشاء مبارزة جديدة
                </h2>
                <p className="text-xs font-bold text-slate-500">
                  خصّص الأرقام والسرعة والجولات ثم ادعُ خصمك
                </p>
              </div>
            </div>
          </div>

          <DuelSettingsPanel settings={settings} onChange={setSettings} />

          <button
            type="button"
            onClick={() => handleCreateDuel()}
            disabled={busyAction === "create"}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-black text-base shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2.5 transition-all disabled:opacity-60"
          >
            {busyAction === "create" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Swords className="w-5 h-5" />
            )}
            <span>إنشاء غرفة المبارزة والحصول على الرمز ⚔️</span>
          </button>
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
