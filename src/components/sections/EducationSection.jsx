import { Award, Eye, Globe, GraduationCap } from "lucide-react";
import { education } from "@/data/resume-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Reveal, Section, SectionHeader, Spotlight } from "@/components/fx";
import reactCert from "@/assets/doc/UC-4796d0e7-d55e-443a-b878-b035b1c07af5.pdf";

const icons = [GraduationCap, Award, Globe];
const certs = { 1: reactCert };

export default function EducationSection() {
  return (
    <Section id="education" className="bg-muted/30">
      <div className="container mx-auto max-w-6xl space-y-10 px-4">
        <SectionHeader kicker="Education" title="Foundations" />

        <div className="grid gap-5 md:grid-cols-3">
          {education.map((edu, i) => {
            const Icon = icons[i] ?? GraduationCap;
            const cert = certs[i];
            return (
              <Reveal key={edu.title} delay={i * 0.08} className="h-full">
                <Spotlight
                  id={`edu-${i}`}
                  className="flex h-full flex-col gap-4 p-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1 space-y-1">
                    <h3 className="font-semibold leading-snug">{edu.title}</h3>
                    <p className="text-sm text-primary">{edu.institution}</p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {edu.location}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-xs uppercase tracking-wider text-foreground/80">
                      {edu.date}
                    </p>
                    {edu.note && (
                      <p className="text-sm text-muted-foreground">{edu.note}</p>
                    )}
                  </div>
                  {cert && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="w-fit gap-1.5">
                          <Eye className="h-3.5 w-3.5" />
                          View certificate
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="flex h-[80vh] max-w-4xl flex-col overflow-hidden">
                        <div className="p-4 pr-10">
                          <DialogTitle>{edu.title}</DialogTitle>
                          <DialogDescription>{edu.institution}</DialogDescription>
                          <p className="text-sm text-muted-foreground">{edu.date}</p>
                        </div>
                        <iframe
                          src={cert}
                          className="w-full flex-1 border-0"
                          title={edu.title}
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                </Spotlight>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
