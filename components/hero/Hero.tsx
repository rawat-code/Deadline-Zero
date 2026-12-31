"use client";

import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDown, CalendarClock, ShieldCheck, Sparkles } from "lucide-react";
import HeroFallback from "./HeroFallback";

const GlassScene = dynamic(() => import("./GlassScene"), { ssr: false, loading: () => <HeroFallback /> });

type Props = {
  urgentCount: number;
  progressPercent: number;
  topStreak: number;
  nextAction: string;
  isLoading: boolean;
  onPrioritize: () => void;
};

/** If the 3D scene throws (lost or blocked GPU), show the CSS ring instead of crashing the app. */
class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <HeroFallback /> : this.props.children;
  }
}

const EASE = [0.16, 1, 0.3, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
});

function scrollToDashboard() {
  document.getElementById("dashboard-layout")?.scrollIntoView({ block: "start" });
}

/** A glass card that slides in at its own point in the scroll. */
function StoryCard({
  progress,
  at,
  still,
  children,
}: {
  progress: MotionValue<number>;
  at: number;
  still: boolean;
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, [at, at + 0.12], [0, 1]);
  const x = useTransform(progress, [at, at + 0.14], [80, 0]);
  const rotateY = useTransform(progress, [at, at + 0.14], [-18, 0]);

  return (
    <motion.li
      className="glass rounded-3xl p-4 sm:p-5"
      style={still ? undefined : { opacity, x, rotateY, transformPerspective: 900 }}
    >
      {children}
    </motion.li>
  );
}

function CardHeading({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-stone-300">
      <span className="text-iris">{icon}</span>
      {children}
    </div>
  );
}

export default function Hero({ urgentCount, progressPercent, topStreak, nextAction, isLoading, onPrioritize }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  // Both are unknown on the server, so they are read after mounting.
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setMounted(true);
    const gl = document.createElement("canvas").getContext("webgl2");
    setWebgl(Boolean(gl));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();

    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const still = mounted && Boolean(prefersReducedMotion);
  const inView = useInView(sectionRef);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.0005 });

  const introOpacity = useTransform(progress, [0.03, 0.2], [1, 0]);
  const introY = useTransform(progress, [0.03, 0.2], [0, -70]);
  const introVisibility = useTransform(introOpacity, (v) => (v < 0.02 ? "hidden" : "visible"));
  const cueOpacity = useTransform(progress, [0.85, 0.95], [1, 0]);

  const start = () => {
    onPrioritize();
    scrollToDashboard();
  };

  return (
    <section ref={sectionRef} id="hero" className={still ? "relative" : "relative h-[280vh]"}>
      <div className={still ? "relative min-h-[100svh] pb-10" : "sticky top-0 h-[100svh] overflow-hidden"}>
        {/* 3D layer */}
        <div className={still ? "absolute inset-x-0 top-0 h-[100svh]" : "absolute inset-0"}>
          {mounted && webgl && !still ? (
            <SceneBoundary>
              <GlassScene progress={progress} active={inView} compact={compact} />
            </SceneBoundary>
          ) : (
            <HeroFallback />
          )}
        </div>

        {/* Opening copy */}
        <motion.div
          className={
            still
              ? "relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-6 pb-16 lg:justify-center lg:pb-0"
              : "relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-24 lg:justify-center lg:pb-0"
          }
          style={still ? undefined : { opacity: introOpacity, y: introY, visibility: introVisibility }}
        >
          <div className="max-w-xl text-center lg:text-left">
            <motion.p {...rise(0.1)} className="mb-5 text-[11px] font-medium uppercase tracking-[0.34em] text-iris">
              AI failure prevention companion
            </motion.p>
            <motion.h1
              {...rise(0.2)}
              className="text-[clamp(2.9rem,8vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.05em] text-pearl"
            >
              Zero missed
              <span className="text-iridescent block pr-3 font-serif text-[1.18em] font-medium italic leading-[0.9] tracking-[-0.025em]">
                deadlines.
              </span>
            </motion.h1>
            <motion.p {...rise(0.35)} className="mx-auto mt-5 max-w-md text-base leading-relaxed text-stone-300 lg:mx-0 lg:text-lg">
              Rank what is urgent, block time for it, and see the risk before a date slips.
            </motion.p>
            <motion.div {...rise(0.5)} className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={start}
                disabled={isLoading}
                className="btn-pearl flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60"
                id="btn-hero-prioritize"
              >
                <Sparkles className="h-4 w-4" />
                {isLoading ? "Analyzing..." : "Prioritize my workload"}
              </button>
              <button
                type="button"
                onClick={scrollToDashboard}
                className="btn-ghost min-h-12 cursor-pointer rounded-full px-6 text-sm font-medium"
                id="btn-hero-dashboard"
              >
                Open dashboard
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll story */}
        <div
          className={
            still
              ? "relative mx-auto max-w-7xl px-6"
              : "pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-end justify-center px-4 pb-16 sm:px-6 lg:items-center lg:justify-end lg:pb-0"
          }
        >
          <ul className={still ? "grid gap-4 md:grid-cols-3" : "pointer-events-auto w-full max-w-md space-y-3 lg:space-y-4"}>
            <StoryCard progress={progress} at={0.24} still={still}>
              <CardHeading icon={<Sparkles className="h-4 w-4" />}>Prioritize</CardHeading>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-[2.8rem] font-medium italic leading-none text-pearl lg:text-[3.4rem]">{urgentCount}</span>
                <span className="text-sm text-stone-300">urgent tasks still open</span>
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-300">
                <span className="text-white">Next:</span> {nextAction}
              </p>
            </StoryCard>

            <StoryCard progress={progress} at={0.42} still={still}>
              <CardHeading icon={<CalendarClock className="h-4 w-4" />}>Schedule</CardHeading>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-[2.8rem] font-medium italic leading-none text-pearl lg:text-[3.4rem]">{progressPercent}%</span>
                <span className="text-sm text-stone-300">of your backlog done</span>
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-iris via-ice to-blush"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </StoryCard>

            <StoryCard progress={progress} at={0.6} still={still}>
              <CardHeading icon={<ShieldCheck className="h-4 w-4" />}>Protect</CardHeading>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-[2.8rem] font-medium italic leading-none text-pearl lg:text-[3.4rem]">{topStreak}</span>
                <span className="text-sm text-stone-300">day best habit streak</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-300">
                Connect Google Calendar to catch clashes with your focus blocks.
              </p>
            </StoryCard>
          </ul>
        </div>

        {!still && (
          <motion.button
            type="button"
            onClick={scrollToDashboard}
            style={{ opacity: cueOpacity }}
            className="absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-medium text-stone-300 hover:text-white"
          >
            Skip to dashboard
            <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce" />
          </motion.button>
        )}
      </div>
    </section>
  );
}
