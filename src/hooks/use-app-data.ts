"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { getFirebaseDb } from "@/lib/firebase";
import { emptyData, getOrCreateData, saveData as saveLocalData } from "@/lib/storage";
import type { AppData } from "@/lib/types";

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function useAppData() {
  const { user, configured } = useAuth();
  const [data, setData] = useState<AppData | null>(null);
  const [ready, setReady] = useState(false);
  const dataRef = useRef<AppData | null>(null);
  const writeTimerRef = useRef<number | null>(null);
  const isWritingRef = useRef(false);
  const pendingRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    if (!user) {
      setData(null);
      setReady(true);
      return;
    }

    const db = getFirebaseDb();
    if (!db || !configured) {
      const loaded = getOrCreateData(
        user.uid,
        user.displayName ?? "",
        user.photoURL ?? ""
      );
      setData(loaded);
      setReady(true);
      return;
    }

    const docRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (isWritingRef.current && snap.metadata.hasPendingWrites === false) return;

        if (snap.exists()) {
          const fetchedData = snap.data() as Partial<AppData>;
          const base = emptyData();
          setData({
            ...base,
            ...fetchedData,
            profile: { ...base.profile, ...fetchedData.profile },
            settings: { ...base.settings, ...fetchedData.settings },
            links: fetchedData.links ?? base.links,
            sections: fetchedData.sections ?? base.sections,
            socials: fetchedData.socials ?? base.socials,
          });
        } else {
          const initial = stripUndefined(
            emptyData(user.displayName ?? "", user.photoURL ?? "")
          );
          setDoc(docRef, initial).catch(console.error);
          setData(initial);
        }
        setReady(true);
      },
      (err) => {
        console.error("Firestore sync error:", err);
        setReady(true);
      }
    );

    return () => {
      unsubscribe();
      // Leaving the page right after saving must not lose the save.
      if (writeTimerRef.current) window.clearTimeout(writeTimerRef.current);
      pendingRef.current?.();
    };
  }, [user, configured]);

  const update = useCallback(
    (updater: (prev: AppData) => AppData) => {
      const current = dataRef.current;
      if (!user || !current) return;
      const next = stripUndefined<AppData>({
        ...updater(current),
        updatedAt: new Date().toISOString(),
      });

      dataRef.current = next;
      setData(next);

      if (next.profile.username) {
        try {
          window.localStorage.setItem(
            `minisites:public:${next.profile.username.toLowerCase()}`,
            JSON.stringify(next)
          );
        } catch {
          // ignore
        }
      }

      const db = getFirebaseDb();
      if (db && configured) {
        isWritingRef.current = true;
        if (writeTimerRef.current) window.clearTimeout(writeTimerRef.current);
        const write = () => {
          pendingRef.current = null;
          const latest = dataRef.current;
          if (!latest) {
            isWritingRef.current = false;
            return;
          }
          setDoc(doc(db, "users", user.uid), latest)
            .catch((err) => {
              console.error("Failed to save mini-site to Firestore:", err);
            })
            .finally(() => {
              isWritingRef.current = false;
            });
        };
        pendingRef.current = write;
        writeTimerRef.current = window.setTimeout(write, 140);
      } else {
        saveLocalData(user.uid, next);
      }
    },
    [user, configured]
  );

  return { data, ready, update };
}
