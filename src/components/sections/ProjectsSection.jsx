import { Github } from "lucide-react";
import { cn } from "@/lib/utils";
import { projects } from "@/data/resume-data";
import { Button } from "@/components/ui/button";
import {
  BrowserFrame,
  Reveal,
  Section,
  SectionHeader,
  Spotlight,
} from "@/components/fx";
import sqlVisualizerImg from "@/assets/projects/sql-visualizer.webp";
import charakasImg from "@/assets/projects/charakas.png";
import umlClassDesignerImg from "@/assets/projects/uml-class-designer.png";

const images = {
  "sql-visualizer": sqlVisualizerImg,
  charakas: charakasImg,
  "uml-class-designer": umlClassDesignerImg,
};

const displayUrl = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function ProjectsSection() {
  return (
    <Section id="projects" className="bg-muted/30">
      <div className="container mx-auto max-w-6xl space-y-10 px-4">
        <SectionHeader
          kicker="Projects"
          title="Things I build on my own"
          description="Side projects I designed and shipped myself, live on GitHub Pages."
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
          {projects.map((p, i) => {
            const featured = i === 0;
            return (
              <Reveal
                key={p.name}
                delay={i * 0.08}
                className={cn(featured && "md:col-span-2 lg:row-span-2")}
              >
                <Spotlight
                  tilt
                  id={`project-${p.image}`}
                  className="group flex h-full flex-col overflow-hidden"
                >
                  <BrowserFrame
                    url={displayUrl(p.demo)}
                    className={cn(featured && "lg:flex lg:flex-1 lg:flex-col")}
                  >
                    <a
                      href={p.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn("block overflow-hidden", featured && "lg:flex-1")}
                    >
                      <img
                        src={images[p.image]}
                        alt={`${p.name} screenshot`}
                        loading="lazy"
                        className={cn(
                          "w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]",
                          featured ? "h-56 object-left-top sm:h-80 lg:h-full lg:min-h-[18rem]" : "h-44",
                        )}
                      />
                    </a>
                  </BrowserFrame>

                  <div className={cn("flex flex-col gap-3 p-5", !featured && "flex-1")}>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className={cn("font-semibold", featured ? "text-xl" : "text-lg")}>
                        {p.name}
                      </h3>
                      {featured && (
                        <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                          Featured
                        </span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "text-sm leading-relaxed text-muted-foreground",
                        !featured && "flex-1",
                      )}
                    >
                      {p.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button size="sm" className="flex-1" asChild>
                        <a href={p.demo} target="_blank" rel="noopener noreferrer">
                          Live demo
                        </a>
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1.5" asChild>
                        <a href={p.repo} target="_blank" rel="noopener noreferrer">
                          <Github className="h-3.5 w-3.5" />
                          Code
                        </a>
                      </Button>
                    </div>
                  </div>
                </Spotlight>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
