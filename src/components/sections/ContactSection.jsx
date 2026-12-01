import { useState } from "react";
import { Check, Copy, Globe, MapPin } from "lucide-react";
import { contacts } from "@/data/contacts";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  GridBackdrop,
  Reveal,
  Section,
  SectionHeader,
  Spotlight,
  slug,
} from "@/components/fx";

export default function ContactSection() {
  const [copied, setCopied] = useState(null);

  const copy = (e, text) => {
    e.preventDefault();
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Section id="contact">
      <div className="container mx-auto max-w-6xl px-4">
        <Reveal>
          <Spotlight className="overflow-hidden p-6 sm:p-10">
            <GridBackdrop />
            <div className="relative grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2 lg:items-center">
              <div className="space-y-6">
                <SectionHeader
                  kicker="Contact"
                  title="Let's build something together"
                  description="Have a role or a project in mind? I'm one message away."
                />
                <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    Cali, Colombia
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    Remote
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {contacts.map((c) => (
                  <a
                    key={c.label}
                    id={`contact-${slug(c.label)}`}
                    href={c.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-lg border bg-background/60 p-4 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/50"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-transform group-hover:scale-105">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {c.label}
                      </span>
                      <span className="block truncate font-medium">{c.text}</span>
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          aria-label={`Copy ${c.label}`}
                          onClick={(e) => copy(e, c.copyText)}
                        >
                          {copied === c.copyText ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {copied === c.copyText ? "Copied!" : "Copy"}
                      </TooltipContent>
                    </Tooltip>
                  </a>
                ))}
              </div>
            </div>
          </Spotlight>
        </Reveal>
      </div>
    </Section>
  );
}
