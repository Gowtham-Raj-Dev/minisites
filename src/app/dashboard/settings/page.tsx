"use client";

import { useState } from "react";
import { Download, Globe, ShieldCheck, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { PrivacyNotice } from "@/components/marketing/privacy-notice";
import { useAppData } from "@/hooks/use-app-data";
import { useAuth } from "@/lib/auth-context";
import { clearData, exportData } from "@/lib/storage";
import type { UserSettings } from "@/lib/types";

const TOGGLES: { key: keyof UserSettings; label: string; desc: string }[] = [
  {
    key: "showSocialIcons",
    label: "Show social bar",
    desc: "Display your connected social icons cleanly on your website.",
  },
  {
    key: "showPrivacyBadge",
    label: "Show verified badge",
    desc: "Display the verified MiniSite badge in your website footer.",
  },
  {
    key: "openLinksInNewTab",
    label: "Open outbound links in new tab",
    desc: "External action links and store items open in a fresh browser tab.",
  },
  {
    key: "showCodeLoveFloater",
    label: "Show CodeLove floater",
    desc: "Display the floating CodeLove network button on your public mini site.",
  },
  {
    key: "hideFromSearch",
    label: "Hide from Google search",
    desc: "Keep your website out of Google and other search engines. Visitors with the link can still open it.",
  },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [confirmClear, setConfirmClear] = useState(false);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const toggle = (key: keyof UserSettings) => {
    const label = TOGGLES.find((t) => t.key === key)?.label ?? "Preference";
    const curVal = key === "showCodeLoveFloater" ? data.settings.showCodeLoveFloater !== false : Boolean(data.settings[key]);
    const nextVal = !curVal;
    update((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: nextVal },
    }));
    showToast(`${label} ${nextVal ? "enabled" : "disabled"}`);
  };

  const handleExport = () => {
    if (!user) return;
    const blob = new Blob([exportData(user.uid)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "minisites-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (!user) return;
    clearData(user.uid);
    setConfirmClear(false);
  };

  const siteUrl = data.profile.username
    ? `minisites.codelove.in/${data.profile.username}`
    : "Not claimed yet";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Site Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure website behavior, Google search metadata, account identity &amp; backups.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs">
          <Globe className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono font-medium">{siteUrl}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left Studio Column: Website Behavior & Search SEO */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Website behavior</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {TOGGLES.map((t) => (
                <div
                  key={t.key}
                  className="flex items-center justify-between gap-4 border-b border-border/60 py-3.5 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{t.label}</p>
                    <p className="text-xs text-muted-foreground">{t.desc}</p>
                  </div>
                  <Switch
                    checked={t.key === "showCodeLoveFloater" ? data.settings.showCodeLoveFloater !== false : Boolean(data.settings[t.key])}
                    onCheckedChange={() => toggle(t.key)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Search &amp; Social Share SEO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="seoTitle">Website Title Tag</Label>
                <Input
                  id="seoTitle"
                  value={data.settings.seoTitle || ""}
                  onChange={(e) =>
                    update((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, seoTitle: e.target.value },
                    }))
                  }
                  onBlur={() => showToast("SEO website title updated")}
                  placeholder="Meera's Bakehouse — Fresh Cakes & Hampers"
                />
              </div>
              <div>
                <Label htmlFor="seoDesc">Meta Description</Label>
                <Input
                  id="seoDesc"
                  value={data.settings.seoDescription || ""}
                  onChange={(e) =>
                    update((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, seoDescription: e.target.value },
                    }))
                  }
                  onBlur={() => showToast("SEO meta description updated")}
                  placeholder="Browse our products, gallery & order directly on WhatsApp."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Studio Column: Account, Cloud Sync & Backup */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Account Owner</span>
                <ShieldCheck className="h-4 w-4 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Row label="Name" value={user?.displayName ?? "—"} />
              <Row label="Email" value={user?.email ?? "—"} />
              <Row label="Site Handle" value={data.profile.username ? `/${data.profile.username}` : "Unset"} mono />
              <Row label="Account ID" value={user?.uid ?? "—"} mono />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Backup &amp; Reset</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <PrivacyNotice compact />
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4" /> Export site JSON
                </Button>
                <Button variant="danger" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="h-4 w-4" /> Reset all data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Reset all website data?"
        description="This permanently clears your sections, products, links, socials and layout settings from this browser. This cannot be undone."
      >
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirmClear(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClear}>
            Yes, reset everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={`max-w-[60%] truncate text-sm font-medium ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}
