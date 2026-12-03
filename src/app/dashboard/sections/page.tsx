"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  HelpCircle,
  ImagePlus,
  Images,
  Layers,
  MessageSquareHeart,
  Package,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Type,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useToast } from "@/components/ui/toast";
import { useAppData } from "@/hooks/use-app-data";
import { cn } from "@/lib/utils";
import type {
  MiniSiteSection,
  ProductCardItem,
  SectionType,
} from "@/lib/types";

const SECTION_CATALOG: {
  type: SectionType;
  label: string;
  desc: string;
  icon: typeof Type;
  create: () => MiniSiteSection;
}[] = [
  {
    type: "words",
    label: "Words & Story",
    desc: "About block, custom text, badge & quote",
    icon: Type,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "words",
      title: "About Me",
      enabled: true,
      badge: "Story",
      heading: "Hi, welcome to my MiniSite",
      body: "Share your story, bio, services, or mission here in clean readable paragraphs.",
      quote: "",
      align: "left",
    }),
  },
  {
    type: "products",
    label: "Products Store",
    desc: "Showcase products with image, price & buy link",
    icon: Package,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "products",
      title: "Products & Services",
      subtitle: "Featured items available now",
      enabled: true,
      productCols: 2,
      products: [
        {
          id: `p-${Date.now()}`,
          name: "Starter Digital Pack",
          price: "₹499",
          badge: "Featured",
          image: "/bg-images/bg-4.jpg",
          description: "Ready-to-use templates and creative assets.",
          url: "https://codelove.in",
          ctaLabel: "Buy Now",
        },
      ],
    }),
  },
  {
    type: "gallery",
    label: "Image Gallery",
    desc: "Multi-photo showcase grid with captions",
    icon: Images,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "gallery",
      title: "Photo Gallery",
      subtitle: "Recent highlights",
      enabled: true,
      galleryAspect: "landscape",
      images: [
        { id: `g-${Date.now()}-1`, url: "/bg-images/bg-1.webp", caption: "Showcase 1" },
        { id: `g-${Date.now()}-2`, url: "/bg-images/bg-7.jpg", caption: "Showcase 2" },
      ],
    }),
  },
  {
    type: "hero_banner",
    label: "Promo Banner",
    desc: "Highlight banner with cover photo & CTA button",
    icon: Sparkles,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "hero_banner",
      title: "Special Launch",
      enabled: true,
      badge: "New Release",
      heading: "Check out my newest project",
      body: "Limited launch offer or key announcement right on your mini website.",
      bannerImage: "/bg-images/bg-5.jpg",
      ctaLabel: "Explore Now",
      ctaUrl: "https://codelove.in",
    }),
  },
  {
    type: "stats",
    label: "Stats Row",
    desc: "2–3 bold numbers (followers, clients, ratings)",
    icon: TrendingUp,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "stats",
      title: "Highlights",
      enabled: true,
      stats: [
        { id: `st-${Date.now()}-1`, value: "50+", label: "Projects" },
        { id: `st-${Date.now()}-2`, value: "10K+", label: "Followers" },
        { id: `st-${Date.now()}-3`, value: "4.9★", label: "Rating" },
      ],
    }),
  },
  {
    type: "testimonials",
    label: "Testimonials",
    desc: "Customer or audience quotes & reviews",
    icon: MessageSquareHeart,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "testimonials",
      title: "Reviews",
      enabled: true,
      testimonials: [
        {
          id: `ts-${Date.now()}`,
          quote: "Super fast delivery and clean design work. Highly recommended!",
          author: "Arjun K.",
          role: "Founder",
        },
      ],
    }),
  },
  {
    type: "faq",
    label: "FAQ Accordion",
    desc: "Expandable common questions & answers",
    icon: HelpCircle,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "faq",
      title: "Frequently Asked Questions",
      enabled: true,
      faqs: [
        {
          id: `fq-${Date.now()}`,
          question: "How can I book or order?",
          answer: "Tap any WhatsApp or Buy button on this page to get started right away.",
        },
      ],
    }),
  },
  {
    type: "cta_contact",
    label: "Contact & CTA",
    desc: "Direct WhatsApp, Email & booking action card",
    icon: Layers,
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "cta_contact",
      title: "Get in Touch",
      enabled: true,
      heading: "Let's work together",
      body: "Message directly via WhatsApp or email for collaborations & orders.",
      contactWhatsapp: "https://wa.me/919876543210",
      contactEmail: "support@codelove.in",
      contactButtonLabel: "Book a Call",
      contactButtonUrl: "https://codelove.in",
    }),
  },
];

function compressImage(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(reader.result as string);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/webp", 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function SectionsPage() {
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const uploadTargetRef = useRef<{ cb: (url: string) => void } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const sections = data.sections ?? [];

  const triggerUpload = (cb: (url: string) => void) => {
    uploadTargetRef.current = { cb };
    fileInputRef.current?.click();
  };

  const handleFilePicked = async (file?: File) => {
    if (!file || !uploadTargetRef.current) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast("Choose an image under 4MB", "Too large");
      return;
    }
    try {
      const dataUrl = await compressImage(file);
      uploadTargetRef.current.cb(dataUrl);
      showToast("Image added cleanly");
    } catch {
      showToast("Could not process image", "Error");
    }
  };

  const setSections = (next: MiniSiteSection[], msg?: string) => {
    update((prev) => ({ ...prev, sections: next }));
    if (msg) showToast(msg);
  };

  const addSection = (item: (typeof SECTION_CATALOG)[number]) => {
    const created = item.create();
    setSections([...sections, created], `Added ${item.label} section`);
    setExpandedId(created.id);
  };

  const patchSection = (id: string, patch: Partial<MiniSiteSection>) => {
    setSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setSections(copy);
  };

  const deleteSection = (id: string) => {
    setSections(
      sections.filter((s) => s.id !== id),
      "Section removed"
    );
  };

  const sectionsOrder = data.profile.sectionsOrder || "after_links";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            void handleFilePicked(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">MiniSite Sections</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Add story words, products, photo galleries, banners, reviews, FAQs &amp; contact blocks.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-border bg-card p-1 text-xs">
            <button
              type="button"
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, sectionsOrder: "after_links" },
                }))
              }
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors",
                sectionsOrder === "after_links"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              After Links
            </button>
            <button
              type="button"
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, sectionsOrder: "before_links" },
                }))
              }
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors",
                sectionsOrder === "before_links"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Above Links
            </button>
          </div>
        </div>

        {/* Add Section Picker */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Add a New Section</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2">
            {SECTION_CATALOG.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => addSection(item)}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/60 p-3 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
              >
                <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white">
                  <item.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-primary" />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Active Sections List */}
        {sections.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm font-medium">No custom sections yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Click any section type above to add Products, Photos, Words, Banners, or Contact CTA to your mini website.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {sections.map((sec, idx) => {
              const meta = SECTION_CATALOG.find((c) => c.type === sec.type);
              const isOpen = expandedId === sec.id;
              return (
                <Card key={sec.id} className="overflow-hidden">
                  <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : sec.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      {meta && (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                          <meta.icon className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {sec.title || sec.heading || meta?.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {meta?.label} · {sec.enabled ? "Visible" : "Hidden"}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sections.length - 1}
                        title="Move down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => patchSection(sec.id, { enabled: !sec.enabled })}
                        title={sec.enabled ? "Hide section" : "Show section"}
                      >
                        {sec.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSection(sec.id)}
                        title="Delete section"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-4 border-t border-border bg-muted/20 p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label className="mb-1 block text-xs">Section Title</Label>
                          <Input
                            value={sec.title}
                            onChange={(e) => patchSection(sec.id, { title: e.target.value })}
                          />
                        </div>
                        {(sec.type === "products" || sec.type === "gallery") && (
                          <div>
                            <Label className="mb-1 block text-xs">Subtitle</Label>
                            <Input
                              value={sec.subtitle || ""}
                              onChange={(e) => patchSection(sec.id, { subtitle: e.target.value })}
                            />
                          </div>
                        )}
                      </div>

                      {sec.type === "words" && (
                        <div className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <Label className="mb-1 block text-xs">Badge (optional)</Label>
                              <Input
                                value={sec.badge || ""}
                                onChange={(e) => patchSection(sec.id, { badge: e.target.value })}
                                placeholder="Story / About"
                              />
                            </div>
                            <div>
                              <Label className="mb-1 block text-xs">Alignment</Label>
                              <div className="flex gap-2">
                                {(["left", "center"] as const).map((al) => (
                                  <Button
                                    key={al}
                                    type="button"
                                    size="sm"
                                    variant={sec.align === al || (!sec.align && al === "left") ? "primary" : "outline"}
                                    onClick={() => patchSection(sec.id, { align: al })}
                                  >
                                    {al === "left" ? "Left" : "Center"}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div>
                            <Label className="mb-1 block text-xs">Heading</Label>
                            <Input
                              value={sec.heading || ""}
                              onChange={(e) => patchSection(sec.id, { heading: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label className="mb-1 block text-xs">Body Text (Words)</Label>
                            <Textarea
                              rows={4}
                              value={sec.body || ""}
                              onChange={(e) => patchSection(sec.id, { body: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label className="mb-1 block text-xs">Highlight Quote (optional)</Label>
                            <Input
                              value={sec.quote || ""}
                              onChange={(e) => patchSection(sec.id, { quote: e.target.value })}
                            />
                          </div>
                        </div>
                      )}

                      {sec.type === "hero_banner" && (
                        <div className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <Label className="mb-1 block text-xs">Badge</Label>
                              <Input
                                value={sec.badge || ""}
                                onChange={(e) => patchSection(sec.id, { badge: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label className="mb-1 block text-xs">Headline</Label>
                              <Input
                                value={sec.heading || ""}
                                onChange={(e) => patchSection(sec.id, { heading: e.target.value })}
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="mb-1 block text-xs">Description</Label>
                            <Textarea
                              rows={2}
                              value={sec.body || ""}
                              onChange={(e) => patchSection(sec.id, { body: e.target.value })}
                            />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <Label className="mb-1 block text-xs">Banner Image URL or Upload</Label>
                              <div className="flex gap-2">
                                <Input
                                  value={sec.bannerImage || ""}
                                  onChange={(e) => patchSection(sec.id, { bannerImage: e.target.value })}
                                  placeholder="https://... or upload"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => triggerUpload((url) => patchSection(sec.id, { bannerImage: url }))}
                                >
                                  <ImagePlus className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="mb-1 block text-xs">CTA Label</Label>
                                <Input
                                  value={sec.ctaLabel || ""}
                                  onChange={(e) => patchSection(sec.id, { ctaLabel: e.target.value })}
                                />
                              </div>
                              <div>
                                <Label className="mb-1 block text-xs">CTA URL</Label>
                                <Input
                                  value={sec.ctaUrl || ""}
                                  onChange={(e) => patchSection(sec.id, { ctaUrl: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {sec.type === "products" && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Desktop Columns</Label>
                            <div className="flex gap-1.5">
                              {([1, 2, 3] as const).map((cols) => (
                                <Button
                                  key={cols}
                                  type="button"
                                  size="sm"
                                  variant={(sec.productCols || 2) === cols ? "primary" : "outline"}
                                  onClick={() => patchSection(sec.id, { productCols: cols })}
                                >
                                  {cols} Col
                                </Button>
                              ))}
                            </div>
                          </div>
                          {(sec.products || []).map((prod, pi) => {
                            const patchProd = (p: Partial<ProductCardItem>) => {
                              const next = [...(sec.products || [])];
                              next[pi] = { ...prod, ...p };
                              patchSection(sec.id, { products: next });
                            };
                            return (
                              <div key={prod.id} className="space-y-2.5 rounded-xl border border-border bg-background p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold">Product #{pi + 1}</span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      patchSection(sec.id, {
                                        products: (sec.products || []).filter((_, j) => j !== pi),
                                      })
                                    }
                                  >
                                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                  </Button>
                                </div>
                                <div className="grid gap-2 sm:grid-cols-3">
                                  <Input
                                    placeholder="Product name"
                                    value={prod.name}
                                    onChange={(e) => patchProd({ name: e.target.value })}
                                  />
                                  <Input
                                    placeholder="Price (e.g. ₹499)"
                                    value={prod.price}
                                    onChange={(e) => patchProd({ price: e.target.value })}
                                  />
                                  <Input
                                    placeholder="Badge (optional)"
                                    value={prod.badge || ""}
                                    onChange={(e) => patchProd({ badge: e.target.value })}
                                  />
                                </div>
                                <Input
                                  placeholder="Short description"
                                  value={prod.description || ""}
                                  onChange={(e) => patchProd({ description: e.target.value })}
                                />
                                <div className="grid gap-2 sm:grid-cols-3">
                                  <div className="flex gap-1.5 sm:col-span-2">
                                    <Input
                                      placeholder="Image URL or upload"
                                      value={prod.image || ""}
                                      onChange={(e) => patchProd({ image: e.target.value })}
                                    />
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() => triggerUpload((url) => patchProd({ image: url }))}
                                    >
                                      <ImagePlus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  <Input
                                    placeholder="Button label (Buy Now)"
                                    value={prod.ctaLabel || ""}
                                    onChange={(e) => patchProd({ ctaLabel: e.target.value })}
                                  />
                                </div>
                                <Input
                                  placeholder="Buy / Product URL"
                                  value={prod.url}
                                  onChange={(e) => patchProd({ url: e.target.value })}
                                />
                              </div>
                            );
                          })}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              patchSection(sec.id, {
                                products: [
                                  ...(sec.products || []),
                                  {
                                    id: `p-${Date.now()}`,
                                    name: "New Product",
                                    price: "₹299",
                                    image: "/bg-images/bg-7.jpg",
                                    description: "Product details here.",
                                    url: "https://codelove.in",
                                    ctaLabel: "Buy Now",
                                  },
                                ],
                              })
                            }
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Product
                          </Button>
                        </div>
                      )}

                      {sec.type === "gallery" && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Photo Aspect</Label>
                            <div className="flex gap-1.5">
                              {(["square", "landscape", "portrait"] as const).map((asp) => (
                                <Button
                                  key={asp}
                                  type="button"
                                  size="sm"
                                  variant={(sec.galleryAspect || "landscape") === asp ? "primary" : "outline"}
                                  onClick={() => patchSection(sec.id, { galleryAspect: asp })}
                                >
                                  {asp}
                                </Button>
                              ))}
                            </div>
                          </div>
                          {(sec.images || []).map((img, gi) => (
                            <div key={img.id} className="flex items-center gap-2">
                              <Input
                                placeholder="Image URL"
                                value={img.url}
                                onChange={(e) => {
                                  const next = [...(sec.images || [])];
                                  next[gi] = { ...img, url: e.target.value };
                                  patchSection(sec.id, { images: next });
                                }}
                              />
                              <Input
                                placeholder="Caption"
                                value={img.caption || ""}
                                onChange={(e) => {
                                  const next = [...(sec.images || [])];
                                  next[gi] = { ...img, caption: e.target.value };
                                  patchSection(sec.id, { images: next });
                                }}
                              />
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() =>
                                  patchSection(sec.id, {
                                    images: (sec.images || []).filter((_, j) => j !== gi),
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          ))}
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                triggerUpload((url) =>
                                  patchSection(sec.id, {
                                    images: [
                                      ...(sec.images || []),
                                      { id: `g-${Date.now()}`, url, caption: "" },
                                    ],
                                  })
                                )
                              }
                            >
                              <ImagePlus className="mr-1.5 h-3.5 w-3.5" /> Upload Photo
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                patchSection(sec.id, {
                                  images: [
                                    ...(sec.images || []),
                                    { id: `g-${Date.now()}`, url: "/bg-images/bg-1.webp", caption: "New Photo" },
                                  ],
                                })
                              }
                            >
                              <Plus className="mr-1.5 h-3.5 w-3.5" /> Add via URL
                            </Button>
                          </div>
                        </div>
                      )}

                      {sec.type === "stats" && (
                        <div className="space-y-2">
                          {(sec.stats || []).map((st, si) => (
                            <div key={st.id} className="flex items-center gap-2">
                              <Input
                                placeholder="Value (e.g. 50+)"
                                value={st.value}
                                onChange={(e) => {
                                  const next = [...(sec.stats || [])];
                                  next[si] = { ...st, value: e.target.value };
                                  patchSection(sec.id, { stats: next });
                                }}
                              />
                              <Input
                                placeholder="Label (e.g. Projects)"
                                value={st.label}
                                onChange={(e) => {
                                  const next = [...(sec.stats || [])];
                                  next[si] = { ...st, label: e.target.value };
                                  patchSection(sec.id, { stats: next });
                                }}
                              />
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() =>
                                  patchSection(sec.id, {
                                    stats: (sec.stats || []).filter((_, j) => j !== si),
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              patchSection(sec.id, {
                                stats: [...(sec.stats || []), { id: `st-${Date.now()}`, value: "100%", label: "Satisfaction" }],
                              })
                            }
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Stat
                          </Button>
                        </div>
                      )}

                      {sec.type === "testimonials" && (
                        <div className="space-y-3">
                          {(sec.testimonials || []).map((ts, ti) => (
                            <div key={ts.id} className="space-y-2 rounded-xl border border-border bg-background p-3">
                              <Textarea
                                rows={2}
                                placeholder="Quote"
                                value={ts.quote}
                                onChange={(e) => {
                                  const next = [...(sec.testimonials || [])];
                                  next[ti] = { ...ts, quote: e.target.value };
                                  patchSection(sec.id, { testimonials: next });
                                }}
                              />
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Author"
                                  value={ts.author}
                                  onChange={(e) => {
                                    const next = [...(sec.testimonials || [])];
                                    next[ti] = { ...ts, author: e.target.value };
                                    patchSection(sec.id, { testimonials: next });
                                  }}
                                />
                                <Input
                                  placeholder="Role"
                                  value={ts.role || ""}
                                  onChange={(e) => {
                                    const next = [...(sec.testimonials || [])];
                                    next[ti] = { ...ts, role: e.target.value };
                                    patchSection(sec.id, { testimonials: next });
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() =>
                                    patchSection(sec.id, {
                                      testimonials: (sec.testimonials || []).filter((_, j) => j !== ti),
                                    })
                                  }
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          ))}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              patchSection(sec.id, {
                                testimonials: [
                                  ...(sec.testimonials || []),
                                  { id: `ts-${Date.now()}`, quote: "Great experience!", author: "Client", role: "Creator" },
                                ],
                              })
                            }
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Testimonial
                          </Button>
                        </div>
                      )}

                      {sec.type === "faq" && (
                        <div className="space-y-3">
                          {(sec.faqs || []).map((fq, fi) => (
                            <div key={fq.id} className="space-y-2 rounded-xl border border-border bg-background p-3">
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Question"
                                  value={fq.question}
                                  onChange={(e) => {
                                    const next = [...(sec.faqs || [])];
                                    next[fi] = { ...fq, question: e.target.value };
                                    patchSection(sec.id, { faqs: next });
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() =>
                                    patchSection(sec.id, {
                                      faqs: (sec.faqs || []).filter((_, j) => j !== fi),
                                    })
                                  }
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                              <Textarea
                                rows={2}
                                placeholder="Answer"
                                value={fq.answer}
                                onChange={(e) => {
                                  const next = [...(sec.faqs || [])];
                                  next[fi] = { ...fq, answer: e.target.value };
                                  patchSection(sec.id, { faqs: next });
                                }}
                              />
                            </div>
                          ))}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              patchSection(sec.id, {
                                faqs: [...(sec.faqs || []), { id: `fq-${Date.now()}`, question: "Question?", answer: "Answer here." }],
                              })
                            }
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Question
                          </Button>
                        </div>
                      )}

                      {sec.type === "cta_contact" && (
                        <div className="space-y-3">
                          <Input
                            placeholder="Heading"
                            value={sec.heading || ""}
                            onChange={(e) => patchSection(sec.id, { heading: e.target.value })}
                          />
                          <Textarea
                            rows={2}
                            placeholder="Message"
                            value={sec.body || ""}
                            onChange={(e) => patchSection(sec.id, { body: e.target.value })}
                          />
                          <div className="grid gap-2 sm:grid-cols-2">
                            <Input
                              placeholder="WhatsApp URL (https://wa.me/91...)"
                              value={sec.contactWhatsapp || ""}
                              onChange={(e) => patchSection(sec.id, { contactWhatsapp: e.target.value })}
                            />
                            <Input
                              placeholder="Email address"
                              value={sec.contactEmail || ""}
                              onChange={(e) => patchSection(sec.id, { contactEmail: e.target.value })}
                            />
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <Input
                              placeholder="Extra Button Label"
                              value={sec.contactButtonLabel || ""}
                              onChange={(e) => patchSection(sec.id, { contactButtonLabel: e.target.value })}
                            />
                            <Input
                              placeholder="Extra Button URL"
                              value={sec.contactButtonUrl || ""}
                              onChange={(e) => patchSection(sec.id, { contactButtonUrl: e.target.value })}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <PreviewFrame data={data} />
    </div>
  );
}
