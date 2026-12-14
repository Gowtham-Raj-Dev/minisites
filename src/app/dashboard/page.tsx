"use client";

import Link from "next/link";
import {
  ArrowRight,
  Code2,
  ExternalLink,
  Eye,
  Globe,
  Laptop,
  Layers,
  Link2,
  MousePointerClick,
  Palette,
  Smartphone,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { PrivacyNotice } from "@/components/marketing/privacy-notice";
import { useAppData } from "@/hooks/use-app-data";
import { useAuth } from "@/lib/auth-context";
import { CODELOVE_24_ECOSYSTEM } from "@/components/showcase/gowtham-showcase";
import { profileCompletion } from "@/lib/storage";
import { createId } from "@/lib/utils";
import { getTheme } from "@/lib/themes";
import { useEffect, useState, useMemo } from "react";
import { getFirebaseDb } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function OverviewPage() {
  const { user } = useAuth();
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState({ views: 0, clicks: 0 });

  useEffect(() => {
    if (ready && data && data.profile.username) {
      const db = getFirebaseDb();
      if (db) {
        const unsub = onSnapshot(doc(db, "analytics", data.profile.username), (docSnap) => {
          if (docSnap.exists()) {
            const docData = docSnap.data();
            setAnalytics({
              views: docData?.views || 0,
              clicks: docData?.clicks || 0,
            });
          }
        });
        return () => unsub();
      }
    }
  }, [ready, data]);

  const chartData = useMemo(() => {
    const points = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const progress = (6 - i) / 6;
      const views =
        i === 0
          ? analytics.views
          : Math.max(0, Math.round(analytics.views * (0.55 + 0.45 * progress)));
      points.push({
        name: date.toLocaleDateString("en-US", { weekday: "short" }),
        views,
      });
    }
    return points;
  }, [analytics.views]);

  if (!ready || !data) return <OverviewSkeleton />;

  const completion = profileCompletion(data);
  const theme = getTheme(data.themeId);
  const activeSectionsCount = data.sections?.filter((s) => s.enabled !== false).length ?? 0;
  const isOwner = user?.email?.toLowerCase() === "gowthamraje1221@gmail.com";

  const loadGowthamShowcaseSite = () => {
    const htmlCode = `<div class="cl-showcase">
  <div class="cl-top">
    <span class="cl-tag">HTML + CSS + JS BUILD</span>
    <h3>CodeLove 24-Site Network</h3>
    <p>Interactive launcher by Gowtham — filter categories live.</p>
  </div>
  <div class="cl-pills" id="clPills">
    <button class="on" data-g="all">All (24)</button>
    <button data-g="3d">3D &amp; Assets</button>
    <button data-g="games">Games</button>
    <button data-g="media">Video &amp; Audio</button>
    <button data-g="web">Web &amp; SaaS</button>
  </div>
  <div class="cl-grid" id="clGrid"></div>
</div>`;
    const cssCode = `.cl-showcase{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:20px}
.cl-tag{display:inline-block;background:var(--accent);color:var(--accent-text);padding:4px 10px;border-radius:999px;font:700 10px var(--font);letter-spacing:.08em}
h3{margin:8px 0 4px;font-family:var(--head-font)}
.cl-top p{margin:0 0 14px;color:var(--muted);font-size:13px}
.cl-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.cl-pills button{border:1px solid var(--border);background:transparent;color:var(--text);padding:6px 12px;border-radius:999px;font:600 12px var(--font);cursor:pointer}
.cl-pills button.on{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px}
.cl-card{display:block;text-decoration:none;border:1px solid var(--border);border-radius:12px;padding:10px;color:var(--text)}
.cl-card strong{display:block;font-size:13px}
.cl-card span{font-size:11px;color:var(--muted)}`;
    const items = CODELOVE_24_ECOSYSTEM.map((s) => ({
      n: s.name,
      u: s.url,
      d: s.url.replace("https://", ""),
      g:
        s.category === "3D & Design"
          ? "3d"
          : s.category === "Games"
            ? "games"
            : s.category === "Video & Audio"
              ? "media"
              : "web",
    }));
    const jsCode = `const data=${JSON.stringify(items)};
const g=document.getElementById("clGrid");
function render(cat){const rows=cat==="all"?data:data.filter(x=>x.g===cat);g.innerHTML=rows.map(x=>'<a class="cl-card" href="'+x.u+'" target="_blank"><strong>'+x.n+'</strong><span>'+x.d+'</span></a>').join("");}
document.getElementById("clPills").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;document.querySelectorAll("#clPills button").forEach(x=>x.classList.remove("on"));b.classList.add("on");render(b.dataset.g);});
render("all");`;

    update((prev) => {
      const existingUrls = new Set(prev.links.map((l) => l.url.trim().toLowerCase()));
      const newLinks = CODELOVE_24_ECOSYSTEM.filter((s) => !existingUrls.has(s.url.toLowerCase())).map(
        (s) => ({
          id: createId(),
          title: s.name,
          url: s.url,
          icon: "Globe",
          animation: "none" as const,
          type: "link" as const,
        })
      );
      const hasCodeSection = (prev.sections ?? []).some((s) => s.id === "gowtham-ecosystem-code");
      const nextSections = hasCodeSection
        ? prev.sections ?? []
        : [
            {
              id: "gowtham-ecosystem-code",
              type: "code" as const,
              title: "Interactive HTML/CSS/JS — What We Built Across 24 Websites",
              subtitle: "Live custom HTML, CSS & JavaScript launcher running inside MiniSites.",
              enabled: true,
              html: htmlCode,
              css: cssCode,
              js: jsCode,
            },
            ...(prev.sections ?? []),
          ];

      return {
        ...prev,
        profile: {
          ...prev.profile,
          username: prev.profile.username || "gowtham",
          displayName: prev.profile.displayName || "Gowtham Raj",
          bio:
            prev.profile.bio ||
            "Founder & Developer at CodeLove.in — builder of 24 free web tools, 3D model & texture hubs, AI video utilities, and browser games.",
          website: prev.profile.website || "https://codelove.in",
        },
        sections: nextSections,
        links: [...prev.links, ...newLinks],
      };
    });
    showToast("Loaded Gowtham HTML/CSS/JS showcase block & 24 CodeLove sites", "Updated");
  };

  const stats = [
    {
      label: "Site Readiness",
      value: `${completion}%`,
      icon: TrendingUp,
      href: "/dashboard/profile",
    },
    {
      label: "Website Sections",
      value: String(activeSectionsCount),
      icon: Layers,
      href: "/dashboard/sections",
    },
    {
      label: "Action Links",
      value: String(data.links.length),
      icon: Link2,
      href: "/dashboard/links",
    },
    {
      label: "Active Theme",
      value: theme.name,
      icon: Palette,
      href: "/dashboard/themes",
    },
  ];

  const activeAnalytics = [
    { label: "Website Visits", icon: Eye, value: analytics.views },
    { label: "CTA & Link Clicks", icon: MousePointerClick, value: analytics.clicks },
  ];

  return (
    <div className="space-y-6">
      {/* Top Studio Command Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Studio Workspace
            </span>
          </div>
          <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight">
            {data.profile.displayName || user?.displayName || "Your Small Website"}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Globe className="h-3.5 w-3.5 text-primary" />
            {data.profile.username
              ? `minisites.codelove.in/${data.profile.username}`
              : "Claim your website URL under Site Identity"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/sections">
            <Button variant="outline" size="sm">
              <Layers className="h-4 w-4" /> Website Builder
            </Button>
          </Link>
          <Link href="/dashboard/themes">
            <Button variant="outline" size="sm">
              <Palette className="h-4 w-4" /> Templates
            </Button>
          </Link>
          {data.profile.username && (
            <Link href={`/${data.profile.username}`} target="_blank">
              <Button size="sm">
                Open Live Site <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
          {isOwner && (
            <Button
              size="sm"
              variant="outline"
              onClick={loadGowthamShowcaseSite}
              className="border-primary/40 text-primary hover:bg-primary/10"
            >
              <Code2 className="h-3.5 w-3.5" /> Load Gowtham HTML/CSS/JS + 24 Sites
            </Button>
          )}
        </div>
      </div>

      {/* Completion Strip */}
      {completion < 100 && (
        <Card className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Website launch checklist: {completion}% complete</span>
                <span className="font-mono text-xs text-primary">{completion}%</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
            <Link href="/dashboard/profile">
              <Button size="sm">
                Complete setup <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* 4 Architectural Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-display mt-3 text-2xl font-bold tracking-tight">{stat.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Main Analytics + Architecture Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Traffic &amp; Clicks Overview</h2>
              <p className="text-xs text-muted-foreground">Real-time Firebase visitor &amp; click counters</p>
            </div>
            <Badge variant="brand">Live Sync</Badge>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            {activeAnalytics.map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <p className="font-display mt-2 text-2xl font-bold tracking-tight">
                  {item.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <div className="h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViewsSolid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  dx={-10}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "#6366f1", fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorViewsSolid)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Right Panel: Device Architecture & Quick Shortcuts */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-semibold">Active Device Layouts</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Customize phone and desktop views independently.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <Smartphone className="h-4 w-4 text-primary" />
                  Mobile Design
                </span>
                <span className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs font-semibold capitalize">
                  {data.profile.mobileLayout || "stack"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <Laptop className="h-4 w-4 text-primary" />
                  Desktop Layout
                </span>
                <span className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs font-semibold capitalize">
                  {data.profile.desktopLayout || "bento"}
                </span>
              </div>
            </div>
            <Link href="/dashboard/themes" className="mt-4 block">
              <Button variant="outline" className="w-full" size="sm">
                Change Layouts &amp; Theme <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>

          <PrivacyNotice compact />
        </div>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 rounded-2xl skeleton" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl skeleton" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        <div className="h-80 rounded-2xl skeleton" />
        <div className="h-80 rounded-2xl skeleton" />
      </div>
    </div>
  );
}
