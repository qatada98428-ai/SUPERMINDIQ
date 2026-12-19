"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Info, X, Sparkles, Compass, Target, ArrowLeft } from "lucide-react";
import {
  GLASS_SPRING,
  GLASS_TONES,
  type GlassInfoItem,
  type GlassSemanticTone,
} from "./glass-tokens";

/* ─────────────────────────────────────────────────────────────────────────────
 * 1. GlassNavPill — Compact Apple-iOS style colorful pill with Glass Selection
 * ───────────────────────────────────────────────────────────────────────────── */
interface GlassNavPillProps {
  tone: GlassSemanticTone;
  selected?: boolean;
  disabled?: boolean;
  icon: React.ReactNode;
  label: string;
  compactLabelOnTablet?: boolean;
  badgeDot?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
  title?: string;
}

export function GlassNavPill({
  tone,
  selected = false,
  disabled = false,
  icon,
  label,
  compactLabelOnTablet = false,
  badgeDot = false,
  href,
  onClick,
  className = "",
  title,
}: GlassNavPillProps) {
  const reduced = useReducedMotion();
  const spec = GLASS_TONES[tone];

  const baseClasses = `relative inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-2xl border transition-all select-none font-bold text-xs ${
    disabled
      ? "opacity-45 cursor-not-allowed bg-slate-100/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400"
      : selected
      ? `${spec.selectedSurface} ${spec.selectedBorder} ${spec.textAccent}`
      : `bg-white/80 dark:bg-[#1E1A42]/80 backdrop-blur-sm ${spec.defaultBorder} text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#262152]`
  } ${className}`;

  const inlineStyle: React.CSSProperties =
    !disabled && selected
      ? {
          boxShadow: `0 6px 20px -4px ${spec.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.75)`,
        }
      : {
          boxShadow: "0 2px 8px -2px rgba(46, 39, 89, 0.08), inset 0 1px 0 rgba(255,255,255,0.65)",
        };

  const inner = (
    <>
      <span
        className={`w-6 h-6 rounded-xl flex items-center justify-center shrink-0 transition-transform ${
          selected
            ? `bg-gradient-to-br ${spec.iconGradient} text-white shadow-sm`
            : `${spec.badgeBg}`
        }`}
      >
        {icon}
      </span>
      <span className={compactLabelOnTablet ? "hidden xl:inline whitespace-nowrap" : "whitespace-nowrap"}>
        {label}
      </span>
      {selected && (
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${spec.checkBg}`}
        />
      )}
      {!selected && badgeDot && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -left-0.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900"
        />
      )}
    </>
  );

  const motionProps =
    reduced || disabled
      ? {}
      : {
          whileHover: { y: -1.5, scale: selected ? 1.02 : 1.015 },
          whileTap: { scale: 0.96 },
          animate: { scale: selected ? 1.02 : 1 },
          transition: GLASS_SPRING,
        };

  if (href && !disabled) {
    return (
      <motion.div {...motionProps} className="inline-flex">
        <Link
          href={href}
          onClick={onClick}
          title={title || label}
          aria-current={selected ? "page" : undefined}
          className={baseClasses}
          style={inlineStyle}
        >
          {inner}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      title={title || label}
      aria-pressed={selected}
      className={baseClasses}
      style={inlineStyle}
      {...motionProps}
    >
      {inner}
    </motion.button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 2. GlassTileButton — Compact Apple-Arcade Colorful Tile + (i) Info + Glass Selection
 * ───────────────────────────────────────────────────────────────────────────── */
interface GlassTileButtonProps {
  tone: GlassSemanticTone;
  title: string;
  subtitle?: string;
  badge?: string;
  icon: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  href?: string;
  onClick?: () => void;
  onInfoClick?: () => void;
  className?: string;
}

export function GlassTileButton({
  tone,
  title,
  subtitle,
  badge,
  icon,
  selected = false,
  disabled = false,
  href,
  onClick,
  onInfoClick,
  className = "",
}: GlassTileButtonProps) {
  const reduced = useReducedMotion();
  const spec = GLASS_TONES[tone];

  const cardClasses = `group relative flex flex-col items-center justify-between text-center rounded-[1.5rem] border p-3.5 sm:p-4 min-h-[126px] sm:min-h-[138px] transition-colors select-none ${
    disabled
      ? "opacity-50 cursor-not-allowed bg-slate-100/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
      : selected
      ? `${spec.selectedSurface} ${spec.selectedBorder}`
      : `${spec.tileSurface} ${spec.defaultBorder} hover:border-opacity-100`
  } ${className}`;

  const cardStyle: React.CSSProperties =
    !disabled && selected
      ? {
          boxShadow: `0 12px 30px -6px ${spec.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.85)`,
        }
      : {
          boxShadow: `0 6px 18px -6px ${spec.softGlowRgba}, inset 0 1px 0 rgba(255,255,255,0.75)`,
        };

  const motionProps =
    reduced || disabled
      ? {}
      : {
          whileHover: { y: -3, scale: selected ? 1.025 : 1.018 },
          whileTap: { scale: 0.96 },
          animate: { scale: selected ? 1.02 : 1 },
          transition: GLASS_SPRING,
        };

  const content = (
    <>
      {/* Top Row: Optional Status Badge + (i) Info Button + Selected Check */}
      <div className="w-full flex items-center justify-between gap-1 min-h-[22px]">
        <div className="flex items-center gap-1">
          {selected && (
            <span
              aria-label="محدد"
              className={`w-5 h-5 rounded-full flex items-center justify-center shadow-sm ${spec.checkBg}`}
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
          )}
          {badge && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black leading-none ${spec.badgeBg}`}>
              {badge}
            </span>
          )}
        </div>

        {onInfoClick && (
          <button
            type="button"
            aria-label={`معلومات عن ${title}`}
            title={`معلومات عن ${title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onInfoClick();
            }}
            className="w-7 h-7 rounded-full bg-white/85 dark:bg-slate-800/85 hover:bg-white dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-500 hover:text-indigo-600 dark:text-slate-300 flex items-center justify-center shadow-xs transition-colors z-20"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Center Vibrant Icon */}
      <div className="my-1.5 flex items-center justify-center">
        {icon}
      </div>

      {/* Bottom Short Title & Optional Compact Tagline */}
      <div className="w-full space-y-0.5">
        <div className="font-black text-xs sm:text-sm text-slate-900 dark:text-white leading-snug line-clamp-1">
          {title}
        </div>
        {subtitle && (
          <div className={`text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-1 ${spec.textAccent}`}>
            {subtitle}
          </div>
        )}
      </div>
    </>
  );

  if (href && !disabled) {
    return (
      <motion.div {...motionProps} className="h-full">
        <Link href={href} onClick={onClick} className={`${cardClasses} h-full`} style={cardStyle}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-pressed={selected}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`${cardClasses} cursor-pointer h-full`}
      style={cardStyle}
      {...motionProps}
    >
      {content}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 2.5 CompactClayPillButton — Organized Square Colorful Glass Tile
 *     Larger 3D ClayIcon + Clear Bold Title Underneath + Optional Badge & (i) Info
 * ───────────────────────────────────────────────────────────────────────────── */
interface CompactClayPillButtonProps {
  tone: GlassSemanticTone;
  title: string;
  badge?: string;
  icon: React.ReactNode;
  selected?: boolean;
  locked?: boolean;
  href?: string;
  onClick?: () => void;
  onInfoClick?: () => void;
  className?: string;
}

export function CompactClayPillButton({
  tone,
  title,
  badge,
  icon,
  selected = false,
  locked = false,
  href,
  onClick,
  onInfoClick,
  className = "",
}: CompactClayPillButtonProps) {
  const reduced = useReducedMotion();
  const spec = GLASS_TONES[tone];

  const tileClasses = `group relative flex flex-col items-center justify-between text-center gap-2.5 p-3.5 sm:p-4 rounded-[24px] min-h-[126px] sm:min-h-[138px] w-full transition-all duration-200 select-none ${
    locked
      ? "opacity-70 border bg-slate-100/90 dark:bg-slate-900/75 border-slate-200 dark:border-slate-700"
      : selected
      ? `${spec.selectedSurface} ${spec.selectedBorder}`
      : `border ${spec.tileSurface} ${spec.defaultBorder} ${spec.hoverSurface}`
  } ${className}`;

  const tileStyle: React.CSSProperties =
    !locked && selected
      ? {
          boxShadow: `0 16px 32px -6px ${spec.glowRgba}, inset 0 2px 4px rgba(255,255,255,0.88)`,
        }
      : {
          boxShadow: `0 6px 18px -6px ${spec.softGlowRgba}, inset 0 2px 3px rgba(255,255,255,0.88)`,
        };

  const motionProps = reduced
    ? {}
    : {
        whileHover: { y: -3, scale: 1.02 },
        whileTap: { scale: 0.96 },
        transition: GLASS_SPRING,
      };

  const inner = (
    <>
      {/* Top Corner Controls: Badge (Right) + (i) Info Button (Left) */}
      {(badge || onInfoClick || selected) && (
        <div className="w-full flex items-center justify-between gap-1 min-h-[20px]">
          <div className="flex items-center gap-1">
            {selected && (
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-full flex items-center justify-center shadow-xs ${spec.checkBg}`}
              >
                <Check className="w-2.5 h-2.5 stroke-[3.5]" />
              </span>
            )}
            {badge && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black leading-none whitespace-nowrap ${
                  locked
                    ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    : spec.badgeBg
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          {onInfoClick && (
            <button
              type="button"
              aria-label={`معلومات عن ${title}`}
              title={`معلومات عن ${title}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onInfoClick();
              }}
              className="w-6 h-6 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-indigo-50 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-600 text-slate-500 hover:text-indigo-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0 z-20 shadow-xs"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Large Centered 3D Clay Icon (harmoniously proportioned to the square card) */}
      <div className="flex items-center justify-center my-1.5 scale-[1.18] sm:scale-[1.24] transition-transform duration-200 group-hover:scale-[1.28] sm:group-hover:scale-[1.34]">
        {icon}
      </div>

      {/* Clear Bold Title Underneath */}
      <span className="text-xs sm:text-sm font-black text-[#1E1B3A] dark:text-white leading-snug line-clamp-2">
        {title}
      </span>
    </>
  );

  if (href) {
    return (
      <motion.div {...motionProps} className="h-full">
        <Link href={href} onClick={onClick} className={`${tileClasses} h-full`} style={tileStyle}>
          {inner}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`${tileClasses} cursor-pointer h-full`}
      style={tileStyle}
      {...motionProps}
    >
      {inner}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 3. GlassInfoModal — Clean Apple-Style Info Popover for (i) Buttons
 * ───────────────────────────────────────────────────────────────────────────── */
export function GlassInfoModal({
  item,
  onClose,
}: {
  item: GlassInfoItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const spec = item ? GLASS_TONES[item.tone] : GLASS_TONES.games;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={GLASS_SPRING}
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
            className="w-full max-w-md rounded-[2rem] bg-white/95 dark:bg-[#191638]/95 backdrop-blur-xl border border-white/70 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className={`px-5 py-4 bg-gradient-to-r ${spec.iconGradient} text-white flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <div>
                  <div className="text-[10px] font-bold opacity-90">{spec.labelAr}</div>
                  <h3 className="text-base sm:text-lg font-black leading-tight">{item.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3.5 text-sm">
              <p className="text-slate-700 dark:text-slate-200 font-semibold leading-relaxed">
                {item.description}
              </p>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
                <div className={`text-xs font-black flex items-center gap-1.5 ${spec.textAccent}`}>
                  <Compass className="w-3.5 h-3.5" />
                  <span>طريقة الاستخدام</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.howToUse}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
                <div className={`text-xs font-black flex items-center gap-1.5 ${spec.textAccent}`}>
                  <Target className="w-3.5 h-3.5" />
                  <span>الهدف التعليمي</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.learningGoal}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {item.href && (
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={`flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r ${spec.iconGradient} text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 transition-opacity`}
                  >
                    <span>{item.ctaLabel || "افتح القسم الآن"}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
