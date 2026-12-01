import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { experiences } from "@/data/resume-data";
import {
  GridBackdrop,
  Reveal,
  Section,
  SectionHeader,
  Spotlight,
  slug,
} from "@/components/fx";

const VISIBLE_BULLETS = 3;
const items = experiences.map((e) => ({ ...e, id: `exp-${slug(e.company)}` }));

function ExperienceCard({ exp, active }) {
  const [open, setOpen] = useState(false);
  const extra = exp.bullets.length - VISIBLE_BULLETS;

  return (
    <div className="relative pl-9 sm:pl-12">
      <span
        className={cn(
          "absolute left-[5px] top-7 h-3.5 w-3.5 rounded-full border-2 border-primary bg-background transition-colors duration-300 sm:left-[13px]",
          active && "bg-primary shadow-[0_0_0_6px_hsl(var(--primary)/0.15)]",
        )}
      />
      <Spotlight id={exp.id} className="p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div>
            <h3 className="text-lg font-semibold">{exp.position}</h3>
            <p className="font-medium text-primary">{exp.company}</p>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {exp.current && (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                Current
              </span>
            )}
            <span className="whitespace-nowrap">{exp.date}</span>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {exp.bullets.slice(0, VISIBLE_BULLETS).map((b) => (
            <Bullet key={b}>{b}</Bullet>
          ))}
        </ul>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              key="more"
              className="space-y-2 overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {exp.bullets.slice(VISIBLE_BULLETS).map((b, i) => (
                <Bullet key={b} className={i === 0 ? "pt-2" : undefined}>
                  {b}
                </Bullet>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        {extra > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary transition-opacity hover:opacity-70 cursor-pointer"
          >
            {open ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            {open ? "Show less" : `Show ${extra} more`}
          </button>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {exp.stack.map((s) => (
            <span
              key={s}
              className="rounded border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
            >
              {s}
            </span>
          ))}
        </div>
      </Spotlight>
    </div>
  );
}

function Bullet({ className, children }) {
  return (
    <li className={cn("flex gap-3 leading-relaxed text-muted-foreground", className)}>
      <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
      <span>{children}</span>
    </li>
  );
}

export default function ExperienceSection({ onJump }) {
  const [activeId, setActiveId] = useState(items[0].id);
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 60%", "end 60%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const header = (
    <SectionHeader
      kicker="Experience"
      title="Where I've shipped"
      description="From sole developer of a live booking platform to leading a team."
    />
  );

  return (
    <Section id="experience">
      <GridBackdrop />
      <div className="container relative mx-auto max-w-6xl px-4">
        <div className="mb-10 lg:hidden">{header}</div>

        <div className="grid gap-12 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-8">
              {header}
              <nav aria-label="Companies" className="space-y-0.5">
                {items.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onJump(e.id)}
                    className={cn(
                      "relative flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                      activeId === e.id
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {activeId === e.id && (
                      <motion.span
                        layoutId="exp-index"
                        className="absolute inset-0 -z-10 rounded-md bg-accent"
                        transition={{ type: "spring", stiffness: 400, damping: 36 }}
                      />
                    )}
                    <span
                      className={cn(
                        "truncate font-medium transition-colors",
                        activeId === e.id && "text-primary",
                      )}
                    >
                      {e.company}
                    </span>
                    <span className="shrink-0 font-mono text-xs">
                      {e.date.split(" - ")[0].split(" ")[1]}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <div ref={listRef} className="relative space-y-6">
            <div className="absolute bottom-0 left-[11px] top-0 w-px bg-border sm:left-[19px]">
              <motion.div
                className="h-full w-full origin-top bg-primary"
                style={{ scaleY: progress }}
              />
            </div>
            {items.map((exp, i) => (
              <Reveal key={exp.id} delay={Math.min(i, 2) * 0.05}>
                <ExperienceCard exp={exp} active={activeId === exp.id} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
