import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  summary,
  skillGroups,
  softSkills,
  languages,
  interests,
} from "@/data/resume-data";
import profile from "@/assets/Profile.png";
import { CountUp, Reveal, Section, SectionHeader, Spotlight } from "@/components/fx";

const stats = [
  { to: 4, suffix: "+", label: "years shipping web, mobile & backend products" },
  { to: 49, label: "service integrations built for an AI workspace" },
  { to: 100, prefix: "~", label: "bookings a month on a platform I run solo" },
  { to: 4, label: "person team led at Dissau" },
];

const tabs = [
  ...skillGroups,
  { title: "Soft Skills", items: softSkills },
];

function SkillsExplorer() {
  const [active, setActive] = useState(0);
  const group = tabs[active];

  return (
    <Spotlight id="skills" className="p-4 sm:p-6">
      <div className="grid gap-6 md:grid-cols-[270px_minmax(0,1fr)]">
        <div
          role="tablist"
          aria-label="Skill groups"
          className="-mx-1 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-col md:overflow-visible md:pb-0"
        >
          {tabs.map((t, i) => (
            <button
              key={t.title}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn(
                "relative shrink-0 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer",
                i === active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {i === active && (
                <motion.span
                  layoutId="skill-tab"
                  className="absolute inset-0 -z-10 rounded-md bg-accent"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span className="flex items-center gap-2 whitespace-nowrap">
                {t.highlight && <Sparkles className="h-[18px] w-[18px] shrink-0 text-primary" />}
                {t.title}
                <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  {t.items.length}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="min-h-[140px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={group.title}
              role="tabpanel"
              className="flex flex-wrap content-start gap-2"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: { opacity: 0, transition: { duration: 0.15 } },
                show: { opacity: 1, transition: { staggerChildren: 0.035 } },
              }}
            >
              {group.items.map((s) => (
                <motion.span
                  key={s}
                  variants={{
                    hidden: { opacity: 0, y: 8, scale: 0.95 },
                    show: { opacity: 1, y: 0, scale: 1 },
                  }}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm transition-colors",
                    group.highlight
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "bg-secondary/40 hover:border-primary/40",
                  )}
                >
                  {s}
                </motion.span>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Spotlight>
  );
}

export default function AboutSection() {
  return (
    <Section id="about">
      <div className="container mx-auto px-4 max-w-6xl space-y-10">
        <SectionHeader kicker="About" title="Building products end to end" />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
          <Reveal className="col-span-2 lg:col-span-4 lg:row-span-2">
            <Spotlight className="group h-72 overflow-hidden sm:h-96 lg:h-full">
              <img
                src={profile}
                alt="Samuel Satizabal"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-4">
                <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  Cali, Colombia
                </p>
              </div>
            </Spotlight>
          </Reveal>

          <Reveal delay={0.05} className="col-span-2 lg:col-span-8">
            <Spotlight className="h-full space-y-4 p-6">
              <p className="leading-relaxed text-muted-foreground">{summary}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Languages", languages],
                  ["Off the clock", interests],
                ].map(([label, list]) => (
                  <div key={label} className="space-y-2">
                    <p className="font-mono text-xs uppercase tracking-widest text-primary">
                      {label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {list.map((item) => (
                        <span
                          key={item}
                          className="rounded-md border px-2.5 py-1 text-sm text-muted-foreground"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Spotlight>
          </Reveal>

          {stats.map((s, i) => (
            <Reveal key={s.label} delay={0.1 + i * 0.05} className="col-span-1 lg:col-span-2">
              <Spotlight className="flex h-full flex-col justify-between gap-3 p-4">
                <span className="text-3xl font-bold text-primary sm:text-4xl">
                  <CountUp to={s.to} prefix={s.prefix} suffix={s.suffix} />
                </span>
                <span className="text-xs leading-snug text-muted-foreground">
                  {s.label}
                </span>
              </Spotlight>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <SkillsExplorer />
        </Reveal>
      </div>
    </Section>
  );
}
