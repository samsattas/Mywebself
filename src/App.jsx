import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { staggerContainer, fadeInUp } from "@/lib/animations";
import { experiences, projects, apps, education } from "@/data/resume-data";
import { contacts } from "@/data/contacts";
import { slug } from "@/components/fx";
import AboutSection from "@/components/sections/AboutSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import ProductsSection from "@/components/sections/ProductsSection";
import EducationSection from "@/components/sections/EducationSection";
import ContactSection from "@/components/sections/ContactSection";

const HoloNavigator = lazy(() => import("@/components/HoloNavigator"));

/* ─── Animated background for hero ─── */
const FloatingShape = ({ className, size, delay, duration, x, y }) => (
  <motion.div
    className={`absolute rounded-full opacity-10 ${className}`}
    style={{ width: size, height: size }}
    initial={{ x, y, scale: 0.8 }}
    animate={{
      x: [x, x + 30, x - 20, x],
      y: [y, y - 40, y + 20, y],
      scale: [0.8, 1.1, 0.9, 0.8],
      rotate: [0, 90, 180, 360],
    }}
    transition={{
      duration: duration || 20,
      repeat: Infinity,
      ease: "easeInOut",
      delay: delay || 0,
    }}
  />
);

const NAV_TREE = {
  id: "root",
  label: "Samuel",
  children: [
    {
      id: "about",
      label: "About",
      children: [
        { id: "about-profile", label: "Profile", target: "about" },
        { id: "about-skills", label: "Skills", target: "skills" },
      ],
    },
    {
      id: "experience",
      label: "Experience",
      children: experiences.map((e) => ({
        id: `exp-${slug(e.company)}`,
        label: e.company,
        sub: e.position,
        target: `exp-${slug(e.company)}`,
      })),
    },
    {
      id: "projects",
      label: "Projects",
      children: projects.map((p) => ({
        id: `project-${p.image}`,
        label: p.name,
        target: `project-${p.image}`,
      })),
    },
    {
      id: "apps",
      label: "Products",
      children: apps.map((a) => ({
        id: `app-${a.image}`,
        label: a.short,
        sub: a.context,
        target: `app-${a.image}`,
      })),
    },
    {
      id: "education",
      label: "Education",
      children: education.map((e, i) => ({
        id: `edu-${i}`,
        label: e.short,
        target: `edu-${i}`,
      })),
    },
    {
      id: "contact",
      label: "Contact",
      children: contacts.map((c) => ({
        id: `contact-${slug(c.label)}`,
        label: c.label,
        target: `contact-${slug(c.label)}`,
      })),
    },
  ],
};

/* ═══════════════════════════════════════ */

export default function App() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.offsetTop - 64, behavior: "smooth" });
    }
  };

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    // Layout offsets ignore the in-view entrance transforms, unlike getBoundingClientRect.
    let top = -88;
    for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
    window.scrollTo({ top, behavior: "smooth" });
    setTimeout(() => {
      el.classList.remove("nav-highlight");
      void el.offsetWidth; // restart the animation if it's already applied
      el.classList.add("nav-highlight");
      el.addEventListener(
        "animationend",
        () => el.classList.remove("nav-highlight"),
        { once: true },
      );
    }, 600);
  };

  return (
    <div className="space-y-0">
      {/* ────────── HERO ────────── */}
      <section
        id="hero"
        className="min-h-[calc(100vh-3.5rem)] flex items-center relative overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none">
          <FloatingShape
            className="bg-primary"
            size={300}
            x={-50}
            y={-80}
            delay={0}
            duration={25}
          />
          <FloatingShape
            className="bg-primary/60 blur-2xl"
            size={200}
            x={400}
            y={100}
            delay={2}
            duration={22}
          />
          <FloatingShape
            className="bg-secondary blur-xl"
            size={250}
            x={600}
            y={-120}
            delay={4}
            duration={28}
          />
          <FloatingShape
            className="bg-primary/40 blur-3xl"
            size={350}
            x={200}
            y={300}
            delay={1}
            duration={30}
          />
          <FloatingShape
            className="bg-secondary/50 blur-2xl"
            size={180}
            x={-100}
            y={250}
            delay={3}
            duration={18}
          />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <div className="container mx-auto px-4 pt-8 pb-12 lg:py-0 relative z-10 grid lg:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-2 lg:gap-x-10">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="text-center lg:text-left lg:col-start-1 lg:row-start-1 lg:self-end"
          >
            <motion.p
              variants={fadeInUp}
              className="text-primary font-medium mb-3"
            >
              Hi, I&apos;m Samuel
            </motion.p>
            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight lg:mb-6"
            >
              Fullstack <span className="text-primary">Developer</span>
            </motion.h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative -mx-4 sm:mx-0 aspect-[5/6] max-h-[75svh] sm:aspect-auto sm:h-[65svh] sm:max-h-[720px] lg:max-h-none lg:h-[calc(100svh-3.5rem)] lg:min-h-[620px] lg:col-start-2 lg:row-start-1 lg:row-span-2"
          >
            <Suspense fallback={null}>
              <HoloNavigator tree={NAV_TREE} onSelectLeaf={goTo} />
            </Suspense>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="text-center lg:text-left lg:col-start-1 lg:row-start-2 lg:self-start"
          >
            <motion.p
              variants={fadeInUp}
              className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-8"
            >
              Software Engineer from Cali, Colombia with 4+ years building and
              shipping web, mobile, and backend products end to end with
              TypeScript, React, Next.js, React Native, Node.js, and NestJS.
              From database design and APIs to deployment, app store releases,
              and AI-powered features.
            </motion.p>
            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap gap-3 sm:gap-4 justify-center lg:justify-start"
            >
              <Button size="lg" onClick={() => scrollTo("experience")}>
                View Experience
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollTo("projects")}
              >
                Projects
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollTo("contact")}
              >
                Contact
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <AboutSection />
      <ExperienceSection onJump={goTo} />
      <ProjectsSection />
      <ProductsSection />
      <EducationSection />
      <ContactSection />

      {/* ────────── FOOTER ────────── */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Samuel Satizabal. Built with React &
          shadcn/ui.
        </div>
      </footer>
    </div>
  );
}
