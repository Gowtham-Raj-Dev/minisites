"use client";

import { doc, increment, setDoc } from "firebase/firestore";
import { SiteView } from "@/components/site/site-view";
import { getFirebaseDb } from "@/lib/firebase";
import type { AppData } from "@/lib/types";

interface ProfileViewProps {
  data: AppData;
  /** Dashboard preview: no click tracking, media shown as placeholders. */
  preview?: boolean;
  /** Kept for older callers; the layout follows the frame width by itself. */
  previewDevice?: "mobile" | "desktop";
  scrollRootId?: string;
}

/** Renders the public mini website. Shared by /[username], /demo and the studio previews. */
export function ProfileView({ data, preview = false }: ProfileViewProps) {
  const track = (id: string) => {
    if (preview || !data.profile.username) return;
    try {
      const db = getFirebaseDb();
      if (!db) return;
      setDoc(
        doc(db, "analytics", data.profile.username),
        { clicks: increment(1), linkClicks: { [id]: increment(1) } },
        { merge: true },
      ).catch(console.error);
    } catch {
      // analytics is best effort
    }
  };

  return <SiteView data={data} preview={preview} onTrack={track} />;
}
