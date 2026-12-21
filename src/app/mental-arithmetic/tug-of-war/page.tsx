"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Monitor,
  Globe,
  Users,
  Copy,
  Check,
  Sparkles,
  Zap,
  LogOut,
  ArrowRight,
  Clock,
  Send,
  WifiOff,
  Loader2,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Delete,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import { recordRealTrainingSession } from "@/lib/platform-store";
import { getWhatsAppLink } from "@/lib/constants";
import {
  DEFAULT_DUEL_SETTINGS,
  DUEL_DIFFICULTY_LABELS,
  DuelMatchPublicState,
  DuelSettings,
  getProblemFlashDurationMs,
} from "@/lib/duel-engine";
import {
  CharacterAnimState,
  DUEL_AI_PROFILES,
  DuelAiDifficulty,
} from "@/lib/duel-characters";
import { computeTugRopeSnapshot, TugTieRule } from "@/lib/tug-of-war-engine";
import DuelSettingsPanel from "@/components/duel/DuelSettingsPanel";
import DuelResultsView from "@/components/duel/DuelResultsView";
import TugOfWarStage, { TugPullFx } from "@/components/tug-of-war/TugOfWarStage";
import {
  useGameAudioPrefs,
  playGameCountdownAudio,
  playGameFlashTermAudio,
  playGameCorrectAudio,
  stopAllGameSpeech,
} from "@/lib/game-audio-prefs";
import {
  ThemedPrepCountdown,
  ThemedFlashNumberCard,
} from "@/components/duel/DuelQuestionStageCard";
import TugOfWarLocalOrAiArena from "@/components/tug-of-war/TugOfWarLocalOrAiArena";

interface OnlineTugPlayer {
  userId: string;
  name: string;
  level: string;
}

interface IncomingTugInvite {
  roomCode: string;
  matchId: string;
  fromUserId: string;
  fromName: string;
  fromLevel: string;
}

const ARABIC_OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ"];
const ACTIVE_TUG_KEY = "supermind_active_tug_id";

function normalizeNum(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9-]/g, "");
}

export default function SuperMindTugOfWarPage() {
  const { user, profile, extendedProfile } = useAuth();
  const { playFx } = useApp();

  // Mode & Shared Settings (EXACTLY reuses DuelSettings + DuelSettingsPanel!)
  const [playMode, setPlayMode] = useState<"vs_ai" | "same_screen" | "online">("vs_ai");
  const [localActiveMode, setLocalActiveMode] = useState<"vs_ai" | "same_screen" | null>(null);
  const [settings, setSettings] = useState<DuelSettings>({
    ...DEFAULT_DUEL_SETTINGS,
    gameType: "tug_of_war",
    roundsCount: 5,
    problemsPerRound: 1,
    teamSize: 3,
    pullStrength: 20,
    tieRule: "speed_advantage",
  });
  const [team1Name, setTeam1Name] = useState("فريق النسور الذهبية");
  const [team2Name, setTeam2Name] = useState("فريق البرق الأزرق");
  const [aiDifficulty, setAiDifficulty] = useState<DuelAiDifficulty>("medium");

  // Online Match State
  const [activeMatch, setActiveMatch] = useState<DuelMatchPublicState | null>(null);
  const [openMatches, setOpenMatches] = useState<DuelMatchPublicState[]>([]);
  const [myActiveMatches, setMyActiveMatches] = useState<DuelMatchPublicState[]>([]);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlineTugPlayer[]>([]);
  const [incomingInvite, setIncomingInvite] = useState<IncomingTugInvite | null>(null);
  const [pendingInviteTarget, setPendingInviteTarget] = useState<string | null>(null);
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Online Live State
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [answerInput, setAnswerInput] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [onlineSoundEnabled, setOnlineSoundEnabled] = useState(true);
  const { audioPrefs, updateAudioPrefs } = useGameAudioPrefs();
  const lastCountdownRef = useRef(-1);

  useEffect(() => {
    return () => stopAllGameSpeech();
  }, []);
  const [onlinePullFx, setOnlinePullFx] = useState<TugPullFx | null>(null);

  const clockInitRef = useRef(false);
  const recordedMatchesRef = useRef<Set<string>>(new Set());
  const timeoutSentRef = useRef<Set<string>>(new Set());
  const autoAdvanceRef = useRef<Set<string>>(new Set());
  const lastFlashedIdxRef = useRef(-1);
  const lastRopeEventKeyRef = useRef("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lobbyChannelRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const roomChannelRef = useRef<any>(null);

  const myName =
    extendedProfile?.name || profile?.name || user?.email?.split("@")[0] || "بطل العقل الخارق";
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
    if (!Number.isFinite(srv)) return;
    const next = srv - Date.now();
    if (!clockInitRef.current) {
      clockInitRef.current = true;
      setClockOffsetMs(next);
    } else {
      setClockOffsetMs((prev) => (Math.abs(next - prev) > 1500 ? next : prev));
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
      const isTug = (m: DuelMatchPublicState) => m.settings?.gameType === "tug_of_war";
      setOpenMatches((data.openMatches || []).filter(isTug));
      setMyActiveMatches((data.myActiveMatches || []).filter(isTug));
      syncClockOffset(data.serverNow);
    } catch {}
  }, [user?.id, getToken, syncClockOffset]);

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

  // Initial load + URL ?code= + reconnect
  useEffect(() => {
    if (!user?.id) return;
    void fetchLobby();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("code");
      if (urlCode && urlCode.trim().length >= 4) {
        setPlayMode("online");
        setJoinCodeInput(urlCode.trim().toUpperCase());
      } else {
        const savedId = sessionStorage.getItem(ACTIVE_TUG_KEY);
        if (savedId) void fetchMatch(savedId);
      }
    }
  }, [user?.id, fetchLobby, fetchMatch]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeMatch && ["waiting", "ready", "in_progress", "tiebreaker"].includes(activeMatch.status)) {
      sessionStorage.setItem(ACTIVE_TUG_KEY, activeMatch.id);
    } else if (activeMatch && ["completed", "cancelled"].includes(activeMatch.status)) {
      sessionStorage.removeItem(ACTIVE_TUG_KEY);
    }
  }, [activeMatch]);

  // Realtime Lobby Presence & Invites
  useEffect(() => {
    if (!user?.id) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase.channel("supermind-tug-lobby", {
      config: { presence: { key: user.id } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState() as Record<string, OnlineTugPlayer[]>;
        const list: OnlineTugPlayer[] = [];
        for (const entries of Object.values(state)) {
          if (entries?.[0] && entries[0].userId !== user.id) list.push(entries[0]);
        }
        setOnlinePlayers(list);
      })
      .on("broadcast", { event: "tug_invite" }, ({ payload }) => {
        const inv = payload as IncomingTugInvite & { targetUserId?: string };
        if (inv && inv.targetUserId === user.id && inv.fromUserId !== user.id) {
          setIncomingInvite(inv);
          playFx("click");
        }
      })
      .on("broadcast", { event: "tug_invite_declined" }, ({ payload }) => {
        const dec = payload as { targetUserId?: string; fromName?: string };
        if (dec && dec.targetUserId === user.id) {
          setPendingInviteTarget(null);
          setErrorBanner(`اعتذر ${dec.fromName || "اللاعب"} عن قبول دعوة شد الحبل حالياً.`);
        }
      })
      .subscribe(async (st) => {
        if (st === "SUBSCRIBED") {
          await channel.track({ userId: user.id, name: myName, level: myLevel });
        }
      });

    lobbyChannelRef.current = channel;
    return () => {
      lobbyChannelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [user?.id, myName, myLevel, playFx]);

  // Per-Match Realtime Sync
  useEffect(() => {
    if (!activeMatch?.id || !user?.id) return;
    const matchId = activeMatch.id;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const ch = supabase
      .channel(`supermind-duel-room:${matchId}`)
      .on("broadcast", { event: "state_changed" }, () => void fetchMatch(matchId))
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "duel_matches", filter: `id=eq.${matchId}` },
        () => void fetchMatch(matchId)
      )
      .subscribe();

    roomChannelRef.current = ch;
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
  }, [activeMatch?.id, activeMatch?.status, user?.id, fetchMatch]);

  // 40ms Ticker for Online Match
  useEffect(() => {
    if (!activeMatch || (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker")) {
      return;
    }
    const id = setInterval(() => setNowTick(Date.now()), 40);
    return () => clearInterval(id);
  }, [activeMatch]);

  const currentProblemKey = activeMatch
    ? `${activeMatch.id}:${activeMatch.currentRound}:${activeMatch.currentProblem}`
    : "";

  useEffect(() => {
    setAnswerInput("");
    setSubmittingAnswer(false);
    lastFlashedIdxRef.current = -1;
  }, [currentProblemKey]);

  // Trigger visual pull FX whenever online rope event updates
  const onlineRopeSnap = useMemo(() => {
    if (!activeMatch) {
      return { ropePosition: 0, team1Streak: 0, team2Streak: 0, lastEvent: null };
    }
    return computeTugRopeSnapshot({
      answers: activeMatch.answers,
      team1Id: activeMatch.host.id,
      team2Id: activeMatch.guest?.id || null,
      pullStrength: activeMatch.settings.pullStrength ?? 20,
      tieRule: activeMatch.settings.tieRule ?? "speed_advantage",
    });
  }, [activeMatch]);

  useEffect(() => {
    const ev = onlineRopeSnap.lastEvent;
    if (!ev || (ev.winnerSide !== 1 && ev.winnerSide !== 2)) return;
    const k = `${activeMatch?.id}:${ev.roundNumber}:${ev.problemIndex}`;
    if (lastRopeEventKeyRef.current === k) return;
    lastRopeEventKeyRef.current = k;
    setOnlinePullFx({
      id: Date.now(),
      side: ev.winnerSide,
      isPowerPull: ev.isPowerPull,
      delta: ev.delta,
    });
    playGameCorrectAudio(ev.isPowerPull, audioPrefs, onlineSoundEnabled);
    const t = setTimeout(() => setOnlinePullFx(null), 1100);
    return () => clearTimeout(t);
  }, [onlineRopeSnap.lastEvent, activeMatch?.id, onlineSoundEnabled, audioPrefs]);

  // Record completed online match
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== "completed" || !user?.id) return;
    if (recordedMatchesRef.current.has(activeMatch.id)) return;
    recordedMatchesRef.current.add(activeMatch.id);
    if (onlineSoundEnabled) playFx("fanfare");

    const myAns = activeMatch.answers.filter((a) => a.userId === user.id);
    const total = myAns.length;
    const correct = myAns.filter((a) => a.isCorrect).length;
    const durationSeconds = Math.max(
      1,
      Math.round(myAns.reduce((s, a) => s + a.responseTimeMs, 0) / 1000)
    );
    void recordRealTrainingSession({
      userId: user.id,
      userName: myName,
      type: "flash-anzan",
      title: `مسابقة شد الحبل أونلاين — SUPER MIND TUG OF WAR (${DUEL_DIFFICULTY_LABELS[activeMatch.settings.difficulty]})`,
      level: myLevel,
      totalQuestions: total,
      correctAnswers: correct,
      wrongAnswers: total - correct,
      durationSeconds,
      studentEmail: user.email || undefined,
    });
  }, [activeMatch, user?.id, user?.email, myName, myLevel, onlineSoundEnabled, playFx]);

  // Online Actions
  const handleCreateOnlineRoom = async (inviteTarget?: OnlineTugPlayer) => {
    setErrorBanner(null);
    setBusyAction(inviteTarget ? `invite:${inviteTarget.userId}` : "create");
    try {
      const token = await getToken();
      if (!token) throw new Error("يرجى تسجيل الدخول أولاً");
      const resp = await fetch("/api/duel", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          settings: {
            ...settings,
            gameType: "tug_of_war",
            team1Name: team1Name.trim() || "فريق النسور الذهبية",
            team2Name: team2Name.trim() || "فريق البرق الأزرق",
          },
          hostName: myName,
          hostLevel: myLevel,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.match) throw new Error(data.error || "تعذر إنشاء الغرفة");
      syncClockOffset(data.match.serverNow);
      setActiveMatch(data.match);

      if (inviteTarget && lobbyChannelRef.current) {
        setPendingInviteTarget(inviteTarget.name);
        await lobbyChannelRef.current.send({
          type: "broadcast",
          event: "tug_invite",
          payload: {
            targetUserId: inviteTarget.userId,
            roomCode: data.match.roomCode,
            matchId: data.match.id,
            fromUserId: user?.id,
            fromName: myName,
            fromLevel: myLevel,
          },
        });
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoinOnlineRoom = async (opts: { matchId?: string; roomCode?: string }) => {
    setErrorBanner(null);
    setBusyAction("join");
    try {
      const token = await getToken();
      if (!token) throw new Error("يرجى تسجيل الدخول أولاً");
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          action: "join",
          matchId: opts.matchId,
          roomCode: opts.roomCode?.trim().toUpperCase(),
          playerName: myName,
          playerLevel: myLevel,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.match) throw new Error(data.error || "تعذر الانضمام");
      syncClockOffset(data.match.serverNow);
      setActiveMatch(data.match);
      setIncomingInvite(null);
      setJoinCodeInput("");
      broadcastRoomSync();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "تعذر الانضمام");
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleReady = async (nextReady: boolean) => {
    if (!activeMatch) return;
    setBusyAction("ready");
    try {
      const token = await getToken();
      if (!token) return;
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "ready", matchId: activeMatch.id, ready: nextReady }),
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

  const handleSubmitOnlineAnswer = useCallback(
    async (val: number | null, elapsedMs: number) => {
      if (!activeMatch || !user?.id || submittingAnswer) return;
      setSubmittingAnswer(true);
      setErrorBanner(null);
      try {
        const token = await getToken();
        if (!token) return;
        const resp = await fetch("/api/duel/action", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            action: "answer",
            matchId: activeMatch.id,
            roundNumber: activeMatch.currentRound,
            problemIndex: activeMatch.currentProblem,
            answer: val,
            responseTimeMs: Math.round(elapsedMs),
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          if (data.match) setActiveMatch(data.match);
          else setErrorBanner(data.error || "تعذر إرسال الإجابة");
          return;
        }
        if (data.match) {
          syncClockOffset(data.match.serverNow);
          setActiveMatch(data.match);
          broadcastRoomSync();
        }
      } finally {
        setSubmittingAnswer(false);
      }
    },
    [activeMatch, user?.id, submittingAnswer, getToken, syncClockOffset, broadcastRoomSync]
  );

  const handleForceTimeoutAdvance = useCallback(async () => {
    if (!activeMatch) return;
    const token = await getToken();
    if (!token) return;
    try {
      const resp = await fetch("/api/duel/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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

  const handleLeaveOnline = async () => {
    if (!activeMatch) return;
    const token = await getToken();
    if (token) {
      await fetch("/api/duel/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "leave", matchId: activeMatch.id }),
      }).catch(() => {});
      broadcastRoomSync();
    }
    if (typeof window !== "undefined") sessionStorage.removeItem(ACTIVE_TUG_KEY);
    setActiveMatch(null);
    void fetchLobby();
  };

  // Online Timeline Derivation
  const currentProblem = useMemo(() => {
    if (!activeMatch) return null;
    return (
      activeMatch.problems.find(
        (p) => p.roundNumber === activeMatch.currentRound && p.problemIndex === activeMatch.currentProblem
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

  const timeline = useMemo(() => {
    if (
      !activeMatch ||
      !currentProblem ||
      !activeMatch.roundStartedAt ||
      (activeMatch.status !== "in_progress" && activeMatch.status !== "tiebreaker")
    ) {
      return null;
    }
    const serverNow = nowTick + clockOffsetMs;
    const elapsedMs = serverNow - new Date(activeMatch.roundStartedAt).getTime();
    const prepMs = activeMatch.settings.prepSeconds * 1000;
    const intervalMs = currentProblem.speedSeconds * 1000;
    const seqMs = currentProblem.terms.length * intervalMs;
    const answerTimeoutMs = activeMatch.settings.answerTimeoutSeconds * 1000;

    if (elapsedMs < 0) {
      return { phase: "syncing" as const, answerElapsedMs: 0, answerRemainingMs: answerTimeoutMs, answerTimeoutMs };
    }
    if (elapsedMs < prepMs) {
      return {
        phase: "prep" as const,
        countdown: Math.max(1, Math.ceil((prepMs - elapsedMs) / 1000)),
        answerElapsedMs: 0,
        answerRemainingMs: answerTimeoutMs,
        answerTimeoutMs,
      };
    }
    if (elapsedMs < prepMs + seqMs) {
      const seqElapsed = elapsedMs - prepMs;
      const termIndex = Math.min(currentProblem.terms.length - 1, Math.floor(seqElapsed / intervalMs));
      const ratio = (seqElapsed % intervalMs) / intervalMs;
      return {
        phase: "flashing" as const,
        termIndex,
        totalTerms: currentProblem.terms.length,
        term: currentProblem.terms[termIndex],
        isVisible: ratio < activeMatch.settings.flashVisibleRatio,
        answerElapsedMs: 0,
        answerRemainingMs: answerTimeoutMs,
        answerTimeoutMs,
      };
    }
    const answerElapsedMs = elapsedMs - (prepMs + seqMs);
    return {
      phase: "answering" as const,
      answerElapsedMs,
      answerRemainingMs: Math.max(0, answerTimeoutMs - answerElapsedMs),
      answerTimeoutMs,
    };
  }, [activeMatch, currentProblem, nowTick, clockOffsetMs]);

  useEffect(() => {
    if (!timeline) return;
    if (timeline.phase === "flashing" && timeline.isVisible) {
      lastCountdownRef.current = -1;
      if (lastFlashedIdxRef.current !== timeline.termIndex) {
        lastFlashedIdxRef.current = timeline.termIndex;
        playGameFlashTermAudio(
          timeline.term,
          (currentProblem?.speedSeconds ?? activeMatch?.settings.baseSpeedSeconds ?? 1) * 1000,
          audioPrefs,
          onlineSoundEnabled
        );
      }
    } else if (timeline.phase === "prep") {
      if (lastCountdownRef.current !== timeline.countdown) {
        lastCountdownRef.current = timeline.countdown;
        playGameCountdownAudio(timeline.countdown, audioPrefs, onlineSoundEnabled);
      }
    }
  }, [timeline, currentProblem, activeMatch?.settings.baseSpeedSeconds, audioPrefs, onlineSoundEnabled]);

  useEffect(() => {
    if (!activeMatch || !timeline || timeline.phase !== "answering" || myCurrentAnswer || submittingAnswer) {
      return;
    }
    if (timeline.answerRemainingMs <= 0 && !timeoutSentRef.current.has(currentProblemKey)) {
      timeoutSentRef.current.add(currentProblemKey);
      void handleSubmitOnlineAnswer(null, activeMatch.settings.answerTimeoutSeconds * 1000);
    }
  }, [activeMatch, timeline, myCurrentAnswer, submittingAnswer, currentProblemKey, handleSubmitOnlineAnswer]);

  useEffect(() => {
    if (!activeMatch || !currentProblem || !activeMatch.roundStartedAt || !myCurrentAnswer) return;
    const oppId = activeMatch.host.id === user?.id ? activeMatch.guest?.id : activeMatch.host.id;
    const oppAns = oppId
      ? activeMatch.answers.find(
          (a) =>
            a.userId === oppId &&
            a.roundNumber === activeMatch.currentRound &&
            a.problemIndex === activeMatch.currentProblem
        )
      : null;
    if (oppAns) return;
    const startMs = new Date(activeMatch.roundStartedAt).getTime();
    const flashMs = getProblemFlashDurationMs(currentProblem, activeMatch.settings.prepSeconds);
    const deadlineMs = startMs + flashMs + activeMatch.settings.answerTimeoutSeconds * 1000 + 1500;
    if (nowTick + clockOffsetMs >= deadlineMs) {
      const bucket = Math.floor((nowTick + clockOffsetMs - deadlineMs) / 2500);
      const rk = `${currentProblemKey}:${bucket}`;
      if (!autoAdvanceRef.current.has(rk)) {
        autoAdvanceRef.current.add(rk);
        void handleForceTimeoutAdvance();
      }
    }
  }, [activeMatch, currentProblem, myCurrentAnswer, user?.id, nowTick, clockOffsetMs, currentProblemKey, handleForceTimeoutAdvance]);

  // ── VIEW 0: VS AI OR SAME-SCREEN LOCAL ARENA ────────────────────────────
  if (localActiveMode) {
    return (
      <TugOfWarLocalOrAiArena
        mode={localActiveMode}
        settings={{ ...settings, gameType: "tug_of_war" }}
        userId={user?.id || "tug-local-p1"}
        userName={myName}
        userLevel={myLevel}
        team1Name={team1Name.trim() || "فريق النسور الذهبية"}
        team2Name={team2Name.trim() || "فريق البرق الأزرق"}
        aiDifficulty={aiDifficulty}
        onExit={() => setLocalActiveMode(null)}
      />
    );
  }

  // ── VIEW 1: COMPLETED ONLINE RESULTS ────────────────────────────────────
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

  // ── VIEW 2: ONLINE READY ROOM ───────────────────────────────────────────
  if (activeMatch && (activeMatch.status === "waiting" || activeMatch.status === "ready")) {
    const isHost = activeMatch.host.id === user?.id;
    const myReady = isHost ? activeMatch.host.ready : Boolean(activeMatch.guest?.ready);
    const inviteUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/mental-arithmetic/tug-of-war?code=${activeMatch.roomCode}`
        : `https://supermindiq.com/mental-arithmetic/tug-of-war?code=${activeMatch.roomCode}`;
    const waUrl = getWhatsAppLink(
      `🪢 أتحداك في مسابقة شد الحبل (SUPER MIND TUG OF WAR)!\nرمز الغرفة: ${activeMatch.roomCode}\nاضغط للانضمام:\n${inviteUrl}`
    );

    return (
      <div dir="rtl" className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            غرفة الاستعداد — مسابقة شد الحبل 🪢
          </h1>
          <button
            type="button"
            onClick={handleLeaveOnline}
            className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-black flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" />
            <span>مغادرة</span>
          </button>
        </div>

        <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-800 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-right">
            <div className="text-xs font-bold text-emerald-100">رمز الدعوة الخاص بالغرفة</div>
            <div dir="ltr" className="text-3xl sm:text-4xl font-black font-mono tracking-[0.22em] text-amber-300">
              {activeMatch.roomCode}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(activeMatch.roomCode);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 2000);
              }}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black flex items-center gap-1.5"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? "تم النسخ!" : "نسخ الرمز"}</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>دعوة واتساب</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="clay-card p-6 text-center space-y-2 border-2 border-amber-400/60">
            <div className="text-xs font-black text-amber-600">
              {activeMatch.settings.team1Name || "فريق اليمين"}
            </div>
            <div className="font-black text-lg">{activeMatch.host.name}</div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700">
              {activeMatch.host.ready ? "جاهز ✓" : "بانتظار الاستعداد"}
            </span>
          </div>
          <div className="clay-card p-6 text-center space-y-2 border-2 border-cyan-400/60">
            <div className="text-xs font-black text-cyan-600">
              {activeMatch.settings.team2Name || "فريق اليسار"}
            </div>
            {activeMatch.guest ? (
              <>
                <div className="font-black text-lg">{activeMatch.guest.name}</div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700">
                  {activeMatch.guest.ready ? "جاهز ✓" : "بانتظار الاستعداد"}
                </span>
              </>
            ) : (
              <div className="py-3 text-xs font-bold text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>بانتظار انضمام الفريق المنافس...</span>
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            disabled={!activeMatch.guest || busyAction === "ready"}
            onClick={() => handleToggleReady(!myReady)}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-base shadow-xl disabled:opacity-50 inline-flex items-center gap-2"
          >
            <Zap className="w-5 h-5" />
            <span>{myReady ? "أنت جاهز ✓ (بانتظار الخصم...)" : "أنا جاهز لشد الحبل! 🪢"}</span>
          </button>
        </div>
      </div>
    );
  }

  // ── VIEW 3: ONLINE LIVE TUG-OF-WAR ARENA ────────────────────────────────
  if (
    activeMatch &&
    (activeMatch.status === "in_progress" || activeMatch.status === "tiebreaker") &&
    currentProblem
  ) {
    const baseAnim: CharacterAnimState =
      timeline?.phase === "flashing" ? "thinking" : timeline?.phase === "prep" ? "ready" : "idle";

    const centerContent =
      !timeline || timeline.phase === "syncing" ? (
        <div className="text-center space-y-2">
          <Loader2 className="w-7 h-7 mx-auto animate-spin text-emerald-600" />
          <div className="text-xs font-black text-slate-600">جاري مزامنة المسألة التالية...</div>
        </div>
      ) : timeline.phase === "prep" ? (
        <ThemedPrepCountdown
          secondsLeft={timeline.countdown}
          title="استعدوا لشد الحبل أونلاين!"
          subtitle="نفس الأرقام تظهر للفريقين في نفس اللحظة"
          audioPrefs={audioPrefs}
          onUpdateAudioPrefs={updateAudioPrefs}
          soundEnabled={onlineSoundEnabled}
        />
      ) : timeline.phase === "flashing" ? (
        <ThemedFlashNumberCard
          term={timeline.term}
          termIndex={timeline.termIndex}
          totalTerms={timeline.totalTerms}
          visible={timeline.isVisible}
          audioPrefs={audioPrefs}
          onUpdateAudioPrefs={updateAudioPrefs}
          soundEnabled={onlineSoundEnabled}
        />
      ) : (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-emerald-600 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>الوقت المتبقي</span>
            </span>
            <span className="font-mono text-sm">
              {(timeline.answerRemainingMs / 1000).toFixed(1)}s
            </span>
          </div>
          {myCurrentAnswer ? (
            <div className="text-center py-2 space-y-1">
              <div className="flex items-center justify-center gap-1.5 font-black text-sm">
                {myCurrentAnswer.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500" />
                )}
                <span>
                  {myCurrentAnswer.isCorrect
                    ? `سحب قوي! +${myCurrentAnswer.totalPoints}`
                    : "إجابة خاطئة"}
                </span>
              </div>
              {timeline.answerRemainingMs <= 0 && (
                <button
                  type="button"
                  onClick={() => void handleForceTimeoutAdvance()}
                  className="px-3.5 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs"
                >
                  متابعة الآن (انتهى وقت الخصم) ⏭️
                </button>
              )}
            </div>
          ) : activeMatch.settings.answerMode === "choices" && currentProblem.choices?.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {currentProblem.choices.map((val, cIdx) => (
                <button
                  key={`otug-c-${cIdx}`}
                  type="button"
                  disabled={submittingAnswer}
                  onClick={() => void handleSubmitOnlineAnswer(val, timeline.answerElapsedMs)}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 active:scale-95 flex items-center justify-center gap-2"
                >
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black flex items-center justify-center">
                    {ARABIC_OPTION_LETTERS[cIdx] || cIdx + 1}
                  </span>
                  <span dir="ltr" className="text-xl font-black font-mono">
                    {val}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = answerInput.trim();
                if (!trimmed || trimmed === "-") return;
                const num = Number(trimmed);
                if (Number.isFinite(num)) void handleSubmitOnlineAnswer(num, timeline.answerElapsedMs);
              }}
              className="space-y-1.5"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="أدخل الناتج"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(normalizeNum(e.target.value))}
                  className="flex-1 py-2 px-3 rounded-xl border-2 border-emerald-400 bg-slate-50 dark:bg-slate-800 text-center text-2xl font-black font-mono focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingAnswer || !answerInput.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>اسحب!</span>
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1" dir="ltr">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      setAnswerInput((prev) =>
                        k === "-"
                          ? prev.startsWith("-")
                            ? prev.slice(1)
                            : `-${prev}`
                          : prev.length < 12
                          ? `${prev}${k}`
                          : prev
                      )
                    }
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-sm font-mono"
                  >
                    {k}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAnswerInput((prev) => prev.slice(0, -1))}
                  aria-label="حذف"
                  className="py-1.5 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center"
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
        <TugOfWarStage
          modeBadge="🌐 شد الحبل أونلاين"
          roundBadge={`الجولة ${activeMatch.currentRound}/${activeMatch.settings.roundsCount} • س${activeMatch.currentProblem}`}
          speedLabel={`${currentProblem.speedSeconds}s / رقم`}
          isTiebreaker={activeMatch.isTiebreaker}
          ropePosition={onlineRopeSnap.ropePosition}
          team1={{
            name: activeMatch.settings.team1Name || activeMatch.host.name,
            score: activeMatch.host.score,
            streak: onlineRopeSnap.team1Streak,
            teamSize: activeMatch.settings.teamSize ?? 3,
            accentColor: "#F59E0B",
            animState: baseAnim,
          }}
          team2={{
            name: activeMatch.settings.team2Name || activeMatch.guest?.name || "فريق اليسار",
            score: activeMatch.guest?.score || 0,
            streak: onlineRopeSnap.team2Streak,
            teamSize: activeMatch.settings.teamSize ?? 3,
            accentColor: "#06B6D4",
            animState: baseAnim,
          }}
          pullFx={onlinePullFx}
          soundEnabled={onlineSoundEnabled}
          onToggleSound={() => setOnlineSoundEnabled((s) => !s)}
          onExit={handleLeaveOnline}
          centerContent={centerContent}
        />
      </div>
    );
  }

  // ── VIEW 4: MAIN TUG-OF-WAR LOBBY ───────────────────────────────────────
  return (
    <div dir="rtl" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Hero Banner */}
      <div className="rounded-[2rem] p-6 sm:p-8 bg-gradient-to-br from-[#0C2921] via-emerald-900 to-teal-950 text-white shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              🪢 SUPER MIND TUG OF WAR
            </span>
            <h1 className="text-2xl sm:text-4xl font-black">
              مسابقة شد الحبل الذهنية — تحدّي الفرق والأبطال 💪
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl leading-relaxed">
              كل إجابة صحيحة في Flash Anzan تسحب الحبل باتجاه فريقك! حقّق 3 إجابات متتالية لتنفيذ <strong>POWER PULL</strong> جماعي خارق واسحب الحبل إلى منطقة الفوز.
            </p>
          </div>
          <Link
            href="/mental-arithmetic"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black flex items-center gap-1.5 shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الحساب الذهني</span>
          </Link>
        </div>
      </div>

      {/* Incoming Online Invite Banner */}
      {incomingInvite && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="font-black text-sm">
            🪢 دعوة شد حبل من {incomingInvite.fromName} ({incomingInvite.fromLevel}) — الرمز:{" "}
            <span className="font-mono">{incomingInvite.roomCode}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleJoinOnlineRoom({ matchId: incomingInvite.matchId })}
              className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-black"
            >
              قبول الدعوة ⚡
            </button>
            <button
              type="button"
              onClick={() => {
                lobbyChannelRef.current?.send({
                  type: "broadcast",
                  event: "tug_invite_declined",
                  payload: { targetUserId: incomingInvite.fromUserId, fromName: myName },
                });
                setIncomingInvite(null);
              }}
              className="px-3 py-2 rounded-xl bg-white/30 text-slate-950 text-xs font-black"
            >
              رفض
            </button>
          </div>
        </div>
      )}

      {myActiveMatches.length > 0 && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400 flex items-center justify-between gap-3 text-xs font-black">
          <span>لديك مسابقة شد حبل جارية برمز {myActiveMatches[0].roomCode}</span>
          <button
            type="button"
            onClick={() => void fetchMatch(myActiveMatches[0].id)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white"
          >
            العودة للمسابقة ⚡
          </button>
        </div>
      )}

      {pendingInviteTarget && !activeMatch && (
        <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-300 flex items-center justify-between text-xs font-black text-indigo-800 dark:text-indigo-200">
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            بانتظار قبول الدعوة من {pendingInviteTarget}...
          </span>
          <button type="button" onClick={() => setPendingInviteTarget(null)} className="text-rose-600">
            إلغاء
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
          {errorBanner}
        </div>
      )}

      {/* 3 Play Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            id: "vs_ai" as const,
            title: "لاعب ضد الجهاز",
            en: "VS AI",
            desc: "اختر فريقك وواجه فريق الذكاء الاصطناعي حسب الصعوبة",
            icon: <Bot className="w-6 h-6" />,
            gradient: "from-emerald-600 to-teal-700",
          },
          {
            id: "same_screen" as const,
            title: "لاعبان على نفس الشاشة",
            en: "LOCAL 2P",
            desc: "مثالي للشاشات الذكية والصفوف — فريقان على نفس الجهاز",
            icon: <Monitor className="w-6 h-6" />,
            gradient: "from-amber-500 to-orange-600",
          },
          {
            id: "online" as const,
            title: "منافسة عبر الإنترنت",
            en: "ONLINE",
            desc: "غرفة برمز دعوة خاص أو تحدّي لاعب متصل مباشرةً",
            icon: <Globe className="w-6 h-6" />,
            gradient: "from-indigo-600 to-purple-700",
          },
        ].map((card) => {
          const active = playMode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                playFx("toggle");
                setPlayMode(card.id);
              }}
              className={`p-5 rounded-3xl border-2 text-right transition-all flex flex-col gap-2 ${
                active
                  ? "border-emerald-600 bg-white dark:bg-slate-900 shadow-xl ring-4 ring-emerald-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:border-emerald-400"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-md`}>
                  {card.icon}
                </div>
                <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800">
                  {card.en}
                </span>
              </div>
              <h2 className="font-black text-base text-slate-900 dark:text-white">{card.title}</h2>
              <p className="text-xs font-bold text-slate-500">{card.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Settings Column (Reuses DuelSettingsPanel directly!) */}
        <div className="lg:col-span-7 clay-card p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <div>
              <h2 className="font-black text-lg text-slate-900 dark:text-white">
                إعدادات الفرق وشد الحبل + Flash Anzan
              </h2>
              <p className="text-xs font-bold text-slate-500">
                نفس لوحة إعدادات Flash Anzan المعتمدة في مبارزة العباقرة
              </p>
            </div>
          </div>

          {/* Tug-of-War Specific Team & Pull Controls */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block mb-1">
                  اسم فريق اليمين
                </label>
                <input
                  type="text"
                  value={team1Name}
                  onChange={(e) => setTeam1Name(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block mb-1">
                  اسم فريق اليسار
                </label>
                <input
                  type="text"
                  value={team2Name}
                  onChange={(e) => setTeam2Name(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block mb-1">
                  عدد أعضاء كل فريق (1 — 5 شخصيات)
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={`ts-${n}`}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, teamSize: n }))}
                      className={`py-1.5 rounded-lg text-xs font-mono font-black border ${
                        (settings.teamSize ?? 3) === n
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block mb-1">
                  قوة السحب لكل إجابة صحيحة
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { v: 12, l: "خفيف" },
                    { v: 20, l: "متوسط" },
                    { v: 26, l: "قوي" },
                    { v: 34, l: "خارق" },
                  ].map((opt) => (
                    <button
                      key={`ps-${opt.v}`}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, pullStrength: opt.v }))}
                      className={`py-1.5 rounded-lg text-[11px] font-black border ${
                        (settings.pullStrength ?? 20) === opt.v
                          ? "bg-amber-500 text-slate-950 border-amber-500"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block">
                عند إجابة الفريقين بشكل صحيح معاً:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "speed_advantage", label: "نقاط للطرفين + الأسرع يسحب جزئياً ⚡" },
                    { id: "both_points_no_move", label: "نقاط للطرفين بدون تحريك الحبل ⚖️" },
                  ] as { id: TugTieRule; label: string }[]
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, tieRule: r.id }))}
                    className={`py-2 px-2 rounded-xl text-[11px] font-black border ${
                      (settings.tieRule ?? "speed_advantage") === r.id
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {playMode === "vs_ai" && (
              <div className="space-y-1.5 pt-1">
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-200 block">
                  مستوى ذكاء الفريق المنافس (AI):
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["easy", "medium", "hard", "pro"] as DuelAiDifficulty[]).map((lvl) => (
                    <button
                      key={`ai-${lvl}`}
                      type="button"
                      onClick={() => setAiDifficulty(lvl)}
                      className={`py-2 rounded-xl text-xs font-black border ${
                        aiDifficulty === lvl
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {DUEL_AI_PROFILES[lvl].labelAr}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* EXACT REUSED Flash Anzan Settings Panel from SUPER MIND DUEL */}
          <DuelSettingsPanel settings={settings} onChange={(next) => setSettings({ ...next, gameType: "tug_of_war" })} />

          {/* Launch Button */}
          {playMode === "vs_ai" ? (
            <button
              type="button"
              onClick={() => {
                playFx("fanfare");
                setLocalActiveMode("vs_ai");
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-base shadow-xl flex items-center justify-center gap-2"
            >
              <Bot className="w-5 h-5" />
              <span>ابدأ شد الحبل ضد الذكاء الاصطناعي الآن 🪢</span>
            </button>
          ) : playMode === "same_screen" ? (
            <button
              type="button"
              onClick={() => {
                playFx("fanfare");
                setLocalActiveMode("same_screen");
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-base shadow-xl flex items-center justify-center gap-2"
            >
              <Monitor className="w-5 h-5" />
              <span>ابدأ شد الحبل على نفس الشاشة الآن 🪢</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={busyAction === "create"}
              onClick={() => handleCreateOnlineRoom()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-base shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busyAction === "create" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe className="w-5 h-5" />}
              <span>إنشاء غرفة شد حبل أونلاين وتوليد الرمز 🪢</span>
            </button>
          )}
        </div>

        {/* Right Online Lobby Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="clay-card p-5 space-y-3">
            <h3 className="font-black text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-500" />
              <span>الانضمام لغرفة شد حبل برمز خاص</span>
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                maxLength={8}
                placeholder="رمز الغرفة"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-black uppercase text-center"
              />
              <button
                type="button"
                disabled={!joinCodeInput.trim() || busyAction === "join"}
                onClick={() => handleJoinOnlineRoom({ roomCode: joinCodeInput })}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs disabled:opacity-50"
              >
                انضمام
              </button>
            </div>
          </div>

          <div className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>اللاعبون المتصلون الآن</span>
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black">
                {onlinePlayers.length} متصل
              </span>
            </div>
            {onlinePlayers.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500 space-y-1">
                <WifiOff className="w-5 h-5 mx-auto text-slate-400" />
                <div>لا يوجد لاعبون آخرون في ساحة شد الحبل حالياً.</div>
              </div>
            ) : (
              <div className="space-y-2">
                {onlinePlayers.map((op) => (
                  <div
                    key={op.userId}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-xs truncate">{op.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{op.level}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCreateOnlineRoom(op)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-black shrink-0"
                    >
                      تحدّي 🪢
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>غرف شد حبل مفتوحة</span>
              </h3>
              <button
                type="button"
                onClick={() => void fetchLobby()}
                className="text-xs font-bold text-indigo-600 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>تحديث</span>
              </button>
            </div>
            {openMatches.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
                لا توجد غرف مفتوحة حالياً — أنشئ أول غرفة!
              </div>
            ) : (
              <div className="space-y-2">
                {openMatches.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-xs truncate">{m.host.name}</div>
                      <div className="text-[10px] text-slate-500">
                        {m.settings.teamSize ?? 3} أعضاء • {m.settings.baseSpeedSeconds}s •{" "}
                        {m.settings.roundsCount} جولات
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinOnlineRoom({ matchId: m.id })}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-black shrink-0"
                    >
                      انضمام
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
