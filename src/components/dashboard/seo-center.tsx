"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  CircleAlert,
  Copy,
  ExternalLink,
  Globe,
  ImageUp,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { copyText } from "@/components/dashboard/photo-library";
import { useAppData } from "@/hooks/use-app-data";
import { useImageSrc } from "@/lib/site-images";
import { gaMeasurementId, siteDescription, siteFavicon, siteName, siteTitle, verificationCode } from "@/lib/site-seo";
import { cn } from "@/lib/utils";
import type { AppData, UserSettings } from "@/lib/types";

const SITE = "https://minisites.codelove.in";
const GSC_URL = "https://search.google.com/search-console";
const BING_URL = "https://www.bing.com/webmasters";
const GA_URL = "https://analytics.google.com/analytics/web/";
const ICON_SIZE = 64;
/** Kept small: the icon is stored with the site. */
const MAX_ICON_CHARS = 40000;
const COLORS = ["#4f46e5", "#7c3aed", "#db2777", "#e11d48", "#ea580c", "#16a34a", "#0d9488", "#0284c7", "#0f172a"];

/* ---------------------------------------------------------------- icon helpers */

function readDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Could not read the file"));
    r.onload = () => resolve(r.result as string);
    r.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not open this picture"));
    img.src = src;
  });
}

/** Any picture, cropped to a square in the middle and made 64×64. */
function squareIcon(img: HTMLImageElement, round: boolean): string {
  const c = document.createElement("canvas");
  c.width = c.height = ICON_SIZE;
  const ctx = c.getContext("2d")!;
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  if (round) {
    ctx.beginPath();
    ctx.arc(ICON_SIZE / 2, ICON_SIZE / 2, ICON_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, ICON_SIZE, ICON_SIZE);
  const png = c.toDataURL("image/png");
  return png.length <= MAX_ICON_CHARS ? png : c.toDataURL("image/webp", 0.9);
}

function letterIcon(letter: string, bg: string, round: boolean): string {
  const c = document.createElement("canvas");
  c.width = c.height = ICON_SIZE;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  if (round) {
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(0, 0, 64, 64, 14);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 38px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter.slice(0, 2).toUpperCase(), 32, 35);
  return c.toDataURL("image/png");
}

/* ================================================================ page */

export function SeoCenter() {
  const { data, ready, update } = useAppData();
  if (!ready || !data) return <div className="skeleton h-96 rounded-3xl" />;
  return <SeoCenterInner data={data} update={update} />;
}

export function SeoCenterInner({ data, update }: { data: AppData; update: (fn: (prev: AppData) => AppData) => void }) {
  const { showToast } = useToast();
  const s = data.settings;
  const set = (p: Partial<UserSettings>) => update((prev) => ({ ...prev, settings: { ...prev.settings, ...p } }));
  const username = data.profile.username;
  const url = username ? `${SITE}/${username}` : "";
  const favicon = siteFavicon(data);
  const google = verificationCode(s.googleVerification);
  const ga = gaMeasurementId(s.gaId);

  const checks = [
    { ok: Boolean(username), text: "Website address claimed", fix: username ? "" : "Claim your address in Site Identity." },
    { ok: !s.hideFromSearch, text: "Visible to Google (not hidden)", fix: "Switch off “Hide from Google search” below." },
    { ok: Boolean(s.seoTitle?.trim() || data.profile.displayName?.trim()), text: "Website title", fix: "Add a title below." },
    { ok: Boolean(s.seoDescription?.trim() || data.profile.bio?.trim()), text: "Description", fix: "Add a description below." },
    { ok: Boolean(favicon), text: "Browser tab icon (favicon)", fix: "Upload or make one below." },
    { ok: Boolean(google), text: "Connected to Google Search Console", fix: "Follow the 4 steps below." },
  ];
  const score = checks.filter((c) => c.ok).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Google &amp; SEO</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Set your tab icon and how your site looks on Google, connect Google Search Console to submit your site, and track visitors with your own
            Google Analytics.
          </p>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline" })}>
            <Globe className="h-4 w-4" /> {url.replace("https://", "")} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <FaviconCard data={data} favicon={favicon} onChange={(v) => set({ favicon: v })} />
          <SearchLookCard data={data} favicon={favicon} url={url} set={set} />
          <ConsoleCard url={url} value={s.googleVerification ?? ""} code={google} onChange={(v) => set({ googleVerification: v })} hidden={Boolean(s.hideFromSearch)} />
          <TrackCard
            gaValue={s.gaId ?? ""}
            ga={ga}
            onGa={(v) => set({ gaId: v })}
            bingValue={s.bingVerification ?? ""}
            bing={verificationCode(s.bingVerification)}
            onBing={(v) => set({ bingVerification: v })}
          />
        </div>

        <div className="space-y-6 xl:sticky xl:top-20 xl:self-start">
          <Card className="rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-base font-semibold">Search checklist</p>
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold tabular-nums", score === checks.length ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-primary/10 text-primary")}>
                {score} / {checks.length}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(score / checks.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2.5">
              {checks.map((c) => (
                <li key={c.text} className="flex items-start gap-2.5 text-sm">
                  <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full", c.ok ? "bg-emerald-500 text-white" : "border-2 border-border")}>
                    {c.ok && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span>
                    <span className={cn("block", c.ok ? "font-medium" : "font-semibold")}>{c.text}</span>
                    {!c.ok && c.fix && <span className="block text-xs text-muted-foreground">{c.fix}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border px-3 py-2.5">
              <span>
                <span className="block text-sm font-medium">Hide from Google search</span>
                <span className="block text-[11px] text-muted-foreground">On = Google will not show your site</span>
              </span>
              <Switch
                checked={Boolean(s.hideFromSearch)}
                onCheckedChange={(v) => {
                  set({ hideFromSearch: v });
                  showToast(v ? "Google will not show your site." : "Google can show your site again.", v ? "Hidden from search" : "Visible to search");
                }}
              />
            </div>
          </Card>

          <Card className="space-y-2.5 rounded-3xl p-5">
            <p className="font-display text-base font-semibold">Good to know</p>
            <Note>Google shows only sites with real words of your own: write at least a few sentences about you or your business. Sample template text does not count.</Note>
            <Note>Your site is already listed in the MiniSites sitemap, so you do not need to submit a sitemap.</Note>
            <Note>MiniSites refreshes the Google version of every site once a day (about 3 am India time). New titles, icons and codes reach Google after that.</Note>
            <Note>Being found takes time: a new site usually shows on Google within a few days to a few weeks.</Note>
            <Link href="/blog/get-your-minisite-on-google" className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary hover:underline">
              Read the full guide <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
      <span>{children}</span>
    </p>
  );
}

function CardTitleRow({ icon, title, desc, right }: { icon: ReactNode; title: string; desc: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">{icon}</span>
        <div>
          <p className="font-display text-base font-semibold">{title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {right}
    </div>
  );
}

/* ---------------------------------------------------------------- favicon */

function FaviconCard({ data, favicon, onChange }: { data: AppData; favicon: string; onChange: (v: string) => void }) {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(false);
  const [letter, setLetter] = useState((siteName(data) || "M").trim().charAt(0).toUpperCase() || "M");
  const avatar = useImageSrc(data.profile.avatar);
  const name = siteName(data);

  const fromFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return showToast("Please choose a picture smaller than 5 MB.", "Too big");
    setBusy(true);
    try {
      const isIco = /\.ico$/i.test(file.name) || /icon/.test(file.type);
      const isSvg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
      if ((isIco || isSvg) && file.size <= 25 * 1024) {
        let url = await readDataUrl(file);
        if (isIco) url = url.replace(/^data:[^;]*;/, "data:image/x-icon;");
        onChange(url);
      } else {
        const img = await loadImage(await readDataUrl(file));
        onChange(squareIcon(img, round));
      }
      showToast("Your tab icon is saved.", "Favicon updated");
    } catch {
      showToast("Try a PNG, JPG, WebP, SVG or ICO picture.", "Could not use this picture");
    } finally {
      setBusy(false);
    }
  };

  const fromAvatar = async () => {
    if (!avatar) return;
    setBusy(true);
    try {
      onChange(squareIcon(await loadImage(avatar), round));
      showToast("Made from your profile picture.", "Favicon updated");
    } catch {
      showToast("This picture can't be used. Upload it here instead.", "Could not use your photo");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-5 rounded-3xl p-5">
      <CardTitleRow icon={<ImageUp className="h-5 w-5" />} title="Browser tab icon (favicon)" desc="The small picture in the browser tab, bookmarks and Google results." />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[220px_minmax(0,1fr)]">
        {/* Preview */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted/50">
            <div className="flex items-end gap-1 px-2 pt-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-t-xl bg-card px-3 py-2 shadow-sm">
                <IconPreview src={favicon} size={16} />
                <span className="truncate text-xs font-medium">{name}</span>
              </div>
              <div className="mb-1.5 h-4 w-4 rounded-full bg-border" />
            </div>
            <div className="flex items-center gap-2 bg-card px-3 py-2 text-[11px] text-muted-foreground">
              <span className="truncate rounded-full bg-muted px-2.5 py-1">minisites.codelove.in/{data.profile.username || "yourname"}</span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 rounded-2xl border border-border p-4">
            <IconPreview src={favicon} size={48} />
            <IconPreview src={favicon} size={32} />
            <IconPreview src={favicon} size={16} />
          </div>
          {favicon && (
            <Button size="sm" variant="ghost" className="w-full text-red-500 hover:bg-red-500/10" onClick={() => onChange("")}>
              <Trash2 className="h-3.5 w-3.5" /> Use the MiniSites icon
            </Button>
          )}
        </div>

        {/* Ways to make one */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border p-4">
            <p className="text-sm font-semibold">Upload a picture</p>
            <p className="mt-0.5 text-xs text-muted-foreground">PNG, JPG, WebP, SVG or ICO. Any size: we crop it square and make it 64 × 64.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />} Upload icon
              </Button>
              {avatar && (
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void fromAvatar()}>
                  <UserCircle className="h-4 w-4" /> Use my profile picture
                </Button>
              )}
              <label className="ml-auto flex items-center gap-2 text-xs font-medium">
                <Switch checked={round} onCheckedChange={setRound} /> Round
              </label>
            </div>
            <input
              ref={fileRef}
              type="file"
              hidden
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,.ico,.svg"
              onChange={(e) => {
                void fromFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          <div className="rounded-2xl border border-border p-4">
            <p className="text-sm font-semibold">Or make a letter icon</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Input value={letter} maxLength={2} onChange={(e) => setLetter(e.target.value)} className="h-10 w-16 text-center font-bold" aria-label="Letter" />
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  title="Make this icon"
                  aria-label={`Letter icon in ${c}`}
                  onClick={() => {
                    if (!letter.trim()) return;
                    onChange(letterIcon(letter.trim(), c, round));
                    showToast("Your tab icon is saved.", "Favicon updated");
                  }}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center text-sm font-extrabold text-white transition-transform hover:scale-110"
                  style={{ background: c, borderRadius: round ? 999 : 10 }}
                >
                  {letter.trim().slice(0, 2).toUpperCase()}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Tap a colour to use that icon.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function IconPreview({ src, size }: { src: string; size: number }) {
  return src ? (
    <img src={src} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />
  ) : (
    <img src="/icon.svg" alt="" width={size} height={size} className="shrink-0 opacity-90" style={{ width: size, height: size }} />
  );
}

/* ---------------------------------------------------------------- title + description */

function Counter({ n, max }: { n: number; max: number }) {
  return <span className={cn("text-[11px] tabular-nums", n > max ? "font-semibold text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>{n} / {max}</span>;
}

function SearchLookCard({ data, favicon, url, set }: { data: AppData; favicon: string; url: string; set: (p: Partial<UserSettings>) => void }) {
  const s = data.settings;
  const title = siteTitle(data);
  const desc = siteDescription(data);
  return (
    <Card className="space-y-5 rounded-3xl p-5">
      <CardTitleRow icon={<Search className="h-5 w-5" />} title="How your site looks on Google" desc="The blue title and the grey text people see in search results and when you share your link." />

      {/* Google result preview */}
      <div className="rounded-2xl border border-border bg-white p-4 text-left dark:bg-[#202124]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#303134]">
            <IconPreview src={favicon} size={16} />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm text-[#202124] dark:text-[#dadce0]">{siteName(data)}</span>
            <span className="block truncate text-xs text-[#4d5156] dark:text-[#bdc1c6]">{url || "https://minisites.codelove.in/yourname"}</span>
          </span>
        </div>
        <p className="mt-2 line-clamp-1 text-xl text-[#1a0dab] dark:text-[#99c3ff]">{title}</p>
        <p className="mt-1 line-clamp-2 text-sm text-[#4d5156] dark:text-[#bdc1c6]">{desc}</p>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="seoTitle" className="text-xs">Website title</Label>
            <Counter n={(s.seoTitle ?? "").length} max={60} />
          </div>
          <Input id="seoTitle" value={s.seoTitle ?? ""} onChange={(e) => set({ seoTitle: e.target.value })} placeholder={`${siteName(data)} | What you do, in your city`} />
          <p className="mt-1 text-[11px] text-muted-foreground">Tip: your name + what you offer + where. Example: “Meera’s Bakehouse | Custom Cakes in Coimbatore”.</p>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="seoDesc" className="text-xs">Description</Label>
            <Counter n={(s.seoDescription ?? "").length} max={160} />
          </div>
          <Textarea id="seoDesc" rows={3} className="min-h-0" value={s.seoDescription ?? ""} onChange={(e) => set({ seoDescription: e.target.value })} placeholder="One or two sentences: what you offer, for whom, and how to reach you." />
          <p className="mt-1 text-[11px] text-muted-foreground">Left empty, your bio or the first text on your page is used.</p>
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- Search Console */

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="h-9"
      disabled={!text}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1500);
        }
      }}
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? "Copied" : label}
    </Button>
  );
}

function Step({ n, title, children, done, last }: { n: number; title: string; children: ReactNode; done?: boolean; last?: boolean }) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last && <span className="absolute bottom-1 left-[15px] top-9 w-px bg-border" aria-hidden />}
      <span className={cn("relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold", done ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground")}>
        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : n}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-sm font-semibold">{title}</p>
        <div className="mt-1.5 space-y-2.5 text-sm text-muted-foreground">{children}</div>
      </div>
    </li>
  );
}

function ConsoleCard({ url, value, code, onChange, hidden }: { url: string; value: string; code: string; onChange: (v: string) => void; hidden: boolean }) {
  const typed = value.trim().length > 0;
  return (
    <Card className="space-y-5 rounded-3xl p-5">
      <CardTitleRow
        icon={<ShieldCheck className="h-5 w-5" />}
        title="Submit your site to Google Search Console"
        desc="Free from Google. Prove the site is yours, ask Google to add it, and see which searches bring people to you."
        right={code ? <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">Code added</span> : undefined}
      />
      {hidden && (
        <p className="flex items-start gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-300">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your site is hidden from Google right now. Switch off “Hide from Google search” first, or Google cannot verify or show it.
        </p>
      )}

      <ol className="pl-0.5">
        <Step n={1} title="Open Search Console and add your site">
          <p>
            Sign in with your Google account, click <b>Add property</b>, choose <b>URL prefix</b> (the box on the right) and paste your site address:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 break-all rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 font-mono text-xs text-foreground">{url || "Claim your address first"}</code>
            <CopyButton text={url} label="Copy address" />
            <a href={GSC_URL} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", className: "h-9" })}>
              Open Search Console <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Step>
        <Step n={2} title="Copy the “HTML tag” and paste it here" done={Boolean(code)}>
          <p>
            Under <b>Other verification methods</b>, open <b>HTML tag</b> and copy the whole line. It looks like{" "}
            <code className="break-all rounded bg-muted px-1 font-mono text-[11px]">&lt;meta name=&quot;google-site-verification&quot; content=&quot;…&quot; /&gt;</code>
          </p>
          <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder='<meta name="google-site-verification" content="..." />' className="font-mono text-xs" aria-label="Google verification tag" />
          {typed && (code ? <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Saved. Code: {code}</p> : <p className="text-xs font-medium text-red-500">This does not look like a Google verification tag. Paste the whole line again.</p>)}
        </Step>
        <Step n={3} title="Wait for the daily refresh, then click Verify">
          <p>
            MiniSites adds the tag to your page in its daily refresh (about 3 am India time). The next day, go back to Search Console and click <b>Verify</b>. Leave the
            code here: if it is removed, Google stops trusting the site.
          </p>
        </Step>
        <Step n={4} last title="Ask Google to add your page, then watch it grow">
          <p>
            In Search Console, paste your address in the search bar at the top (<b>URL inspection</b>) and click <b>Request indexing</b>. After a few days, the{" "}
            <b>Performance</b> page shows how many people saw and clicked your site, and which words they searched.
          </p>
          <p className="text-xs">No sitemap needed: your page is already in minisites.codelove.in/sitemap.xml.</p>
        </Step>
      </ol>
    </Card>
  );
}

/* ---------------------------------------------------------------- tracking */

function TrackCard({
  gaValue,
  ga,
  onGa,
  bingValue,
  bing,
  onBing,
}: {
  gaValue: string;
  ga: string;
  onGa: (v: string) => void;
  bingValue: string;
  bing: string;
  onBing: (v: string) => void;
}) {
  return (
    <Card className="space-y-5 rounded-3xl p-5">
      <CardTitleRow icon={<BarChart3 className="h-5 w-5" />} title="Track your visitors" desc="Optional. MiniSites already counts views on your Overview page; add these for full reports." />

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="gaId" className="text-xs">Google Analytics 4 measurement ID</Label>
          <a href={GA_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Open Analytics <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <Input id="gaId" value={gaValue} onChange={(e) => onGa(e.target.value)} placeholder="G-XXXXXXXXXX" className="font-mono" />
        {gaValue.trim() && (ga ? <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Tracking on: {ga}. Visits show in your Analytics within a minute.</p> : <p className="text-xs font-medium text-red-500">A measurement ID starts with G- (Admin → Data streams → your stream).</p>)}
        <p className="text-xs text-muted-foreground">In Google Analytics: Admin → Create property → Web data stream with your site address → copy the Measurement ID.</p>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="bing" className="text-xs">Bing Webmaster Tools code (optional)</Label>
          <a href={BING_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Open Bing <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <Input id="bing" value={bingValue} onChange={(e) => onBing(e.target.value)} placeholder='<meta name="msvalidate.01" content="..." />' className="font-mono text-xs" />
        {bingValue.trim() && (bing ? <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Saved. Code: {bing}</p> : <p className="text-xs font-medium text-red-500">Paste the whole meta tag Bing gives you.</p>)}
        <p className="text-xs text-muted-foreground">Tip: Bing can also import your site straight from Google Search Console.</p>
      </div>
    </Card>
  );
}
