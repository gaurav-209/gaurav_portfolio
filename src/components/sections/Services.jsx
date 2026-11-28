"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, LayoutDashboard, MonitorSmartphone, RefreshCw, Server } from "lucide-react";
import { services } from "@/data/services";
import { projects } from "@/data/projects";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { smoothScrollTo } from "@/lib/scroll";

const icons = { "web-apps": LayoutDashboard, "desktop-apps": MonitorSmartphone, websites: Globe, apis: Server, redesign: RefreshCw };
const nameOf = Object.fromEntries(projects.map((p) => [p.slug, p.name]));
const num = (i) => String(i + 1).padStart(2, "0");

// Jump to the contact form with this service's topic already picked (Contact listens for the event).
const startWith = (topic) => {
  window.dispatchEvent(new CustomEvent("contact:topic", { detail: topic }));
  smoothScrollTo(document.getElementById("contact"));
};

// What a service says: summary, points, proof projects and the "start" button.
function Details({ s, interactive = true }) {
  const tab = interactive ? undefined : -1;
  return (
    <>
      <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-muted)] lg:mt-2 lg:text-base">{s.summary}</p>
      {/* points hidden on short phone screens so the open card fits (the summary covers it) */}
      <ul className="mt-3 space-y-1 text-[14px] lg:mt-4 lg:space-y-1.5 lg:text-[15px] max-lg:[@media(max-height:720px)]:hidden">
        {s.points.map((pt) => (
          <li key={pt} className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" aria-hidden />
            {pt}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-3 lg:pt-5">
        {/* label hidden on short phone screens to keep the card within the screen */}
        <p className="ui-eyebrow ui-eyebrow-muted mb-2 max-lg:[@media(max-height:780px)]:hidden">See it in</p>
        <div className="flex flex-wrap gap-2">
          {s.proof.map((slug) => (
            <Link
              key={slug}
              href={`/projects/${slug}`}
              tabIndex={tab}
              className="ui-chip"
            >
              {nameOf[slug]} <ArrowUpRight size={12} aria-hidden />
            </Link>
          ))}
        </div>
        <button
          type="button"
          tabIndex={tab}
          onClick={() => startWith(s.topic)}
          className="ui-btn ui-btn-sm btn-primary group/btn mt-3 lg:mt-5"
        >
          Start a project like this
          <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" aria-hidden />
        </button>
      </div>
    </>
  );
}

// One design on every screen: expanding panels, side by side on desktop and stacked on phones/tablets.
// The section pins while you scroll through it and the open panel follows the scroll position: each panel
// gets its own stretch of scrolling, then the page carries on. Scrolling itself is never intercepted, so a
// mouse wheel, trackpad, touch screen or keyboard all behave exactly as they do on the rest of the page.
const PANEL_SCROLL = 35; // svh of scrolling per panel

// Where the track starts on the page and how much scrolling each panel gets (read from the layout).
const metricsOf = (track, n) => ({
  top: track.getBoundingClientRect().top + window.scrollY,
  step: (track.offsetHeight - track.firstElementChild.offsetHeight) / n,
});

function Panels() {
  const [open, setOpen] = useState(0);
  const trackRef = useRef(null);
  const n = services.length;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, step } = metricsOf(trackRef.current, n);
      const i = Math.min(Math.max(Math.floor((window.scrollY - top) / step), 0), n - 1);
      setOpen((prev) => (prev === i ? prev : i));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [n]);

  // Clicking (or tabbing to) a closed panel glides to the middle of its stretch.
  const goTo = (i) => {
    const { top, step } = metricsOf(trackRef.current, n);
    const y = top + (i + 0.5) * step;
    if (window.lenis) window.lenis.scrollTo(y, { duration: 0.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} style={{ height: `calc(100svh + ${n * PANEL_SCROLL}svh)` }}>
      <div className="sticky top-0 flex h-[100svh] items-center pb-3 pt-[4.75rem] lg:pb-0 lg:pt-0">
        <Reveal className="h-full w-full lg:h-auto">
          <ul className="flex h-full w-full flex-col gap-2 lg:h-[29rem] lg:flex-row lg:gap-4">
            {services.map((s, i) => {
              const Icon = icons[s.id];
              const isOpen = open === i;
              return (
                <li
                  key={s.id}
                  className={`relative min-h-0 overflow-hidden rounded-[var(--radius-card)] border transition-[flex-grow,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(.22,.8,.3,1)] basis-12 lg:basis-0 ${
                    isOpen
                      ? "grow lg:grow-[5] border-[var(--color-accent)]/40 bg-[var(--color-base-100)] shadow-[var(--shadow-accent)]"
                      : "grow-0 lg:grow cursor-pointer border-[var(--line)] bg-[var(--color-base-100)]/60 hover:border-[var(--color-accent)]/40"
                  }`}
                >
                  {/* Slim state: a row on phones, a tall column with the title running up on desktop */}
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    onFocus={() => open !== i && goTo(i)}
                    aria-expanded={isOpen}
                    aria-controls={`service-${s.id}`}
                    className={`absolute inset-x-0 top-0 flex h-12 items-center gap-3 px-4 text-left transition-opacity duration-300 lg:inset-0 lg:h-auto lg:flex-col lg:justify-between lg:px-0 lg:py-8 ${
                      isOpen ? "pointer-events-none opacity-0" : "opacity-100"
                    }`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--radius-inner)] bg-[var(--color-accent)]/10 text-accent-ink lg:h-12 lg:w-12">
                      <Icon size={20} aria-hidden />
                    </span>
                    <span className="font-heading text-lg font-semibold tracking-tight lg:rotate-180 lg:whitespace-nowrap lg:text-xl lg:[writing-mode:vertical-rl]">
                      {s.title}
                    </span>
                    <span className="ml-auto font-mono text-sm text-[var(--text-muted)] lg:ml-0">{num(i)}</span>
                  </button>

                  {/* Open state: the full card */}
                  <div
                    id={`service-${s.id}`}
                    inert={!isOpen}
                    className={`flex h-full flex-col p-4 transition-opacity sm:p-5 lg:min-w-[26rem] lg:p-8 ${isOpen ? "opacity-100 duration-300 delay-100" : "opacity-0 duration-150"}`}
                  >
                    <div className="flex items-start justify-between max-lg:[@media(max-height:720px)]:hidden">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--color-accent)] text-white lg:h-12 lg:w-12">
                        <Icon size={22} aria-hidden />
                      </span>
                      <span className="font-mono text-sm text-[var(--text-muted)]">
                        {num(i)} / {num(n - 1)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-xl font-semibold tracking-tight sm:text-2xl lg:mt-6 lg:text-3xl">{s.title}</h3>
                    <Details s={s} interactive={isOpen} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}

export default function Services() {
  return (
    <section className="section-pad overflow-clip" id="services" aria-labelledby="services-heading">
      <div className="container-wide">
        <SectionHeading
          id="services-heading"
          lead="How I Can"
          accent="Help"
          subtitle="From first idea to a shipped product. Here's what you can bring to me, with the work that shows it."
        />
        <Panels />
      </div>
    </section>
  );
}
