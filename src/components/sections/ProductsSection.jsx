import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { apps } from "@/data/resume-data";
import {
  BrowserFrame,
  Reveal,
  Section,
  SectionHeader,
  Spotlight,
} from "@/components/fx";
import diptravelAgentsImg from "@/assets/apps/diptravel-agents.png";
import lailaImg from "@/assets/apps/laila.png";
import teachlyImg from "@/assets/apps/teachly.png";
import digisigncolImg from "@/assets/apps/digisigncol.png";
import noctaImg from "@/assets/apps/nocta.png";
import emcaliImg from "@/assets/apps/emcali.png";

const images = {
  "diptravel-agents": diptravelAgentsImg,
  laila: lailaImg,
  teachly: teachlyImg,
  digisigncol: digisigncolImg,
  nocta: noctaImg,
  emcali: emcaliImg,
};

const ALL = "All";
const companies = [ALL, ...new Set(apps.map((a) => a.context))];
const countFor = (c) =>
  c === ALL ? apps.length : apps.filter((a) => a.context === c).length;
const host = (url) => new URL(url).host.replace(/^www\./, "");

export default function ProductsSection() {
  const [filter, setFilter] = useState(ALL);

  return (
    <Section id="apps">
      <div className="container mx-auto max-w-6xl space-y-10 px-4">
        <div className="flex flex-col gap-6">
          <SectionHeader
            kicker="Products"
            title="Live products I've worked on"
            description="Apps and platforms shipped with the companies and clients I've worked with."
          />
          <div
            role="group"
            aria-label="Filter by company"
            className="-mx-1 flex gap-2 overflow-x-auto pb-1 sm:mx-0 sm:flex-wrap sm:pb-0"
          >
            {companies.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={cn(
                  "relative shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors cursor-pointer",
                  filter === c
                    ? "border-primary/50 text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {filter === c && (
                  <motion.span
                    layoutId="product-filter"
                    className="absolute inset-0 -z-10 rounded-full bg-primary/15"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                {c}
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  {countFor(c)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a, i) => {
            const dimmed = filter !== ALL && a.context !== filter;
            return (
              <Reveal key={a.name} delay={(i % 3) * 0.06}>
                <motion.div
                  className="h-full"
                  animate={{
                    opacity: dimmed ? 0.25 : 1,
                    scale: dimmed ? 0.97 : 1,
                    filter: dimmed ? "grayscale(1)" : "grayscale(0)",
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <Spotlight
                    id={`app-${a.image}`}
                    className="group flex h-full flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1"
                  >
                    <BrowserFrame url={host(a.link)}>
                      <a
                        href={a.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={dimmed ? -1 : undefined}
                        className="block overflow-hidden"
                      >
                        <img
                          src={images[a.image]}
                          alt={`${a.name} screenshot`}
                          loading="lazy"
                          className="h-44 w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </a>
                    </BrowserFrame>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold">{a.name}</h3>
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                          {a.context}
                        </span>
                      </div>
                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                        {a.description}
                      </p>
                      <a
                        href={a.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-fit font-mono text-xs uppercase tracking-wider text-primary underline-offset-4 hover:underline"
                      >
                        Visit {host(a.link)}
                      </a>
                    </div>
                  </Spotlight>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
