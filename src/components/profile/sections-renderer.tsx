"use client";

import { ArrowUpRight, ChevronDown, Mail, MessageCircle, Quote, ShoppingBag } from "lucide-react";
import { withProtocol } from "@/lib/utils";
import type { MiniSiteSection } from "@/lib/types";

interface SectionsRendererProps {
  sections: MiniSiteSection[];
  accent: string;
  textColor: string;
  mutedColor: string;
  cardBg: string;
  cardBorder: string;
  btnBg: string;
  btnText: string;
  btnBorder: string;
  radius: string;
  headingFont: string;
  isLightTheme: boolean;
  isPreviewDesktop: boolean;
  allowDesktop: boolean;
  target?: string;
  onItemClick: (id: string) => void;
}

export function SectionsRenderer({
  sections,
  accent,
  textColor,
  mutedColor,
  cardBg,
  cardBorder,
  btnBg,
  btnText,
  btnBorder,
  radius,
  headingFont,
  isLightTheme,
  isPreviewDesktop,
  allowDesktop,
  target,
  onItemClick,
}: SectionsRendererProps) {
  const visibleSections = sections.filter((s) => s.enabled !== false);
  if (!visibleSections.length) return null;

  const d = (deskCls: string, lgCls: string) =>
    !allowDesktop ? "" : isPreviewDesktop ? deskCls : lgCls;

  const accentContrast = (() => {
    const m = accent.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return "#ffffff";
    let h = m[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.58 ? "#111111" : "#ffffff";
  })();

  const panelStyle: React.CSSProperties = {
    background: cardBg,
    border: cardBorder,
    borderRadius: radius === "9999px" ? "24px" : radius,
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
  };

  return (
    <div className="mt-8 flex w-full flex-col gap-6">
      {visibleSections.map((sec) => {
        const headerBlock = (sec.title || sec.subtitle) && sec.type !== "words" && sec.type !== "hero_banner" && sec.type !== "cta_contact" ? (
          <div className="mb-3 text-left">
            {sec.title && (
              <h2
                className="text-base font-bold tracking-tight"
                style={{ fontFamily: headingFont, color: textColor }}
              >
                {sec.title}
              </h2>
            )}
            {sec.subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: mutedColor }}>
                {sec.subtitle}
              </p>
            )}
          </div>
        ) : null;

        if (sec.type === "words") {
          const isCenter = sec.align === "center";
          return (
            <section
              key={sec.id}
              id={`sec-${sec.id}`}
              className={`scroll-mt-24 p-5 ${isCenter ? "text-center" : "text-left"}`}
              style={panelStyle}
            >
              {sec.badge && (
                <span
                  className="mb-2.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: accent, color: accentContrast }}
                >
                  {sec.badge}
                </span>
              )}
              {(sec.heading || sec.title) && (
                <h2
                  className="text-lg font-bold leading-snug tracking-tight"
                  style={{ fontFamily: headingFont, color: textColor }}
                >
                  {sec.heading || sec.title}
                </h2>
              )}
              {sec.body && (
                <p
                  className="mt-2 whitespace-pre-line text-sm leading-relaxed opacity-90"
                  style={{ color: textColor }}
                >
                  {sec.body}
                </p>
              )}
              {sec.quote && (
                <blockquote
                  className={`mt-3.5 border-l-2 py-1 pl-3 text-xs italic opacity-85 ${
                    isCenter ? "mx-auto max-w-md text-left" : ""
                  }`}
                  style={{ borderColor: accent, color: mutedColor }}
                >
                  {sec.quote}
                </blockquote>
              )}
            </section>
          );
        }

        if (sec.type === "hero_banner") {
          return (
            <section
              key={sec.id}
              id={`sec-${sec.id}`}
              className="relative scroll-mt-24 overflow-hidden p-5 sm:p-6"
              style={panelStyle}
            >
              {sec.bannerImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sec.bannerImage}
                  alt={sec.heading || sec.title || "Banner"}
                  className="mb-4 h-36 w-full rounded-xl object-cover"
                />
              )}
              {sec.badge && (
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: accent, color: accentContrast }}
                >
                  {sec.badge}
                </span>
              )}
              <h2
                className="mt-2 text-xl font-bold leading-tight tracking-tight"
                style={{ fontFamily: headingFont, color: textColor }}
              >
                {sec.heading || sec.title}
              </h2>
              {sec.body && (
                <p className="mt-1.5 text-sm leading-relaxed opacity-85" style={{ color: textColor }}>
                  {sec.body}
                </p>
              )}
              {sec.ctaUrl && (
                <a
                  href={withProtocol(sec.ctaUrl)}
                  target={target}
                  rel="noopener noreferrer"
                  onClick={() => onItemClick(sec.id)}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5"
                  style={{
                    background: accent,
                    color: accentContrast,
                    borderRadius: radius,
                  }}
                >
                  {sec.ctaLabel || "Learn More"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </section>
          );
        }

        if (sec.type === "stats" && sec.stats?.length) {
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
              {headerBlock}
              <div
                className={`grid gap-2.5 ${
                  sec.stats.length >= 3
                    ? "grid-cols-3"
                    : sec.stats.length === 2
                      ? "grid-cols-2"
                      : "grid-cols-1"
                }`}
              >
                {sec.stats.map((st) => (
                  <div key={st.id} className="p-3.5 text-center" style={panelStyle}>
                    <p
                      className="text-xl font-bold tracking-tight"
                      style={{ color: accent, fontFamily: headingFont }}
                    >
                      {st.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium" style={{ color: mutedColor }}>
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === "products" && sec.products?.length) {
          const colsCls =
            sec.productCols === 1
              ? "grid-cols-1"
              : sec.productCols === 3
                ? `grid-cols-2 ${d("grid-cols-3", "lg:grid-cols-3")}`
                : "grid-cols-2";
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
              {headerBlock}
              <div className={`grid gap-3 ${colsCls}`}>
                {sec.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col overflow-hidden"
                    style={panelStyle}
                  >
                    {prod.image && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                        {prod.badge && (
                          <span
                            className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                            style={{ background: accent, color: accentContrast }}
                          >
                            {prod.badge}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-3.5 text-left">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            className="text-sm font-bold leading-snug"
                            style={{ color: textColor }}
                          >
                            {prod.name}
                          </h3>
                          {prod.price && (
                            <span
                              className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold"
                              style={{
                                background: isLightTheme ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.12)",
                                color: accent,
                              }}
                            >
                              {prod.price}
                            </span>
                          )}
                        </div>
                        {prod.description && (
                          <p
                            className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-80"
                            style={{ color: mutedColor }}
                          >
                            {prod.description}
                          </p>
                        )}
                      </div>
                      {prod.url && (
                        <a
                          href={withProtocol(prod.url)}
                          target={target}
                          rel="noopener noreferrer"
                          onClick={() => onItemClick(prod.id)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5"
                          style={{
                            background: btnBg,
                            color: btnText,
                            border: btnBorder,
                            borderRadius: radius,
                          }}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {prod.ctaLabel || "View Product"}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === "gallery" && sec.images?.length) {
          const aspectCls =
            sec.galleryAspect === "portrait"
              ? "aspect-[3/4]"
              : sec.galleryAspect === "landscape"
                ? "aspect-video"
                : "aspect-square";
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
              {headerBlock}
              <div className={`grid grid-cols-2 gap-2.5 ${d("grid-cols-3", "lg:grid-cols-3")}`}>
                {sec.images.map((img) => (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden"
                    style={panelStyle}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.caption || sec.title || "Gallery image"}
                      className={`${aspectCls} w-full object-cover transition-transform duration-300 group-hover:scale-105`}
                    />
                    {img.caption && (
                      <div className="bg-black/65 px-2.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
                        <p className="truncate">{img.caption}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === "testimonials" && sec.testimonials?.length) {
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
              {headerBlock}
              <div className={`grid gap-3 ${d("grid-cols-2", "lg:grid-cols-2")}`}>
                {sec.testimonials.map((t) => (
                  <div key={t.id} className="p-4 text-left" style={panelStyle}>
                    <Quote className="mb-2 h-4 w-4 opacity-70" style={{ color: accent }} />
                    <p className="text-xs leading-relaxed opacity-90" style={{ color: textColor }}>
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <p className="mt-2.5 text-xs font-bold" style={{ color: textColor }}>
                      {t.author}
                      {t.role && (
                        <span className="ml-1.5 font-normal opacity-75" style={{ color: mutedColor }}>
                          · {t.role}
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === "faq" && sec.faqs?.length) {
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
              {headerBlock}
              <div className="flex flex-col gap-2">
                {sec.faqs.map((fq) => (
                  <details
                    key={fq.id}
                    className="group p-3.5 text-left"
                    style={panelStyle}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">
                      <span style={{ color: textColor }}>{fq.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 opacity-60 transition-transform group-open:rotate-180" />
                    </summary>
                    <p
                      className="mt-2 whitespace-pre-line text-xs leading-relaxed opacity-85"
                      style={{ color: mutedColor }}
                    >
                      {fq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === "cta_contact") {
          return (
            <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24 p-5 text-center" style={panelStyle}>
              <h2
                className="text-lg font-bold tracking-tight"
                style={{ fontFamily: headingFont, color: textColor }}
              >
                {sec.heading || sec.title}
              </h2>
              {sec.body && (
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed opacity-85" style={{ color: mutedColor }}>
                  {sec.body}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {sec.contactWhatsapp && (
                  <a
                    href={withProtocol(sec.contactWhatsapp)}
                    target={target}
                    rel="noopener noreferrer"
                    onClick={() => onItemClick(`${sec.id}-wa`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5"
                    style={{ background: accent, color: accentContrast, borderRadius: radius }}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
                {sec.contactEmail && (
                  <a
                    href={`mailto:${sec.contactEmail}`}
                    onClick={() => onItemClick(`${sec.id}-mail`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5"
                    style={{ background: btnBg, color: btnText, border: btnBorder, borderRadius: radius }}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                )}
                {sec.contactButtonUrl && (
                  <a
                    href={withProtocol(sec.contactButtonUrl)}
                    target={target}
                    rel="noopener noreferrer"
                    onClick={() => onItemClick(`${sec.id}-btn`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5"
                    style={{ background: btnBg, color: btnText, border: btnBorder, borderRadius: radius }}
                  >
                    {sec.contactButtonLabel || "Open Link"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
