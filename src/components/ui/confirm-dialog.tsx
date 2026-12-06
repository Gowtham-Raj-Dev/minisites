"use client";

import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" = red delete button; "default" = brand button. */
  tone?: "danger" | "default";
}

/**
 * Promise-based confirm popup that matches the dashboard design.
 * `const { confirm, dialog } = useConfirm()`; render `{dialog}`; `if (await confirm({...})) …`
 */
export function useConfirm() {
  const [state, setState] = useState<{ opts: ConfirmOptions; resolve: (ok: boolean) => void } | null>(null);

  const confirm = useCallback(
    (opts: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setState({ opts, resolve });
      }),
    [],
  );

  const close = (ok: boolean) => {
    state?.resolve(ok);
    setState(null);
  };

  const opts = state?.opts;
  const danger = (opts?.tone ?? "danger") === "danger";

  const dialog =
    typeof document === "undefined"
      ? null
      : createPortal(
          <AnimatePresence>
            {opts && (
              <div
                className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-4"
                onKeyDown={(e) => {
                  if (e.key === "Escape") close(false);
                }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => close(false)}
                />
                <motion.div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="confirm-title"
                  className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-2xl"
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 24, scale: 0.97 }}
                  transition={{ type: "spring", duration: 0.3 }}
                >
                  <span
                    className={cn(
                      "mx-auto flex h-12 w-12 items-center justify-center rounded-full",
                      danger ? "bg-red-500/12 text-red-500" : "bg-primary/12 text-primary",
                    )}
                  >
                    {danger ? <Trash2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                  </span>
                  <h2 id="confirm-title" className="mt-4 text-lg font-semibold tracking-tight">
                    {opts.title}
                  </h2>
                  {opts.message && <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{opts.message}</div>}
                  <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => close(false)}
                      className="h-11 w-full cursor-pointer rounded-xl border sm:flex-1 border-border bg-transparent text-sm font-semibold transition-colors hover:bg-muted"
                    >
                      {opts.cancelLabel ?? "Cancel"}
                    </button>
                    <button
                      type="button"
                      autoFocus
                      onClick={() => close(true)}
                      className={cn(
                        "h-11 w-full cursor-pointer rounded-xl text-sm font-semibold text-white transition-all sm:flex-1",
                        danger ? "bg-red-600 hover:bg-red-700" : "brand-gradient hover:brightness-110",
                      )}
                    >
                      {opts.confirmLabel ?? (danger ? "Delete" : "Continue")}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        );

  return { confirm, dialog };
}
