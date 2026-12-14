"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  /** Uncontrolled start value (for plain forms, together with `name`). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  /** Colours for the open list, used by the mini-site templates. */
  menuStyle?: CSSProperties;
  activeStyle?: CSSProperties;
  "aria-label"?: string;
}

interface Place {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
}

const GAP = 6;

/** Dropdown in our own design: mouse, touch and keyboard, drawn above everything else. */
export function Select({
  options,
  value,
  defaultValue,
  onChange,
  name,
  placeholder = "Choose…",
  className,
  style,
  menuStyle,
  activeStyle,
  "aria-label": ariaLabel,
}: SelectProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<Place | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const chosen = options.find((o) => o.value === current);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === current)));
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    setInner(o.value);
    onChange?.(o.value);
    setOpen(false);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const r = trigger.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom - GAP - 8;
      const above = r.top - GAP - 8;
      const up = below < 220 && above > below;
      const width = Math.min(Math.max(r.width, 200), window.innerWidth - 16);
      setPlace({
        left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
        width,
        maxHeight: Math.min(340, Math.max(120, up ? above : below)),
        ...(up ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }),
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!trigger.current?.contains(t) && !menu.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open && place) menu.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, place, active]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key === "Escape") e.stopPropagation();
    const run: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(last, i + 1)),
      ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => setOpen(false),
    };
    if (run[e.key]) {
      e.preventDefault();
      run[e.key]();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const now = e.timeStamp;
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={ariaLabel ? `${ariaLabel}: ${chosen?.label ?? placeholder}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex cursor-pointer items-center justify-between gap-2 text-left outline-none",
          !style &&
            "h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground transition-colors hover:border-primary/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          !style && open && "border-ring ring-2 ring-ring/30",
          className,
        )}
        style={style}
      >
        <span className={cn("min-w-0 truncate", !chosen && "opacity-60")}>{chosen?.label ?? placeholder}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 opacity-60 transition-transform", open && "rotate-180")} />
      </button>
      {open &&
        place &&
        createPortal(
          <div
            ref={menu}
            id={`${id}-list`}
            role="listbox"
            aria-label={ariaLabel}
            className={cn(
              "thin-scroll fixed z-[80] overflow-y-auto overscroll-contain p-1.5 shadow-2xl",
              !menuStyle && "rounded-xl border border-border bg-card text-foreground",
            )}
            style={{ ...menuStyle, ...place }}
          >
            {options.map((o, i) => {
              const on = o.value === current;
              return (
                <div
                  key={i}
                  id={`${id}-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={on}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2 text-sm", !menuStyle && i === active && "bg-muted")}
                  style={menuStyle && i === active ? activeStyle : undefined}
                >
                  <span className="min-w-0 flex-1">
                    <span className={cn("block", on ? "font-semibold" : "font-medium")}>{o.label}</span>
                    {o.hint && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{o.hint}</span>}
                  </span>
                  {on && <Check className={cn("mt-0.5 h-4 w-4 shrink-0", !menuStyle && "text-primary")} />}
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
