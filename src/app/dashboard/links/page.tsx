"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Globe, Link2, Pencil, Plus, Trash2, Search, Type, Zap } from "lucide-react";
import { icons } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useAppData } from "@/hooks/use-app-data";
import { useAuth } from "@/lib/auth-context";
import { getFirebaseDb } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { BRAND_ICON_NAMES, LINK_ICONS } from "@/lib/constants";
import { createId, cn } from "@/lib/utils";
import type { LinkItem } from "@/lib/types";

const OWNER_EMAIL = "gowthamraje1221@gmail.com";

const CODELOVE_24_SITES: Array<{ title: string; url: string; icon: string }> = [
  { title: "CodeLove Hub — Free Online Tools & Apps", url: "https://codelove.in", icon: "Globe" },
  { title: "Gowtham — Developer Portfolio", url: "https://gowtham.codelove.in", icon: "Briefcase" },
  { title: "Free 3D Models (.GLB / .GLTF)", url: "https://models.codelove.in", icon: "Box" },
  { title: "VOLTARC — 3,100+ Free HTML5 & 3D Games", url: "https://voltarc.codelove.in", icon: "Gamepad2" },
  { title: "Free 3D Browser Games", url: "https://games.codelove.in", icon: "Gamepad2" },
  { title: "MiniSites — Free Small Website Builder", url: "https://minisites.codelove.in", icon: "Globe" },
  { title: "LinkinBio — Free Bio Link Maker", url: "https://linkinbio.codelove.in", icon: "Link2" },
  { title: "Insta Downloader — Reels & Videos", url: "https://downloader.codelove.in", icon: "Download" },
  { title: "Apps — Android & Web Utilities", url: "https://apps.codelove.in", icon: "Smartphone" },
  { title: "Video to Images & Compressor", url: "https://videotoimages.codelove.in", icon: "Image" },
  { title: "Free AI Video Maker Studio", url: "https://videomaker.codelove.in", icon: "Film" },
  { title: "Video Cut — Shorts Splitter", url: "https://videocut.codelove.in", icon: "Scissors" },
  { title: "Video to GIF Converter", url: "https://videotogif.codelove.in", icon: "Film" },
  { title: "Satisfying Video & ASMR Maker", url: "https://satisfying-video-maker.codelove.in", icon: "Sparkles" },
  { title: "uTubeFlow — YouTube Automation", url: "https://utubeflow.codelove.in", icon: "Youtube" },
  { title: "JavaPlay — Free Retro Java Games", url: "https://javaplay.codelove.in", icon: "Smartphone" },
  { title: "Toolkit — Free File & Image Converters", url: "https://toolkit.codelove.in", icon: "Wrench" },
  { title: "Webly — SEO & Website Audit Tools", url: "https://webly.codelove.in", icon: "Globe" },
  { title: "Noise Remover — AI Audio Cleaner", url: "https://noiseremover.codelove.in", icon: "Music" },
  { title: "Audio to Text — Tamil & English", url: "https://audiototext.codelove.in", icon: "FileText" },
  { title: "Audio Translator — Dub & Subtitles", url: "https://audiotranslator.codelove.in", icon: "Globe" },
  { title: "Icons — Free Vector SVG Icons", url: "https://icons.codelove.in", icon: "Star" },
  { title: "HDRI — Free 360° Lighting Maps", url: "https://hdri.codelove.in", icon: "Camera" },
  { title: "PBR Textures — Free 3D Materials", url: "https://pbr-textures.codelove.in", icon: "Layers" },
];

export default function LinksPage() {
  const { user } = useAuth();
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(100);
  const [analytics, setAnalytics] = useState<{
    linkClicks?: Record<string, number>;
    [key: string]: unknown;
  }>({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    if (data) setLinks(data.links);
  }, [data]);

  useEffect(() => {
    if (ready && data?.profile?.username) {
      const db = getFirebaseDb();
      if (db) {
        const unsub = onSnapshot(doc(db, "analytics", data.profile.username), (docSnap) => {
          if (docSnap.exists()) {
             setAnalytics(docSnap.data() as { linkClicks?: Record<string, number>; [key: string]: unknown });
          }
        });
        return () => unsub();
      }
    }
  }, [ready, data]);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const persist = (next: LinkItem[]) => {
    setLinks(next);
    update((prev) => ({ ...prev, links: next }));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = links.findIndex((l) => l.id === active.id);
    const newIndex = links.findIndex((l) => l.id === over.id);
    persist(arrayMove(links, oldIndex, newIndex));
    showToast("Link order updated");
  };

  const openAdd = () => {
    setEditing({ id: createId(), title: "", url: "", icon: "Link2", animation: "none", type: "link" });
    setIconSearch("");
    setVisibleCount(100);
    setModalOpen(true);
  };
  const openEdit = (link: LinkItem) => {
    setEditing({ ...link });
    setIconSearch("");
    setVisibleCount(100);
    setModalOpen(true);
  };

  const saveLink = () => {
    if (!editing || !editing.title.trim() || (editing.type !== "header" && !editing.url.trim())) return;
    const exists = links.some((l) => l.id === editing.id);
    persist(
      exists
        ? links.map((l) => (l.id === editing.id ? editing : l))
        : [...links, editing]
    );
    showToast(exists ? `Updated "${editing.title}"` : `Added "${editing.title}"`, "Saved");
    setModalOpen(false);
    setEditing(null);
  };

  const deleteLink = (id: string) => {
    const target = links.find((l) => l.id === id);
    persist(links.filter((l) => l.id !== id));
    showToast(target ? `Removed "${target.title}"` : "Link removed");
  };

  const addSampleLinks = () => {
    const samples: LinkItem[] = [
      { id: createId(), title: "My Portfolio", url: "https://example.com", icon: "Globe", animation: "none", type: "link" },
      { id: createId(), title: "Instagram", url: "https://instagram.com", icon: "Instagram", animation: "none", type: "link" },
      { id: createId(), title: "Twitter", url: "https://twitter.com", icon: "Twitter", animation: "none", type: "link" },
      { id: createId(), title: "GitHub", url: "https://github.com", icon: "Github", animation: "none", type: "link" },
      { id: createId(), title: "LinkedIn", url: "https://linkedin.com", icon: "Linkedin", animation: "none", type: "link" },
      { id: createId(), title: "YouTube Channel", url: "https://youtube.com", icon: "Youtube", animation: "none", type: "link" },
      { id: createId(), title: "My Blog", url: "https://example.com/blog", icon: "FileText", animation: "none", type: "link" },
      { id: createId(), title: "Podcast", url: "https://example.com/podcast", icon: "Mic", animation: "none", type: "link" },
      { id: createId(), title: "Newsletter", url: "https://example.com/newsletter", icon: "Mail", animation: "none", type: "link" },
      { id: createId(), title: "Store", url: "https://example.com/store", icon: "ShoppingCart", animation: "none", type: "link" }
    ];
    persist([...links, ...samples]);
    showToast("Sample links added to your page", "Added");
  };

  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL;

  const addAllCodeLoveSites = () => {
    if (!isOwner) return;
    const existingUrls = new Set(
      links.map((l) => l.url.trim().toLowerCase().replace(/\/+$/, ""))
    );
    const missing: LinkItem[] = CODELOVE_24_SITES.filter(
      (s) => !existingUrls.has(s.url.toLowerCase())
    ).map((s) => ({
      id: createId(),
      title: s.title,
      url: s.url,
      icon: s.icon,
      animation: "none",
      type: "link",
    }));

    if (missing.length === 0) {
      showToast("All 24 CodeLove sites are already added", "Up to date");
      return;
    }

    const hasHeader = links.some(
      (l) => l.type === "header" && l.title.toLowerCase().includes("codelove")
    );
    const addition: LinkItem[] = hasHeader
      ? missing
      : [
          {
            id: createId(),
            title: "CodeLove 24-Site Ecosystem",
            url: "",
            icon: "Globe",
            animation: "none",
            type: "header",
          },
          ...missing,
        ];

    persist([...links, ...addition]);
    showToast(`Added ${missing.length} CodeLove sites`, "Saved");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Links</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Add, edit and drag to reorder your links.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap">
            {isOwner && (
              <Button
                variant="outline"
                onClick={addAllCodeLoveSites}
                className="col-span-2 w-full border-primary/40 text-primary hover:bg-primary/10 sm:w-auto"
              >
                <Globe className="mr-1.5 h-4 w-4 sm:mr-2" /> Add 24 CodeLove Sites
              </Button>
            )}
            <Button variant="outline" onClick={addSampleLinks} className="w-full sm:w-auto">
              <Zap className="mr-1.5 h-4 w-4 sm:mr-2" /> <span className="hidden sm:inline">Add</span> Samples
            </Button>
            <Button onClick={openAdd} className="w-full sm:w-auto">
              <Plus className="mr-1.5 h-4 w-4 sm:mr-2" /> Add Link
            </Button>
          </div>
        </div>

        {links.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center">
            <span className="brand-gradient mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <Link2 className="h-6 w-6 text-white" />
            </span>
            <p className="font-medium">No links yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first link to get started.
            </p>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" onClick={addSampleLinks}>
                <Zap className="mr-2 h-4 w-4" /> Add Samples
              </Button>
              <Button onClick={openAdd}>
                <Plus className="mr-2 h-4 w-4" /> Add Link
              </Button>
            </div>
          </Card>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={links} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {links.map((link) => (
                  <SortableLink
                    key={link.id}
                    link={link}
                    clicks={
                      analytics.linkClicks?.[link.id] ||
                      (typeof analytics[`linkClicks.${link.id}`] === "number"
                        ? (analytics[`linkClicks.${link.id}`] as number)
                        : 0)
                    }
                    onEdit={() => openEdit(link)}
                    onDelete={() => deleteLink(link.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <PreviewFrame data={{ ...data, links }} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing && links.some((l) => l.id === editing.id) ? "Edit link" : "Add link"}
      >
        {editing && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                placeholder={editing.type === "header" ? "My Socials" : "My YouTube channel"}
                autoFocus
              />
            </div>
            {editing.type !== "header" && (
              <>
                <div>
                  <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                value={editing.url}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder="https://youtube.com/@you"
              />
            </div>
            <div>
              <div className="mb-3 flex items-center justify-between">
                <Label>Icon</Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search icons..."
                    value={iconSearch}
                    onChange={(e) => {
                      setIconSearch(e.target.value);
                      setVisibleCount(100);
                    }}
                    className="h-8 w-40 pl-8 text-xs"
                  />
                </div>
              </div>
              <div 
                className="max-h-[180px] overflow-y-auto pr-2"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  if (target.scrollHeight - target.scrollTop <= target.clientHeight + 100) {
                    setVisibleCount((prev) => prev + 100);
                  }
                }}
              >
                {(() => {
                  const query = iconSearch.trim().toLowerCase();
                  
                  const renderGrid = (list: string[]) => (
                    <div className="grid grid-cols-8 gap-2">
                      {list.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setEditing({ ...editing, icon: name })}
                          className={cn(
                            "flex h-10 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                            editing.icon === name
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border hover:bg-muted"
                          )}
                          title={name}
                        >
                          <Icon name={name} className="h-[18px] w-[18px]" />
                        </button>
                      ))}
                    </div>
                  );

                  if (query) {
                    const brandKeys = BRAND_ICON_NAMES;
                    const allKeys = [...brandKeys, ...Object.keys(icons)];
                    const options = allKeys
                      .filter((k) => k.toLowerCase().includes(query))
                      .slice(0, 48); // limit to 48 results for performance

                    if (options.length === 0) {
                      return <div className="py-4 text-center text-xs text-muted-foreground">No icons found</div>;
                    }
                    
                    return renderGrid(options);
                  }
                  
                  const socialIcons = BRAND_ICON_NAMES;
                  
                  // use all valid lucide components for the general section
                  const allLucide = Object.keys(icons).filter(k => /^[A-Z]/.test(k));
                  let generalIcons = allLucide.filter((k) => !socialIcons.includes(k));
                  
                  // Ensure custom current icon is shown in General if it's not in the lists
                  if (editing.icon && !socialIcons.includes(editing.icon) && !generalIcons.includes(editing.icon)) {
                    generalIcons.unshift(editing.icon);
                  }
                  
                  generalIcons = generalIcons.slice(0, visibleCount);

                  return (
                    <div className="space-y-4 pb-1">
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Social Media</p>
                        {renderGrid(socialIcons)}
                      </div>
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">General</p>
                        {renderGrid(generalIcons)}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
            
            <div className="space-y-3">
              <Label>Highlight Animation ✨</Label>
              <div className="flex flex-wrap gap-2">
                {(["none", "pulse", "bounce", "wobble"] as const).map((anim) => (
                  <Button
                    key={anim}
                    type="button"
                    variant={editing.animation === anim || (anim === "none" && !editing.animation) ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setEditing({ ...editing, animation: anim })}
                    className="capitalize"
                  >
                    {anim}
                  </Button>
                ))}
              </div>
            </div>
            
              </>
            )}
            
            <Button
              className="w-full"
              onClick={saveLink}
              disabled={!editing.title.trim() || (editing.type !== "header" && !editing.url.trim())}
            >
              Save {editing.type === "header" ? "header" : "link"}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function SortableLink({
  link,
  clicks,
  onEdit,
  onDelete,
}: {
  link: LinkItem;
  clicks: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.id });

  return (
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Transform.toString(transform), transition }}
        className={cn(
          "flex items-center gap-1.5 rounded-xl sm:rounded-2xl border border-border bg-card p-2 sm:gap-3 sm:p-3.5",
          isDragging && "z-10 shadow-xl"
        )}
      >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing sm:p-0"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted sm:flex sm:h-10 sm:w-10">
        {link.type === "header" ? (
          <Type className="h-5 w-5" />
        ) : (
          <Icon name={link.icon} className="h-5 w-5" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        {link.type === "header" ? (
          <p className="truncate text-sm font-bold uppercase tracking-widest text-foreground">{link.title}</p>
        ) : (
          <>
            <p className="truncate text-sm font-semibold">{link.title}</p>
            <p className="truncate text-xs text-muted-foreground">{link.url}</p>
          </>
        )}
      </div>
      
      {link.type !== "header" && (
        <div className="flex flex-col items-end px-1 sm:px-2">
          <span className="text-xs font-bold text-primary sm:text-sm">{clicks.toLocaleString()}</span>
          <span className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[10px]">Clicks</span>
        </div>
      )}

      <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Edit" className="h-8 w-8 sm:h-10 sm:w-10">
        <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onDelete}
        aria-label="Delete"
        className="h-8 w-8 text-red-500 hover:bg-red-500/10 sm:h-10 sm:w-10"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
