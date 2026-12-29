"use client";

import { collection, doc, getDoc, getDocs, increment, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { DEMO_USERNAMES } from "@/lib/demo-shared";
import { categoryOf, getTheme } from "@/lib/themes";
import { filesOf, hasCode, liveMode } from "@/lib/custom-code";
import { emptyData } from "@/lib/storage";
import type { AppData } from "@/lib/types";

export interface PublicWebsiteEntry {
  id: string;
  username: string;
  displayName: string;
  tagline: string;
  bio: string;
  avatar: string;
  location: string;
  website: string;
  themeId: string;
  themeName: string;
  categoryLabel: string;
  accentColor: string;
  coverBackground: string;
  sectionsCount: number;
  linksCount: number;
  hasCustomCode: boolean;
  /** The whole site is the owner's own HTML/CSS/JS, not a template. */
  isOwnCode: boolean;
  /** The pages were written by an AI through Connect AI (MCP). */
  isMcp: boolean;
  views: number;
  clicks: number;
  likes: number;
  updatedAt: string;
  isPinned?: boolean;
  /** Full site for the live card preview. Too big for the session cache, so it is missing until the list is fetched. */
  data?: AppData;
}

const CACHE_KEY = "minisites:directory:v3";
const LIKED_PREFIX = "minisites:liked:";
const PINNED_USERNAMES = new Set(["gowtham", "gowthamraj"]);

function toPublicEntry(
  id: string,
  raw: Partial<AppData>,
  views = 0,
  clicks = 0,
  likes = 0
): PublicWebsiteEntry | null {
  const p = raw.profile;
  const username = String(p?.username || "").trim().toLowerCase();
  if (!username || DEMO_USERNAMES.has(username)) return null;

  const displayName = String(p?.displayName || "").trim() || `@${username}`;
  const links = Array.isArray(raw.links) ? raw.links : [];
  const linksCount = links.filter((l) => l && l.type !== "header" && String(l.url || "").trim()).length;
  const sections = Array.isArray(raw.sections) ? raw.sections : [];
  const activeSections = sections.filter((s) => s && s.enabled !== false);
  const sectionsCount = activeSections.length;
  const hasCustomCode = activeSections.some((s) => s.type === "code");

  const base = emptyData();
  const data: AppData = {
    ...base,
    ...raw,
    // Visitors only see the live code, never the mode the owner is still working on.
    profile: { ...base.profile, ...p, customEditing: undefined },
    settings: { ...base.settings, ...raw.settings },
    links,
    sections,
    socials: raw.socials ?? base.socials,
  };
  const isOwnCode =
    (p?.buildMode === "custom" && hasCode(filesOf(data.profile, liveMode(data.profile)))) || (p?.buildMode === "folder" && Boolean(p.folderSite));

  const theme = getTheme(raw.themeId || "corporate");
  const categoryLabel = isOwnCode ? "Custom" : categoryOf(theme).label;
  const accentColor = String(p?.accentColor || "").trim() || theme.colors.accent;
  const coverBackground = p?.customTheme?.enabled
    ? `linear-gradient(125deg, ${p.customTheme.coverColor} 0%, ${p.customTheme.coverGradientTo} 100%)`
    : theme.colors.hero || theme.colors.bg;

  return {
    id,
    username,
    displayName,
    tagline: String(p?.bio || "").trim().slice(0, 90),
    bio: String(p?.bio || "").trim(),
    avatar: String(p?.avatar || "").trim(),
    location: String(p?.location || "").trim(),
    website: String(p?.website || "").trim(),
    themeId: theme.id,
    themeName: theme.name,
    categoryLabel,
    accentColor,
    coverBackground,
    sectionsCount,
    linksCount,
    hasCustomCode,
    isOwnCode,
    isMcp: p?.buildMode === "folder" && Boolean(p.folderSite?.aiAt),
    data,
    views: Math.max(0, Number(views) || 0),
    clicks: Math.max(0, Number(clicks) || 0),
    likes: Math.max(0, Number(likes) || 0),
    updatedAt: String(raw.updatedAt || ""),
    isPinned: PINNED_USERNAMES.has(username),
  };
}

/**
 * Fetch all public MiniSites user websites paired with real Firestore
 * view, click & like counts from analytics/{username}. Never fabricates counts.
 */
export async function fetchPublicWebsites(): Promise<PublicWebsiteEntry[]> {
  const db = getFirebaseDb();
  if (!db) {
    if (typeof window === "undefined") return [];
    const local: PublicWebsiteEntry[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k || !k.startsWith("minisites:public:")) continue;
      try {
        const parsed = JSON.parse(window.localStorage.getItem(k) || "{}") as Partial<AppData>;
        const entry = toPublicEntry(k, parsed, 0, 0, 0);
        if (entry) local.push(entry);
      } catch {
        /* ignore malformed entry */
      }
    }
    return local;
  }

  const [usersSnap, analyticsSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "analytics")).catch(() => null),
  ]);

  const statsMap = new Map<string, { views: number; clicks: number; likes: number }>();
  if (analyticsSnap) {
    analyticsSnap.forEach((docSnap) => {
      const d = docSnap.data() || {};
      statsMap.set(docSnap.id.toLowerCase(), {
        views: Number(d.views || 0),
        clicks: Number(d.clicks || 0),
        likes: Number(d.likes || 0),
      });
    });
  }

  const byUsername = new Map<string, PublicWebsiteEntry>();
  usersSnap.forEach((docSnap) => {
    const raw = docSnap.data() as Partial<AppData>;
    const uname = String(raw?.profile?.username || "").trim().toLowerCase();
    if (!uname) return;
    const st = statsMap.get(uname) ?? { views: 0, clicks: 0, likes: 0 };
    const entry = toPublicEntry(docSnap.id, raw, st.views, st.clicks, st.likes);
    if (!entry) return;

    const existing = byUsername.get(uname);
    if (!existing || entry.updatedAt > existing.updatedAt) {
      byUsername.set(uname, entry);
    }
  });

  const list = Array.from(byUsername.values()).sort(
    (a, b) =>
      Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)) ||
      b.views - a.views ||
      b.likes - a.likes ||
      b.sectionsCount - a.sectionsCount ||
      b.updatedAt.localeCompare(a.updatedAt)
  );

  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), list: list.map((s) => ({ ...s, data: undefined })) }));
    }
  } catch {
    /* ignore */
  }

  return list;
}

export function readCachedWebsites(): PublicWebsiteEntry[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(window.sessionStorage.getItem(CACHE_KEY) || "null");
    if (raw && Array.isArray(raw.list) && Date.now() - Number(raw.at || 0) < 60_000) {
      return raw.list as PublicWebsiteEntry[];
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function fetchWebsiteAnalytics(
  username: string
): Promise<{ views: number; clicks: number; likes: number } | null> {
  const db = getFirebaseDb();
  const clean = username.trim().toLowerCase();
  if (!db || !clean) return null;
  try {
    const snap = await getDoc(doc(db, "analytics", clean));
    if (!snap.exists()) return { views: 0, clicks: 0, likes: 0 };
    const d = snap.data() || {};
    return {
      views: Math.max(0, Number(d.views || 0)),
      clicks: Math.max(0, Number(d.clicks || 0)),
      likes: Math.max(0, Number(d.likes || 0)),
    };
  } catch {
    return null;
  }
}

export function hasLikedWebsite(username: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${LIKED_PREFIX}${username.trim().toLowerCase()}`) === "1";
  } catch {
    return false;
  }
}

export async function likePublicWebsite(username: string): Promise<boolean> {
  const clean = username.trim().toLowerCase();
  if (!clean || hasLikedWebsite(clean)) return false;
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(`${LIKED_PREFIX}${clean}`, "1");
    }
  } catch {
    /* ignore */
  }
  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "analytics", clean), { likes: increment(1) }, { merge: true });
    } catch {
      /* keep local mark */
    }
  }
  return true;
}
