"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Check, Copy, Loader2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import {
  aiAddress,
  createAiSite,
  markApplied,
  MCP_URL,
  mirrorAiSite,
  removeAiSite,
  revertAiSite,
  sameFiles,
  textFiles,
  watchAiSite,
  type AiSite,
} from "@/lib/ai-connect";
import { loadFolderSite } from "@/lib/folder-store";
import type { FolderSite } from "@/lib/types";

/** The browser has to be allowed to write into the connected folder, by a click. */
export class NeedsPermission extends Error {}

export function AiConnect({
  uid,
  username,
  site,
  busy,
  apply,
  allow,
  direct,
  setDirect,
}: {
  uid: string;
  username: string;
  site?: FolderSite;
  /** Website Builder is in the middle of something: wait. */
  busy: boolean;
  /** Turns the AI's files into the website. */
  apply: (ai: AiSite) => Promise<void>;
  /** Asks to write into the connected folder. */
  allow: () => Promise<boolean>;
  /** What the AI writes shows on the website without this page. */
  direct: boolean;
  setDirect: (on: boolean) => void;
}) {
  const [ai, setAi] = useState<AiSite | null | undefined>(undefined);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [needsOk, setNeedsOk] = useState(false);
  const [copied, setCopied] = useState(false);
  const [retry, setRetry] = useState(0);
  const running = useRef(false);
  const mirrored = useRef("");
  const applyRef = useRef(apply);
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    applyRef.current = apply;
  });

  useEffect(() => {
    if (!uid || !MCP_URL) return;
    return watchAiSite(uid, setAi, () => setError("Connect AI is not switched on for this account yet. Please try again later."));
  }, [uid]);

  // Changes from the AI go to the website; changes made any other way go to the AI.
  useEffect(() => {
    if (!ai || busy || running.current) return;
    const pending = ai.rev > ai.applied;
    const version = `${ai.key}:${site?.v ?? ""}`;
    if (!pending && (!site || mirrored.current === version)) return;
    running.current = true;
    setWorking(true);
    void (async () => {
      try {
        if (pending) {
          await applyRef.current(ai);
          await markApplied(ai);
          mirrored.current = version; // wait for the new version before showing files to the AI again
        } else if (site) {
          const files = await loadFolderSite(site);
          if (!files) return;
          const now = textFiles(files);
          mirrored.current = version;
          if (!sameFiles(now, ai.files)) await mirrorAiSite(ai, now);
        }
        setError("");
        setNeedsOk(false);
      } catch (err) {
        if (err instanceof NeedsPermission) setNeedsOk(true);
        else setError(err instanceof Error && err.message ? err.message : "Could not add the AI's changes.");
      } finally {
        running.current = false;
        setWorking(false);
      }
    })();
    // retry: the owner asked to try again
  }, [ai, site, busy, retry]);

  if (!MCP_URL || !uid) return null;

  const create = async () => {
    setWorking(true);
    setError("");
    try {
      const files = site ? await loadFolderSite(site) : null;
      await createAiSite(uid, username, files ? textFiles(files) : {});
      setDirect(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not make the address.");
    } finally {
      setWorking(false);
    }
  };

  const reset = async (again: boolean) => {
    if (!ai) return;
    const ok = await confirm({
      title: again ? "Make a new address?" : "Turn off Connect AI?",
      message: "The old address stops working at once. Your website stays as it is.",
      confirmLabel: again ? "New address" : "Turn off",
    });
    if (!ok) return;
    await removeAiSite(ai);
    if (again) await create();
    else setDirect(false);
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-4">
      {dialog}
      <h2 className="flex items-center gap-2 text-base font-bold">
        <Bot className="h-5 w-5 text-primary" /> Connect AI (MCP)
        {working && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="Working" />}
      </h2>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Give this address to an AI app as a custom connector (MCP). Ask it for a website: it writes HTML and CSS pages and they
        go online on their own, even when this page is closed. They are copied into your connected folder the next time you
        open this page. They replace the website you have live now.
      </p>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-300">
          {error}{" "}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => setRetry((n) => n + 1)}>
            Try again
          </button>
        </p>
      )}
      {needsOk && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs">
          <span className="min-w-[180px] flex-1">The AI sent changes. Allow this page to save them into your folder.</span>
          <Button type="button" size="sm" className="h-8" onClick={() => void allow().then((ok) => ok && setRetry((n) => n + 1))}>
            Allow saving
          </Button>
        </div>
      )}
      {ai && !direct && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5 text-xs">
          <span className="min-w-[180px] flex-1">Publishing without this page is off. Turn it on to show what the AI writes at once.</span>
          <Button type="button" size="sm" className="h-8" onClick={() => setDirect(true)}>
            Publish AI changes directly
          </Button>
        </div>
      )}
      {ai ? (
        <>
          <p className="break-all rounded-lg border border-border bg-muted px-3 py-2 font-mono text-[11px]">{aiAddress(ai.key)}</p>
          <p className="text-xs text-muted-foreground">Keep it secret: anyone who has it can change your website.</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(aiAddress(ai.key));
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy address"}
            </Button>
            {Object.keys(ai.prev).length > 0 && (
              <Button type="button" size="sm" variant="outline" disabled={working || busy} onClick={() => void revertAiSite(ai).catch(() => setError("Could not undo the last change."))}>
                <Undo2 className="h-4 w-4" /> Undo last change
              </Button>
            )}
            <Button type="button" size="sm" variant="outline" onClick={() => void reset(true)}>
              New address
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void reset(false)}>
              Turn off
            </Button>
          </div>
        </>
      ) : (
        ai === null && (
          <Button type="button" size="sm" disabled={working} onClick={() => void create()}>
            Make my AI address
          </Button>
        )
      )}
    </div>
  );
}
