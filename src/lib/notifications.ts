// Notifications page: everything worth knowing today, worked out on the
// device from her own data. Pure — no React, no storage — so it is easy to test.
import type { BrandIconName } from '@/components/icons/BrandIcon';
import { timerStatus, type WearSession } from '@/lib/padCare';

export type NotificationKind = 'today' | 'soon' | 'tip' | 'new';

export interface AppNotification {
  /** Stable for the day it is about, so "seen" survives reloads. */
  id: string;
  kind: NotificationKind;
  icon: BrandIconName;
  tone: 'rose' | 'lilac' | 'mint' | 'amber' | 'sky' | 'danger' | 'neutral';
  title: string;
  body: string;
  action?: { label: string; href: string };
}

export interface NotificationInput {
  today: string; // YYYY-MM-DD
  now: number; // epoch ms
  hasCycleData: boolean;
  daysUntilNextPeriod?: number | null;
  lutealPhaseWindow?: string | null;
  precautions?: { id: string; title: string; advice: string }[];
  checkedInToday: boolean;
  healthCheckDone: boolean;
  referral?: { level: 'none' | 'routine' | 'soon' | 'urgent'; title: string } | null;
  pad?: { session: WearSession | null; intervalHours: number };
  isGuest: boolean;
  setupDone: number;
  setupTotal: number;
}

/** What's new in Unnmegh (shown until seen). */
export const WHATS_NEW: AppNotification[] = [
  { id: 'new-why-dates', kind: 'new', icon: 'calendar', tone: 'rose', title: 'Why this date?', body: 'Every prediction now explains itself: “We expect your period on the 14th because…”.', action: { label: 'Open calendar', href: '/log-cycle' } },
  { id: 'new-food', kind: 'new', icon: 'food', tone: 'amber', title: 'Indian food for your cycle', body: 'Dal, ragi, jaggery and greens — a simple plate for every phase.', action: { label: 'Open food guide', href: '/food' } },
  { id: 'new-myths', kind: 'new', icon: 'myths', tone: 'lilac', title: 'Myths, gently answered', body: 'Beliefs many of us grew up with, answered with respect — never mocked.', action: { label: 'Read the myths', href: '/myths' } },
  { id: 'new-affordable', kind: 'new', icon: 'clinic', tone: 'mint', title: 'Affordable care nearby', body: 'Find Jan Aushadhi Kendras (₹1 pads), government clinics and free helplines.', action: { label: 'Find care', href: '/affordable-care' } },
  { id: 'new-hindi', kind: 'new', icon: 'language', tone: 'lilac', title: 'Unnmegh now speaks Hindi', body: 'Switch the whole app to हिन्दी in Settings → Language.', action: { label: 'Change language', href: '/settings?section=language' } },
  { id: 'new-avatar', kind: 'new', icon: 'profile', tone: 'rose', title: 'Pick your avatar', body: 'Choose one of our illustrated girls as your profile picture.', action: { label: 'Open Profile', href: '/profile' } },
  { id: 'new-pad-guide', kind: 'new', icon: 'padCare', tone: 'rose', title: 'Which pad is best for you?', body: 'Pad Care now recommends good-quality cotton and organic pads, shows how to read the packet, and reminds you to change every 4–6 hours.', action: { label: 'Open Pad Care', href: '/pad-care' } },
];

export function buildNotifications(i: NotificationInput): AppNotification[] {
  const out: AppNotification[] = [];

  // ── Today ──
  if (i.pad?.session) {
    const st = timerStatus(i.pad.session, i.pad.intervalHours, i.now);
    if (st.id === 'due' || st.id === 'over') {
      out.push({ id: `pad-${i.pad.session.since}-${st.id}`, kind: 'today', icon: 'padCare', tone: st.id === 'over' ? 'danger' : 'rose', title: st.label, body: st.hint, action: { label: 'Open Pad Care', href: '/pad-care' } });
    }
  }
  if (i.referral && (i.referral.level === 'urgent' || i.referral.level === 'soon')) {
    out.push({
      id: `referral-${i.referral.level}-${i.today}`,
      kind: 'today',
      icon: 'care',
      tone: i.referral.level === 'urgent' ? 'danger' : 'amber',
      title: i.referral.level === 'urgent' ? 'Please get medical help today' : 'A doctor visit is suggested',
      body: i.referral.title,
      action: { label: 'See why', href: '/sync-result' },
    });
  }
  if (!i.checkedInToday) {
    out.push({ id: `checkin-${i.today}`, kind: 'today', icon: 'checkIn', tone: 'rose', title: 'Your 10-second check-in', body: 'How are you today? Mood, pain and flow in a few taps.', action: { label: 'Check in', href: '/check-in' } });
  }

  // ── Coming up ──
  if (i.hasCycleData && typeof i.daysUntilNextPeriod === 'number') {
    const d = i.daysUntilNextPeriod;
    if (d < 0) {
      out.push({ id: `late-${i.today}`, kind: 'soon', icon: 'calendar', tone: 'amber', title: `Your period is ${Math.abs(d)} ${Math.abs(d) === 1 ? 'day' : 'days'} late`, body: 'Late periods are common with stress, travel or illness. If it has started, log it so predictions stay right.', action: { label: 'Log my period', href: '/log-cycle' } });
    } else if (d === 0) {
      out.push({ id: `due-${i.today}`, kind: 'soon', icon: 'calendar', tone: 'rose', title: 'Your period may start today', body: 'Keep a pad in your bag. Log the first day when it starts.', action: { label: 'Log my period', href: '/log-cycle' } });
    } else if (d <= 5) {
      out.push({ id: `soon-${i.today}`, kind: 'soon', icon: 'calendar', tone: 'rose', title: `Period in about ${d} ${d === 1 ? 'day' : 'days'}`, body: 'Pack pads and a pain reliever if you use one. Go easy on yourself.', action: { label: 'Open calendar', href: '/log-cycle' } });
    }
    if (i.lutealPhaseWindow && d > 0 && d <= 10) {
      out.push({ id: `pms-${i.today}`, kind: 'soon', icon: 'mood', tone: 'lilac', title: 'PMS days may be coming', body: `Expected around ${i.lutealPhaseWindow}. Sleep, water and gentle walks help.` });
    }
  } else {
    out.push({ id: 'add-period', kind: 'soon', icon: 'calendar', tone: 'rose', title: 'Add your last period', body: 'Even a rough date lets Unnmegh warn you before your next one.', action: { label: 'Add dates', href: '/log-cycle' } });
  }

  // ── Tips for you ──
  for (const p of (i.precautions ?? []).slice(0, 2)) {
    out.push({ id: `tip-${p.id}-${i.today}`, kind: 'tip', icon: 'sparkle', tone: 'mint', title: p.title, body: p.advice });
  }
  if (!i.healthCheckDone) {
    out.push({ id: 'health-check', kind: 'tip', icon: 'healthCheck', tone: 'mint', title: 'Take the 1-minute health check', body: 'A few yes / no questions that tell you when a doctor visit is worth it.', action: { label: 'Start', href: '/health-check' } });
  }
  if (i.setupDone < i.setupTotal) {
    out.push({ id: `setup-${i.setupDone}`, kind: 'tip', icon: 'sparkle', tone: 'lilac', title: 'Finish Details for Sync', body: `${i.setupDone} of ${i.setupTotal} steps done. Each one makes predictions fit you better.`, action: { label: 'Continue', href: '/' } });
  }
  if (i.isGuest) {
    out.push({ id: 'guest-backup', kind: 'tip', icon: 'cloudOff', tone: 'neutral', title: 'Only on this device', body: 'Without an account nothing is backed up. Create one only if you want a backup.', action: { label: 'Create account', href: '/signup' } });
  }

  return [...out, ...WHATS_NEW];
}

export function unreadCount(items: AppNotification[], seen: string[]): number {
  const s = new Set(seen);
  return items.filter((n) => !s.has(n.id)).length;
}
