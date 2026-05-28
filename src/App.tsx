"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// TYPES & DATA
// ============================================================================

type HeroTab = {
  id: string;
  label: string;
  title: string;
  body: string;
  points: string[];
};
type ModuleKey =
  | "blueprint"
  | "trustTexture"
  | "conversionDraft"
  | "signalReview"
  | "ctaAudit"
  | "proofMap";
type BusinessType = {
  id: string;
  label: string;
  summary: string;
  scores: number[];
  moduleIds: ModuleKey[];
  insight: string;
};

const heroTabs: HeroTab[] = [
  {
    id: "signal",
    label: "Signal",
    title: "Where your message is leaking intent.",
    body: "Northstar reads the surface signal first, then surfaces the gaps that slow a buyer down: vague value, thin proof, and the wrong CTA sequence.",
    points: ["Offer framing", "Trust texture", "CTA friction"],
  },
  {
    id: "trust",
    label: "Trust",
    title: "Every decision has a visible owner.",
    body: "The system keeps approvals readable, separates evidence from opinion, and makes the handoff path easy to follow without adding clutter.",
    points: ["Decision trace", "Approval owner", "Evidence trail"],
  },
  {
    id: "conversion",
    label: "Conversion",
    title: "Calls to action feel calmer when the page earns them.",
    body: "Each module tightens the narrative around what the company does, why it is credible, and where the visitor should go next.",
    points: ["Narrative flow", "Proof placement", "Action clarity"],
  },
  {
    id: "roadmap",
    label: "Roadmap",
    title: "A sharper page is easier to extend and easier to defend.",
    body: "Northstar organizes the work into a clear sequence: audit the signal, define the structure, draft the modules, and review the outcome.",
    points: ["Audit", "Structure", "Draft"],
  },
];

const evidenceData: Record<
  string,
  { label: string; value: number; suffix: string; color: string }[]
> = {
  signal: [
    { label: "Signal score (demo)", value: 76, suffix: " / 100", color: "#22d3ee" },
    { label: "Evidence clarity", value: 64, suffix: " / 100", color: "#FBBF24" },
    { label: "CTA friction", value: 31, suffix: " / 100", color: "#22d3ee" },
  ],
  trust: [
    { label: "Trust texture", value: 82, suffix: " / 100", color: "#22d3ee" },
    { label: "Decision trace", value: 78, suffix: " / 100", color: "#22d3ee" },
    { label: "Approval clarity", value: 59, suffix: " / 100", color: "#FBBF24" },
  ],
  conversion: [
    { label: "CTA alignment", value: 71, suffix: " / 100", color: "#FBBF24" },
    { label: "Narrative flow", value: 68, suffix: " / 100", color: "#FBBF24" },
    { label: "Action clarity", value: 43, suffix: " / 100", color: "#FF8A65" },
  ],
  roadmap: [
    { label: "Structure score", value: 74, suffix: " / 100", color: "#22d3ee" },
    { label: "Audit readiness", value: 81, suffix: " / 100", color: "#22d3ee" },
    { label: "Extension ease", value: 66, suffix: " / 100", color: "#FBBF24" },
  ],
};

const moduleCatalog: Record<
  ModuleKey,
  { title: string; description: string; tag: string; artifact: string }
> = {
  blueprint: {
    title: "Positioning Blueprint",
    description:
      "A tighter story arc, cleaner hierarchy, and a clearer explanation of what changes on the page.",
    tag: "Structure",
    artifact: "Signal Report v2.1",
  },
  trustTexture: {
    title: "Trust Texture Toolkit",
    description:
      "A set of proof cues, language rules, and evidence placements that keep the page grounded.",
    tag: "Evidence",
    artifact: "Trust Layer Index",
  },
  conversionDraft: {
    title: "Conversion Page Draft",
    description:
      "A first-pass hero, call to action path, and section order that removes friction from the narrative.",
    tag: "Flow",
    artifact: "Conversion Path Map",
  },
  signalReview: {
    title: "Signal Review",
    description:
      "A compact review of the brand signal, trust gaps, and any places where the page feels too generic.",
    tag: "Audit",
    artifact: "Decision Friction Audit",
  },
  ctaAudit: {
    title: "CTA Friction Audit",
    description:
      "A pass focused on action clarity, button sequencing, and whether the next step feels justified.",
    tag: "Action",
    artifact: "Action Sequence Map",
  },
  proofMap: {
    title: "Proof Map",
    description:
      "A high-level map of claims, supporting evidence, and the order that makes the buyer feel safe.",
    tag: "Proof",
    artifact: "Evidence Architecture",
  },
};

const artifactDetails: Record<
  string,
  { contents: string[]; format: string }
> = {
  "Signal Report v2.1": {
    contents: [
      "Positioning gap analysis",
      "Value prop clarity score",
      "Top 3 signal leak points",
      "Recommended priority fixes",
    ],
    format: "1-page structured document",
  },
  "Conversion Path Map": {
    contents: [
      "Hero section rewrite draft",
      "CTA sequence recommendation",
      "Section order optimization",
      "Friction point annotations",
    ],
    format: "Visual flow diagram + notes",
  },
  "Trust Layer Index": {
    contents: [
      "Evidence placement map",
      "Trust signal checklist",
      "Proof hierarchy ranking",
      "Credibility gap flags",
    ],
    format: "Indexed reference sheet",
  },
  "Decision Friction Audit": {
    contents: [
      "Decision path trace",
      "Friction heat map",
      "Ownership clarity check",
      "Handoff quality score",
    ],
    format: "Audit report with annotations",
  },
  "Action Sequence Map": {
    contents: [
      "CTA hierarchy review",
      "Button placement audit",
      "Justification gap analysis",
      "Next-step clarity score",
    ],
    format: "Visual sequence diagram",
  },
  "Evidence Architecture": {
    contents: [
      "Claim-evidence mapping",
      "Proof order recommendation",
      "Trust building sequence",
      "Missing evidence flags",
    ],
    format: "Architecture blueprint",
  },
};

const businessTypes: BusinessType[] = [
  {
    id: "b2b-saas",
    label: "B2B SaaS",
    summary:
      "A clean signal map for products that need to feel credible before the first demo.",
    scores: [78, 68, 71, 74],
    moduleIds: ["blueprint", "conversionDraft"],
    insight: "SaaS pages fail when features overshadow transformation.",
  },
  {
    id: "fintech",
    label: "Fintech",
    summary:
      "Trust-heavy pages benefit from visible ownership, measured language, and calm proof texture.",
    scores: [70, 84, 66, 82],
    moduleIds: ["trustTexture", "proofMap"],
    insight: "Fintech trust is built sequenced, not added.",
  },
  {
    id: "consulting",
    label: "Consulting",
    summary:
      "Founders often need a sharper narrative, less clutter, and a CTA path that feels deliberate.",
    scores: [74, 72, 63, 69],
    moduleIds: ["blueprint", "ctaAudit"],
    insight: "Founder brands fail when authority is implied, not shown.",
  },
  {
    id: "technical",
    label: "Technical Services",
    summary:
      "Technical teams usually need a more legible story, a better proof sequence, and a cleaner offer frame.",
    scores: [76, 65, 68, 71],
    moduleIds: ["signalReview", "conversionDraft"],
    insight: "Technical clarity ≠ buyer clarity.",
  },
];

const metricLabels = ["Clarity", "Trust", "CTA alignment", "Proof strength"];

const howItWorks = [
  { step: "01", title: "Submit your site", body: "Share the page, the product, or the launch context.", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { step: "02", title: "Signal + Trust Audit", body: "Northstar maps where intent leaks and trust thins out.", icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" },
  { step: "03", title: "Conversion Structure", body: "Define the narrative order that earns the CTA.", icon: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" },
  { step: "04", title: "Deliverable System", body: "Receive named artifacts your team can actually ship.", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
];

const microInsights = [
  "Most founders overestimate design, underestimate message clarity.",
  "If your CTA feels weak, it's usually the narrative above it that is broken.",
  "Trust is not added — it is sequenced.",
];

const useCases = [
  {
    title: "Launching a new product",
    body: "The landing page feels vague and the value proposition doesn't land in the first 3 seconds.",
    fix: "Signal Report + Conversion Path Map",
  },
  {
    title: "Running ads, low conversion",
    body: "Traffic arrives but bounces because the page doesn't earn trust fast enough.",
    fix: "Trust Layer Index + CTA Friction Audit",
  },
  {
    title: "Strong offer, weak page",
    body: "You know the product is good but the website doesn't communicate that credibility.",
    fix: "Positioning Blueprint + Proof Map",
  },
];

const testimonials = [
  { quote: "Northstar found three signal leaks we'd been ignoring for months. The clarity lift was immediate.", name: "A. Chen", role: "Founder, B2B SaaS" },
  { quote: "We stopped guessing what to fix first. The artifact gave us a clear sequence.", name: "R. Okafor", role: "Head of Growth, Fintech" },
  { quote: "The CTA audit alone changed our conversion path. Simple, focused, useful.", name: "M. Lindström", role: "Consultant, Strategy" },
];

const statsData = [
  { label: "Signal audits completed", value: 847, suffix: "" },
  { label: "Average clarity lift", value: 94, suffix: "%" },
  { label: "Conversion improvement", value: 3.2, suffix: "x" },
  { label: "Average turnaround", value: 48, suffix: "h" },
];

const faqItems = [
  { q: "What exactly is a Signal Report?", a: "A one-page breakdown of where your positioning leaks intent, what to fix first, and what the priority order should be. It's structured, not narrative — designed for your team to act on." },
  { q: "How is this different from a landing page audit?", a: "Most audits focus on visual hierarchy or heuristic checklists. Northstar focuses on signal clarity, trust sequencing, and conversion path structure — the layers that determine whether the page earns the CTA." },
  { q: "Do you rewrite the page for me?", a: "Northstar delivers structured artifacts — a positioning blueprint, a conversion path map, and a trust layer index. These give your team (or your copywriter) a clear frame to work from, rather than a finished rewrite." },
  { q: "How long does an audit take?", a: "Typically 48 hours from submission to delivered artifacts. The process is asynchronous and structured around clear inputs." },
  { q: "Is this only for B2B companies?", a: "Northstar is strongest for B2B SaaS, fintech, consulting, and technical services — businesses where trust, clarity, and proof sequence matter most. If your business depends on credibility, it's likely a fit." },
  { q: "What if my page is already pretty good?", a: "That's the ideal starting point. Northstar is designed to sharpen what's already working — not start from zero. The audit identifies the 10-20% that would make the biggest difference." },
];

const whatItsNot = [
  { title: "NOT a template shop", body: "You get structured artifacts, not generic layouts." },
  { title: "NOT a branding exercise", body: "The focus is signal clarity, not visual identity." },
  { title: "NOT a generic heatmap tool", body: "Northstar reads positioning, not click patterns." },
  { title: "NOT a copywriting service", body: "You get the frame. Your team writes the words." },
];

const methodologySteps = [
  { label: "Signal", desc: "Read the surface. Find where intent leaks.", color: "#22d3ee" },
  { label: "Trust", desc: "Map the proof. Sequence the evidence.", color: "#FBBF24" },
  { label: "Conversion", desc: "Design the path. Earn the CTA.", color: "#2dd4bf" },
  { label: "Proof", desc: "Verify the outcome. Tighten the loop.", color: "#22d3ee" },
];

// ============================================================================
// STAR FIELD BACKGROUND
// ============================================================================

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;

    const resize = () => {
      w = window.innerWidth;
      h = document.documentElement.scrollHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    interface Star {
      x: number;
      y: number;
      r: number;
      opacity: number;
      twinkleSpeed: number;
      twinklePhase: number;
    }

    const stars: Star[] = [];
    const count = Math.min(160, Math.floor((w * h) / 12000));

    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        opacity: Math.random() * 0.35 + 0.05,
        twinkleSpeed: Math.random() * 0.008 + 0.003,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }

    let animId: number;
    let time = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      time += 1;

      for (const star of stars) {
        const twinkle =
          0.5 + 0.5 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.opacity * (0.4 + 0.6 * twinkle);

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(103, 232, 249, ${alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none"
      style={{ opacity: 0.5 }}
    />
  );
}

// ============================================================================
// FLOATING GRADIENT ORBS
// ============================================================================

function FloatingOrbs() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 600,
          height: 600,
          background:
            "radial-gradient(circle, rgba(103,232,249,0.07) 0%, transparent 70%)",
          filter: "blur(80px)",
          top: "5%",
          left: "15%",
        }}
        animate={{ x: [0, 35, -25, 0], y: [0, -25, 20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 500,
          height: 500,
          background:
            "radial-gradient(circle, rgba(251,191,36,0.05) 0%, transparent 70%)",
          filter: "blur(80px)",
          top: "35%",
          right: "5%",
        }}
        animate={{ x: [0, -30, 20, 0], y: [0, 20, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 400,
          height: 400,
          background:
            "radial-gradient(circle, rgba(34,211,238,0.04) 0%, transparent 70%)",
          filter: "blur(60px)",
          bottom: "5%",
          left: "35%",
        }}
        animate={{ x: [0, 25, -15, 0], y: [0, -15, 25, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// ============================================================================
// SCROLL PROGRESS BAR
// ============================================================================

function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handler = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent">
      <motion.div
        className="h-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9]"
        style={{ width: `${progress}%` }}
        transition={{ duration: 0.1 }}
      />
    </div>
  );
}

// ============================================================================
// STICKY CTA BAR
// ============================================================================

function StickyCtaBar({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-[#050816]/90 backdrop-blur-md border-t border-white/6"
        >
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
            <p className="text-sm text-[#8B95A1] hidden sm:block">
              Ready to tighten your narrative?
            </p>
            <a
              href="#contact"
              className="btn-primary px-5 py-2 rounded-lg text-xs ml-auto"
            >
              Request Audit →
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// PAGE LOAD SEQUENCE
// ============================================================================

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"drawing" | "text" | "loading" | "done">(
    "drawing"
  );
  const completedRef = useRef(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("text"), 650);
    const t2 = setTimeout(() => setPhase("loading"), 1050);

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 5;
      });
    }, 25);

    const t3 = setTimeout(() => {
      setPhase("done");
      if (!completedRef.current) {
        completedRef.current = true;
        setTimeout(onComplete, 450);
      }
    }, 2100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(interval);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "done" ? 0 : 1 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-[#050816] flex flex-col items-center justify-center"
      style={{ pointerEvents: phase === "done" ? "none" : "auto" }}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="w-12 h-12"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2"
      >
        <motion.path
          d="M12 2.8 14.9 9l6.6.9-4.8 4.7 1.1 6.6L12 18.2 6.2 21.2l1.1-6.6L2.5 9.9 9.1 9 12 2.8Z"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </motion.svg>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: phase !== "drawing" ? 1 : 0,
          y: phase !== "drawing" ? 0 : 8,
        }}
        transition={{ duration: 0.3 }}
        className="data-font text-[10px] text-[#5C6670] mt-5 tracking-[0.15em]"
      >
        AUTHORITY ENGINE v2.1
      </motion.p>

      <div className="w-32 h-[2px] bg-white/6 rounded-full mt-5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: "linear-gradient(90deg, #22d3ee, #67e8f9)",
          }}
          initial={{ width: "0%" }}
          animate={{
            width:
              phase === "loading" || phase === "done" ? `${progress}%` : "0%",
          }}
          transition={{ duration: 0.05 }}
        />
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "loading" ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="data-font text-[8px] text-[#22d3ee]/50 mt-3 tracking-[0.2em]"
      >
        CALIBRATING
      </motion.p>
    </motion.div>
  );
}

// ============================================================================
// ANIMATED NUMBER
// ============================================================================

function AnimatedNumber({
  value,
  suffix = "",
  duration = 600,
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setDisplay(decimals > 0 ? parseFloat(current.toFixed(decimals)) : Math.round(current));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    prevRef.current = value;
  }, [value, duration, decimals]);

  return (
    <span>
      {decimals > 0 ? display.toFixed(decimals) : display}
      {suffix}
    </span>
  );
}

// ============================================================================
// UTILITY COMPONENTS
// ============================================================================

function Reveal({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}

function MicroInsight({ text }: { text: string }) {
  return (
    <Reveal>
      <div className="py-8 text-center">
        <p className="text-sm md:text-base text-[#5C6670] italic max-w-xl mx-auto">
          "{text}"
        </p>
      </div>
    </Reveal>
  );
}

// ============================================================================
// NAVIGATION
// ============================================================================

function Navigation({
  blueprintMode,
  setBlueprintMode,
}: {
  blueprintMode: boolean;
  setBlueprintMode: (v: boolean) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050816]/80 backdrop-blur-md border-b border-white/6">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#67e8f9] to-[#22d3ee] flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.15)]">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-[#050816]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 2.8 14.9 9l6.6.9-4.8 4.7 1.1 6.6L12 18.2 6.2 21.2l1.1-6.6L2.5 9.9 9.1 9 12 2.8Z" />
            </svg>
          </div>
          <span className="font-heading font-bold text-sm text-[#E8ECF0] tracking-wide hidden sm:inline">
            NORTHSTAR ADVISORY
          </span>
          <span className="data-font text-[8px] text-[#5C6670] border border-white/8 rounded px-1.5 py-0.5">
            v2.1
          </span>
        </a>

        <div className="hidden md:flex items-center gap-6">
          <a href="#signal" className="text-sm text-[#8B95A1] hover:text-[#E8ECF0] transition-colors">Signal</a>
          <a href="#map" className="text-sm text-[#8B95A1] hover:text-[#E8ECF0] transition-colors">Map</a>
          <a href="#offer" className="text-sm text-[#8B95A1] hover:text-[#E8ECF0] transition-colors">Offer</a>
          <a href="#proof" className="text-sm text-[#8B95A1] hover:text-[#E8ECF0] transition-colors">Proof</a>
          <a href="#faq" className="text-sm text-[#8B95A1] hover:text-[#E8ECF0] transition-colors">FAQ</a>
          <button
            onClick={() => setBlueprintMode(!blueprintMode)}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium transition ${
              blueprintMode
                ? "border-[#22d3ee]/25 bg-[#22d3ee]/10 text-[#67e8f9]"
                : "border-white/10 bg-white/4 text-[#8B95A1] hover:text-[#E8ECF0]"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${blueprintMode ? "bg-[#22d3ee]" : "bg-[#5C6670]"}`} />
            BLUEPRINT {blueprintMode ? "ON" : "OFF"}
          </button>
          <a href="#contact" className="btn-primary px-4 py-2 rounded-lg text-sm">Request Audit</a>
        </div>

        <button className="md:hidden text-[#E8ECF0]" onClick={() => setMobileOpen(!mobileOpen)}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#050816] border-t border-white/6 px-6 py-4 space-y-4">
          <a href="#signal" className="block text-sm text-[#8B95A1]" onClick={() => setMobileOpen(false)}>Signal</a>
          <a href="#map" className="block text-sm text-[#8B95A1]" onClick={() => setMobileOpen(false)}>Map</a>
          <a href="#offer" className="block text-sm text-[#8B95A1]" onClick={() => setMobileOpen(false)}>Offer</a>
          <a href="#proof" className="block text-sm text-[#8B95A1]" onClick={() => setMobileOpen(false)}>Proof</a>
          <a href="#faq" className="block text-sm text-[#8B95A1]" onClick={() => setMobileOpen(false)}>FAQ</a>
          <a href="#contact" className="btn-primary block text-center px-4 py-2 rounded-lg text-sm" onClick={() => setMobileOpen(false)}>Request Audit</a>
        </div>
      )}
    </nav>
  );
}

// ============================================================================
// HERO
// ============================================================================

function HeroSection({
  selectedTab,
  setSelectedTab,
  loaded,
}: {
  selectedTab: HeroTab;
  setSelectedTab: (t: HeroTab) => void;
  loaded: boolean;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const activeTab = heroTabs.find((t) => t.id === selectedTab.id) ?? heroTabs[0];
  const activeEvidence = evidenceData[activeTab.id] ?? evidenceData.signal;

  useEffect(() => {
    if (!loaded || !headingRef.current) return;
    const el = headingRef.current;
    const words = el.innerText.split(" ");
    el.innerHTML = words
      .map((w) => `<span class="word" style="display:inline-block;overflow:hidden;vertical-align:bottom"><span class="word-inner" style="display:inline-block">${w}</span></span>`)
      .join(" ");
    gsap.from(el.querySelectorAll(".word-inner"), {
      y: "110%",
      opacity: 0,
      stagger: 0.05,
      duration: 0.85,
      ease: "power3.out",
      delay: 0.15,
    });
  }, [loaded]);

  return (
    <section id="top" className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-20%,rgba(103,232,249,0.06),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(251,191,36,0.04),transparent_30%)]" />

      <div className="relative max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center py-20">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="inline-flex items-center gap-3 surface-l1 rounded-full px-4 py-1.5 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee] animate-pulse" />
            <span className="data-font text-[10px] font-medium text-[#22d3ee]">AUTHORITY ENGINE v2.1</span>
          </motion.div>

          <h1 ref={headingRef} className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white">
            Turn unclear positioning into a conversion-ready narrative.
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={loaded ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.75 }} className="mt-6 text-lg text-[#8B95A1] max-w-xl leading-relaxed">
            Most landing pages don't fail because of design — they fail because of unclear intent. Northstar audits the digital signal around your offer and gives your team a cleaner path from first impression to action.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={loaded ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.95 }} className="mt-8 flex flex-col sm:flex-row gap-4">
            <motion.a href="#contact" className="btn-primary px-8 py-4 rounded-lg text-sm text-center relative" animate={{ boxShadow: ["0 0 20px rgba(34,211,238,0.12), 0 0 60px rgba(34,211,238,0.06)", "0 0 35px rgba(34,211,238,0.25), 0 0 80px rgba(34,211,238,0.1)", "0 0 20px rgba(34,211,238,0.12), 0 0 60px rgba(34,211,238,0.06)"] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
              Request Audit
            </motion.a>
            <a href="#map" className="btn-ghost px-8 py-4 rounded-lg text-sm text-center">See the Map</a>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: 1.3 }} className="mt-6 data-font text-[9px] text-[#5C6670]">
            LAST CALIBRATED: TODAY · MODEL STATUS: ACTIVE
          </motion.p>
        </div>

        <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
          <div className="surface-l1 rounded-2xl overflow-hidden relative">
            <motion.div className="absolute top-0 left-0 right-0 h-px z-10" style={{ background: "linear-gradient(90deg, transparent, rgba(34,211,238,0.3), transparent)" }} animate={{ boxShadow: ["0 0 8px rgba(34,211,238,0.12)", "0 0 24px rgba(34,211,238,0.3)", "0 0 8px rgba(34,211,238,0.12)"] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />

            <div className="border-b border-white/6 px-5 py-4">
              <div className="flex items-center justify-between mb-3">
                <p className="data-font text-[10px] text-[#5C6670]">ASSESSMENT TERMINAL</p>
                <span className="data-font text-[9px] text-[#5C6670] border border-white/8 rounded px-2 py-0.5">STABLE</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {heroTabs.map((tab) => (
                  <button key={tab.id} onClick={() => setSelectedTab(tab)} className={`rounded-lg border px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider transition ${tab.id === activeTab.id ? "border-[#22d3ee]/30 bg-[#22d3ee]/10 text-[#67e8f9]" : "border-white/6 bg-white/2 text-[#8B95A1] hover:border-white/12"}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 min-h-[280px]">
              <AnimatePresence mode="wait">
                <motion.div key={activeTab.id} initial={{ opacity: 0, filter: "blur(8px)", y: 10, scale: 0.98 }} animate={{ opacity: 1, filter: "blur(0px)", y: 0, scale: 1 }} exit={{ opacity: 0, filter: "blur(8px)", y: -10, scale: 0.98 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="data-font text-[10px] text-[#5C6670] mb-3">{activeTab.label.toUpperCase()} READOUT</p>
                  <h3 className="font-heading text-2xl font-bold text-white leading-tight">{activeTab.title}</h3>
                  <p className="mt-3 text-sm text-[#8B95A1] leading-relaxed">{activeTab.body}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {activeTab.points.map((p) => (
                      <span key={p} className="rounded-full border border-white/8 bg-white/3 px-3 py-1 text-xs text-[#8B95A1]">{p}</span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="border-t border-white/6 p-5 space-y-2">
              <p className="data-font text-[9px] text-[#5C6670] mb-3">EVIDENCE STRIP</p>
              <AnimatePresence mode="wait">
                <motion.div key={activeTab.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
                  {activeEvidence.map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-lg border border-white/6 bg-white/2 px-3 py-2 text-xs">
                      <span className="text-[#8B95A1]">{item.label}</span>
                      <span className="font-medium" style={{ color: item.color }}>
                        <AnimatedNumber value={item.value} suffix={item.suffix} />
                      </span>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
// ============================================================================
// SIGNAL LEAK
// ============================================================================

function SignalSection() {
  return (
    <section id="signal" className="section-divider py-24 md:py-32 bg-[#050816] relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_30%_at_50%_100%,rgba(251,191,36,0.04),transparent)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="max-w-2xl">
            <span className="data-font text-[10px] font-medium text-[#FBBF24] mb-4 block">SIGNAL LEAK</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white leading-tight">Three places where strong offers get diluted.</h2>
            <p className="mt-4 text-[#8B95A1]">The page should make the offer easier to understand, easier to trust, and easier to act on — without adding noise.</p>
          </div>
        </Reveal>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {[
            {
              title: "Vague value prop",
              body: "The page says too much about the category and not enough about the specific thing the team gets.",
              icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
            },
            {
              title: "Weak trust texture",
              body: "The buyer sees the shape of the offer but not enough signal that the decision is safe.",
              icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
            },
            {
              title: "CTA friction",
              body: "The next step feels generic, abrupt, or disconnected from the evidence above it.",
              icon: "M13 7l5 5m0 0l-5 5m5-5H6",
            },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.12}>
              <motion.div
                whileHover={{ y: -4, borderColor: "rgba(251,191,36,0.2)" }}
                transition={{ duration: 0.25 }}
                className="surface-l1 rounded-xl p-6 h-full border border-white/6 group cursor-default"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FBBF24]/10 flex items-center justify-center text-[#FBBF24] mb-4 group-hover:bg-[#FBBF24]/15 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                  </svg>
                </div>
                <span className="data-font text-[9px] text-[#5C6670] group-hover:text-[#FBBF24]/60 transition-colors">ISSUE</span>
                <h3 className="font-heading text-xl font-semibold text-white mt-3">{item.title}</h3>
                <p className="text-sm text-[#8B95A1] mt-3 leading-relaxed">{item.body}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// RADAR CHART COMPONENT
// ============================================================================

function RadarChart({
  scores,
  labels,
  size = 220,
}: {
  scores: number[];
  labels: string[];
  size?: number;
}) {
  const center = size / 2;
  const radius = size / 2 - 36;
  const angleStep = (Math.PI * 2) / scores.length;
  const startAngle = -Math.PI / 2;

  const rings = [25, 50, 75, 100];

  const dataPoints = scores.map((score, i) => {
    const angle = startAngle + i * angleStep;
    const r = (score / 100) * radius;
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  });

  const dataPath =
    dataPoints
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ") + " Z";

  const labelPoints = labels.map((_, i) => {
    const angle = startAngle + i * angleStep;
    const labelR = radius + 24;
    return { x: center + labelR * Math.cos(angle), y: center + labelR * Math.sin(angle), angle };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {/* Grid rings */}
      {rings.map((ring) => {
        const points = scores.map((_, i) => {
          const angle = startAngle + i * angleStep;
          const r = (ring / 100) * radius;
          return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
        });
        return (
          <polygon key={ring} points={points.join(" ")} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
        );
      })}

      {/* Axis lines */}
      {scores.map((_, i) => {
        const angle = startAngle + i * angleStep;
        return (
          <line key={i} x1={center} y1={center} x2={center + radius * Math.cos(angle)} y2={center + radius * Math.sin(angle)} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
        );
      })}

      {/* Data polygon fill */}
      <motion.path
        d={dataPath}
        fill="rgba(34,211,238,0.08)"
        stroke="rgba(34,211,238,0.6)"
        strokeWidth={2}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${center}px ${center}px` }}
      />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={4}
          fill="#22d3ee"
          stroke="#06080A"
          strokeWidth={2}
          initial={{ r: 0, opacity: 0 }}
          animate={{ r: 4, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 + i * 0.08 }}
        />
      ))}

      {/* Labels */}
      {labelPoints.map((p, i) => {
        let anchor: "start" | "middle" | "end" | "inherit" = "middle";
        let dx = 0;
        let dy = 0;
        if (p.angle > -0.1 && p.angle < 0.1) { anchor = "middle"; dy = 5; }
        else if (p.angle > 1.4 && p.angle < 1.7) { anchor = "middle"; dy = 12; }
        else if (p.x < center) { anchor = "end"; dx = -5; }
        else { anchor = "start"; dx = 5; }

        return (
          <text key={i} x={p.x + dx} y={p.y + dy} textAnchor={anchor} className="data-font" fill="#5C6670" fontSize="8" fontWeight="500">
            {labels[i]}
          </text>
        );
      })}
    </svg>
  );
}

// ============================================================================
// ANIMATED SCORE WITH DELTA
// ============================================================================

function ScoreDisplay({
  label,
  value,
  prevValue,
}: {
  label: string;
  value: number;
  prevValue?: number;
}) {
  const delta = prevValue !== undefined ? value - prevValue : 0;
  const showDelta = delta !== 0;
  const deltaColor = delta > 0 ? "#22d3ee" : "#FF8A65";
  const deltaArrow = delta > 0 ? "↑" : "↓";

  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-[#8B95A1]">{label}</span>
      <div className="flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25 }}
            className="font-medium text-[#E8ECF0] data-font text-sm"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {value}
            <span className="text-[#5C6670]">/100</span>
          </motion.span>
        </AnimatePresence>
        <AnimatePresence>
          {showDelta && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8, x: -4 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -4 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="data-font text-[10px] font-medium"
              style={{ color: deltaColor }}
            >
              {deltaArrow}{Math.abs(delta)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ============================================================================
// EXPANDABLE MODULE CARD
// ============================================================================

function ModuleCard({
  mod,
  expanded,
  onToggle,
}: {
  mod: { title: string; description: string; tag: string; artifact: string };
  expanded: boolean;
  onToggle: () => void;
}) {
  const details = artifactDetails[mod.artifact];

  return (
    <motion.div
      layout
      onClick={onToggle}
      className="surface-l2 rounded-xl p-4 border border-white/[0.04] cursor-pointer hover:border-[#22d3ee]/20 transition-colors"
    >
      <motion.div layout="position">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h4 className="font-heading text-sm font-semibold text-white">{mod.title}</h4>
          <div className="flex items-center gap-2">
            <span className="data-font text-[8px] text-[#5C6670] border border-white/8 rounded px-1.5 py-0.5">{mod.tag}</span>
            <motion.svg className="w-3.5 h-3.5 text-[#5C6670]" fill="none" stroke="currentColor" viewBox="0 0 24 24" animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </motion.svg>
          </div>
        </div>
        <p className="text-xs text-[#8B95A1] leading-relaxed">{mod.description}</p>
        <p className="mt-2 data-font text-[8px] text-[#22d3ee]">{mod.artifact}</p>
      </motion.div>

      <AnimatePresence>
        {expanded && details && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-white/[0.04]">
              <p className="data-font text-[8px] text-[#5C6670] mb-2 tracking-wider">ARTIFACT CONTENTS</p>
              <div className="space-y-1.5">
                {details.contents.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-[11px] text-[#8B95A1]">
                    <span className="w-1 h-1 rounded-full bg-[#22d3ee]/40 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
              <p className="mt-3 data-font text-[8px] text-[#5C6670]">Format: {details.format}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================================
// INTERACTIVE SIGNAL MAP (Phase 2: Radar + Deltas + Expandable + Progress Bar)
// ============================================================================

function MapSection({
  selectedBusinessId,
  onSelectBusiness,
}: {
  selectedBusinessId: string;
  onSelectBusiness: (id: string) => void;
}) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const prevScoresRef = useRef<number[]>(businessTypes[0].scores);
  const prevBusinessRef = useRef<string>(businessTypes[0].id);

  const activeBusiness = useMemo(
    () => businessTypes.find((b) => b.id === selectedBusinessId) ?? businessTypes[0],
    [selectedBusinessId]
  );
  const recommendedModules = activeBusiness.moduleIds.map((id) => moduleCatalog[id]);

  const radarLabels = ["Clarity", "Trust", "CTA", "Proof"];

  // Overall score (average)
  const overallScore = Math.round(activeBusiness.scores.reduce((a, b) => a + b, 0) / activeBusiness.scores.length);


  const handleSelect = useCallback(
    (id: string) => {
      if (id === prevBusinessRef.current) return;
      setIsAnalyzing(true);
      setExpandedModule(null);
      setTimeout(() => {
        prevScoresRef.current = activeBusiness.scores;
        prevBusinessRef.current = id;
        onSelectBusiness(id);
        setIsAnalyzing(false);
      }, 600);
    },
    [onSelectBusiness, activeBusiness.scores]
  );

  return (
    <section id="map" className="py-24 md:py-32 bg-[#06080A] relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_30%_at_50%_0%,rgba(34,211,238,0.04),transparent)] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="max-w-2xl mb-12">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">INTERACTIVE SIGNAL MAP</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white leading-tight">Choose a business type. Watch the readout update.</h2>
            <p className="mt-4 text-[#8B95A1]">The map shows example output for four common motions: clarity, trust, CTA alignment, and proof strength.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-6">
            {/* Left: Selector */}
            <div className="surface-l1 rounded-2xl p-6">
              <p className="data-font text-[10px] text-[#5C6670] mb-4">BUSINESS TYPE</p>
              <div className="space-y-3 mb-6">
                {businessTypes.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => handleSelect(b.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-all ${
                      b.id === activeBusiness.id
                        ? "border-[#22d3ee]/30 bg-[#22d3ee]/10 text-white shadow-[0_0_20px_rgba(34,211,238,0.08)]"
                        : "border-white/6 bg-white/2 text-[#8B95A1] hover:border-white/12 hover:bg-white/4"
                    }`}
                  >
                    <span className="block text-sm font-medium">{b.label}</span>
                    <span className="block text-xs mt-1 text-[#5C6670]">{b.summary}</span>
                  </button>
                ))}
              </div>

              {/* Insight */}
              <motion.div
                className="surface-l3 rounded-xl p-4"
                key={activeBusiness.id + "-insight"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <p className="data-font text-[9px] text-[#5C6670] mb-2">DECISION INSIGHT</p>
                <p className="text-sm text-[#8B95A1] leading-relaxed italic">"{activeBusiness.insight}"</p>
              </motion.div>
            </div>

            {/* Right: Readout */}
            <div className="surface-l1 rounded-2xl p-6 relative overflow-hidden min-h-[400px]">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center h-full min-h-[350px]"
                  >
                    <div className="text-center">
                      <div className="w-32 h-1 bg-white/6 rounded-full overflow-hidden mx-auto mb-4">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9]"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 0.55, ease: "easeOut" }}
                        />
                      </div>
                      <p className="data-font text-[10px] text-[#22d3ee] animate-pulse-soft">RECOMPUTING SIGNAL MAP...</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeBusiness.id}
                    initial={{ opacity: 0, filter: "blur(6px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(6px)" }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <p className="data-font text-[10px] text-[#5C6670]">SIGNAL READOUT</p>
                        <h3 className="font-heading text-2xl font-bold text-white mt-1">{activeBusiness.label}</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        {/* Overall score donut */}
                        <div className="relative w-12 h-12">
                          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                            <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
                            <motion.circle
                              cx="18" cy="18" r="15.5"
                              fill="none"
                              stroke="#22d3ee"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeDasharray={`${overallScore * 0.9738} 97.38`}
                              initial={{ strokeDasharray: "0 97.38" }}
                              animate={{ strokeDasharray: `${overallScore * 0.9738} 97.38` }}
                              transition={{ duration: 0.6, ease: "easeOut" }}
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center data-font text-[9px] font-medium text-[#22d3ee]">
                            <AnimatedNumber value={overallScore} />
                          </span>
                        </div>
                        <span className="data-font text-[9px] text-[#5C6670] border border-white/8 rounded px-2 py-0.5">EXAMPLE OUTPUT</span>
                      </div>
                    </div>

                    {/* Radar Chart */}
                    <div className="surface-l2 rounded-xl p-5 mb-5">
                      <RadarChart scores={activeBusiness.scores} labels={radarLabels} size={220} />

                      {/* Score displays with deltas */}
                      <div className="mt-4 space-y-0">
                        {metricLabels.map((label, i) => (
                          <ScoreDisplay
                            key={label}
                            label={label}
                            value={activeBusiness.scores[i]}
                            prevValue={prevScoresRef.current[i]}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Recommended Modules */}
                    <p className="data-font text-[10px] text-[#5C6670] mb-4">RECOMMENDED MODULES — CLICK TO EXPAND</p>
                    <div className="grid grid-cols-2 gap-3">
                      {recommendedModules.map((mod) => (
                        <ModuleCard
                          key={mod.title}
                          mod={mod}
                          expanded={expandedModule === mod.title}
                          onToggle={() => setExpandedModule(expandedModule === mod.title ? null : mod.title)}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
// ============================================================================
// HOW IT WORKS (Upgraded: Icons + Connected Track)
// ============================================================================

function HowItWorksSection() {
  return (
    <section className="section-divider py-24 md:py-32 bg-[#050816] relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_25%_at_50%_50%,rgba(34,211,238,0.03),transparent)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">HOW IT WORKS</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white">From unclear to conversion-ready in four steps.</h2>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-4 gap-6 relative">
          {/* Connection line (desktop only) */}
          <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-px">
            <div className="w-full h-full bg-gradient-to-r from-[#22d3ee]/10 via-[#22d3ee]/20 to-[#22d3ee]/10" />
          </div>

          {howItWorks.map((item, i) => (
            <Reveal key={item.step} delay={i * 0.1}>
              <div className="surface-l1 rounded-xl p-6 h-full text-center relative">
                {/* Step node */}
                <div className="relative mx-auto w-10 h-10 rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/10 flex items-center justify-center mb-5 relative z-10">
                  <svg className="w-4.5 h-4.5 text-[#22d3ee]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                  </svg>
                </div>
                <span className="data-font text-[10px] font-bold text-[#22d3ee]/30 block mb-2">{item.step}</span>
                <h3 className="font-heading text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-[#8B95A1] mt-3 leading-relaxed">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// USE CASES
// ============================================================================

function UseCasesSection() {
  return (
    <section className="py-24 md:py-32 bg-[#06080A] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#FBBF24] mb-4 block">USE CASES</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">Does this sound like your situation?</h2>
            <p className="text-[#8B95A1] max-w-xl mx-auto">Three common scenarios where Northstar makes the biggest difference.</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {useCases.map((uc, i) => (
            <Reveal key={uc.title} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -3, borderColor: "rgba(251,191,36,0.2)" }}
                transition={{ duration: 0.2 }}
                className="surface-l1 rounded-xl p-6 h-full border border-white/6 group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#FBBF24]/10 flex items-center justify-center mb-4">
                  <span className="data-font text-[10px] font-bold text-[#FBBF24]">0{i + 1}</span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-3">{uc.title}</h3>
                <p className="text-sm text-[#8B95A1] leading-relaxed mb-4">{uc.body}</p>
                <div className="pt-3 border-t border-white/6">
                  <p className="data-font text-[9px] text-[#5C6670] mb-1.5">RECOMMENDED FIX</p>
                  <p className="text-xs text-[#22d3ee] font-medium">{uc.fix}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// BEFORE / AFTER
// ============================================================================

function BeforeAfterSection() {
  return (
    <section className="py-24 md:py-32 bg-[#050816] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">TRANSFORMATION</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white">From vague to conversion-ready.</h2>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          <Reveal>
            <div className="rounded-2xl border border-[#FF8A65]/15 bg-[#FF8A65]/5 p-8 h-full">
              <p className="data-font text-[10px] text-[#FF8A65] mb-6">BEFORE NORTHSTAR</p>
              <div className="space-y-4">
                {["Vague homepage positioning", "Weak or generic CTA", "Trust claims without evidence", "Unclear decision path"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full border border-[#FF8A65]/30 flex items-center justify-center text-[8px] text-[#FF8A65]">✕</span>
                    <span className="text-[#8B95A1] text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="rounded-2xl border border-[#22d3ee]/15 bg-[#22d3ee]/5 p-8 h-full">
              <p className="data-font text-[10px] text-[#22d3ee] mb-6">AFTER NORTHSTAR</p>
              <div className="space-y-4">
                {["Clear positioning signal", "Structured proof hierarchy", "Conversion path designed like a funnel", "Every decision has a visible owner"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full border border-[#22d3ee]/30 bg-[#22d3ee]/10 flex items-center justify-center text-[8px] text-[#22d3ee]">✓</span>
                    <span className="text-[#E8ECF0] text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// OFFER DEFINITION (Upgraded: Color tags + Most Requested)
// ============================================================================

function OfferSection() {
  return (
    <section id="offer" className="section-divider py-24 md:py-32 bg-[#06080A] relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_25%_at_50%_80%,rgba(251,191,36,0.03),transparent)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#FBBF24] mb-4 block">WHAT YOU ACTUALLY GET</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">Three tangible artifacts. No fluff.</h2>
            <p className="text-[#8B95A1] max-w-xl mx-auto">You don't get a report that collects dust. You get named outputs your team can ship.</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: "Signal Report v2.1", body: "A one-page breakdown of where your positioning leaks intent and what to fix first.", tag: "Audit", tagColor: "#FBBF24" },
            { title: "Conversion Path Map", body: "A hero rewrite, CTA sequence, and section order that removes narrative friction.", tag: "Flow", tagColor: "#22d3ee", popular: true },
            { title: "Trust Layer Index", body: "A proof structure showing exactly where evidence should appear and why.", tag: "Evidence", tagColor: "#2dd4bf" },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.1}>
              <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }} className="surface-l1 rounded-xl p-6 h-full border border-white/6 relative">
                {item.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 data-font text-[8px] font-medium text-[#050816] bg-[#22d3ee] rounded-full px-2.5 py-0.5 tracking-wider">MOST REQUESTED</span>
                )}
                <div className="flex items-center justify-between mb-4">
                  <span className="data-font text-[9px] text-[#5C6670]">ARTIFACT</span>
                  <span className="data-font text-[8px] border rounded px-1.5 py-0.5" style={{ color: item.tagColor, borderColor: `${item.tagColor}33`, backgroundColor: `${item.tagColor}0D` }}>{item.tag}</span>
                </div>
                <h3 className="font-heading text-xl font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-[#8B95A1] mt-3 leading-relaxed">{item.body}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// METHODOLOGY
// ============================================================================

function MethodologySection() {
  return (
    <section className="py-24 md:py-32 bg-[#050816] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">METHODOLOGY</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">Signal → Trust → Conversion → Proof</h2>
            <p className="text-[#8B95A1] max-w-xl mx-auto">The sequence matters. Each layer builds on the one before it.</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-4 gap-4">
          {methodologySteps.map((step, i) => (
            <Reveal key={step.label} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="surface-l1 rounded-xl p-5 text-center border border-white/6 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${step.color}40, transparent)` }} />
                <div className="w-8 h-8 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: `${step.color}15`, border: `1px solid ${step.color}30` }}>
                  <span className="data-font text-[10px] font-bold" style={{ color: step.color }}>0{i + 1}</span>
                </div>
                <h3 className="font-heading text-base font-semibold text-white mb-2">{step.label}</h3>
                <p className="text-xs text-[#8B95A1] leading-relaxed">{step.desc}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// STATS COUNTER ROW
// ============================================================================

function StatsSection() {
  return (
    <section className="py-16 md:py-20 bg-[#06080A] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {statsData.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08}>
              <div className="text-center">
                <p className="font-heading text-3xl md:text-4xl font-bold text-white mb-2" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <AnimatedNumber
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.value % 1 !== 0 ? 1 : 0}
                    duration={1200}
                  />
                </p>
                <p className="data-font text-[9px] text-[#5C6670] tracking-wider uppercase">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// PROOF WALL (Upgraded: Testimonials)
// ============================================================================

function ProofSection() {
  return (
    <section id="proof" className="py-24 md:py-32 bg-[#050816] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">PROOF</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">Trust is not added — it is sequenced.</h2>
            <p className="text-[#8B95A1] max-w-xl mx-auto">The strongest pages show what gets captured, what gets routed, and what the buyer should expect next.</p>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-6 mb-12">
          {/* Principles */}
          <Reveal>
            <div className="surface-l1 rounded-xl p-6 h-full">
              <span className="data-font text-[9px] text-[#5C6670]">PRINCIPLES</span>
              <div className="mt-5 space-y-3">
                {["Avoid fake authority.", "Avoid generic CTAs.", "Avoid cluttered hierarchy.", "Keep decision ownership visible."].map((p) => (
                  <motion.div key={p} whileHover={{ x: 2 }} transition={{ duration: 0.15 }} className="flex items-center gap-3 rounded-lg border border-white/6 bg-white/2 px-4 py-3">
                    <span className="w-6 h-6 rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/10 flex items-center justify-center text-[10px] text-[#67e8f9]">✓</span>
                    <span className="text-sm text-[#E8ECF0]">{p}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Evidence Timeline */}
          <Reveal delay={0.15}>
            <div className="surface-l1 rounded-xl p-6 h-full">
              <span className="data-font text-[9px] text-[#5C6670]">EVIDENCE TIMELINE</span>
              <div className="mt-6 space-y-5">
                {["Intake the offer and identify the signal gaps.", "Map the trust texture and the decision path.", "Draft the structure with proof placed where it matters.", "Review the CTA path and the final handoff."].map((step, index) => (
                  <div key={step} className="flex gap-4">
                    <div className="flex flex-col items-center pt-1">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/10 text-xs font-semibold text-[#67e8f9]">0{index + 1}</span>
                      {index < 3 && <span className="mt-1 h-full w-px bg-white/6" />}
                    </div>
                    <div className="pb-2">
                      <h3 className="font-heading text-base font-semibold text-white">{step}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <div className="surface-l1 rounded-xl p-6 border border-white/6 h-full flex flex-col">
                <div className="flex-1">
                  <svg className="w-6 h-6 text-[#22d3ee]/20 mb-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                  <p className="text-sm text-[#8B95A1] leading-relaxed italic">"{t.quote}"</p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/6">
                  <p className="text-sm font-medium text-[#E8ECF0]">{t.name}</p>
                  <p className="text-xs text-[#5C6670] mt-0.5">{t.role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// WHAT NORTHSTAR IS NOT
// ============================================================================

function WhatItsNotSection() {
  return (
    <section className="py-20 md:py-24 bg-[#06080A] relative">
      <div className="relative max-w-6xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-12">
            <span className="data-font text-[10px] font-medium text-[#FF8A65] mb-4 block">CLARITY THROUGH EXCLUSION</span>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-white">What Northstar is NOT</h2>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-4 gap-4">
          {whatItsNot.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <div className="surface-l1 rounded-xl p-5 border border-white/6 text-center">
                <div className="w-8 h-8 rounded-full border border-[#FF8A65]/20 bg-[#FF8A65]/5 flex items-center justify-center mx-auto mb-3">
                  <span className="text-[10px] text-[#FF8A65]">✕</span>
                </div>
                <h3 className="font-heading text-sm font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-[#5C6670] leading-relaxed">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// FAQ SECTION
// ============================================================================

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 md:py-32 bg-[#050816] relative">
      <div className="relative max-w-3xl mx-auto px-6">
        <Reveal>
          <div className="text-center mb-16">
            <span className="data-font text-[10px] font-medium text-[#22d3ee] mb-4 block">FAQ</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white">Common questions</h2>
          </div>
        </Reveal>

        <div className="space-y-3">
          {faqItems.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.05}>
              <div className="surface-l1 rounded-xl border border-white/6 overflow-hidden">
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-sm font-medium text-[#E8ECF0]">{item.q}</span>
                  <motion.svg
                    className="w-4 h-4 text-[#5C6670] shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    animate={{ rotate: openIndex === i ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </motion.svg>
                </button>
                <AnimatePresence>
                  {openIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-0">
                        <p className="text-sm text-[#8B95A1] leading-relaxed">{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// CTA (Upgraded: Pulsing Portal + Trust Seals)
// ============================================================================

function CTASection() {
  return (
    <section id="contact" className="section-divider py-24 md:py-32 bg-[#06080A] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_120%,rgba(103,232,249,0.06),transparent)]" />

      {/* Pulsing portal rings */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <motion.div
          className="w-[500px] h-[500px] rounded-full border border-[#22d3ee]/8"
          animate={{ scale: [1, 1.08, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute inset-8 rounded-full border border-[#22d3ee]/6"
          animate={{ scale: [1, 1.06, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
      </div>

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <Reveal>
          <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">Ready to tighten the narrative and make the next step obvious?</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-lg text-[#8B95A1] mb-10 max-w-xl mx-auto">Share the page, the product, or the launch context. Northstar shapes a sharper structure, stronger trust texture, and a more deliberate conversion path.</p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.a
              href="#"
              className="btn-primary px-8 py-4 rounded-lg text-sm relative"
              animate={{ boxShadow: ["0 0 20px rgba(34,211,238,0.12), 0 0 60px rgba(34,211,238,0.06)", "0 0 35px rgba(34,211,238,0.25), 0 0 80px rgba(34,211,238,0.1)", "0 0 20px rgba(34,211,238,0.12), 0 0 60px rgba(34,211,238,0.06)"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              Request Audit
            </motion.a>
            <a href="#top" className="btn-ghost px-8 py-4 rounded-lg text-sm">Back to Top</a>
          </div>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-10 flex items-center justify-center gap-6">
            {["No commitment required", "Response within 48h", "Concept output"].map((item) => (
              <span key={item} className="data-font text-[8px] text-[#5C6670] flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-[#22d3ee]/30" />
                {item}
              </span>
            ))}
          </div>
          <p className="mt-4 data-font text-[9px] text-[#5C6670]">AUTHORITY ENGINE v2.1 · CONCEPT OUTPUT · NOT A PERFORMANCE CLAIM</p>
        </Reveal>
      </div>
    </section>
  );
}

// ============================================================================
// FOOTER
// ============================================================================

function Footer() {
  return (
    <footer className="py-10 bg-[#050816] border-t border-white/6">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-linear-to-br from-[#67e8f9] to-[#22d3ee] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#050816]" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M12 2.8 14.9 9l6.6.9-4.8 4.7 1.1 6.6L12 18.2 6.2 21.2l1.1-6.6L2.5 9.9 9.1 9 12 2.8Z" />
            </svg>
          </div>
          <span className="text-sm text-[#5C6670]">Northstar Advisory — Concept Build by Logic Forge</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#signal" className="text-xs text-[#5C6670] hover:text-[#8B95A1] transition-colors">Signal</a>
          <a href="#map" className="text-xs text-[#5C6670] hover:text-[#8B95A1] transition-colors">Map</a>
          <a href="#faq" className="text-xs text-[#5C6670] hover:text-[#8B95A1] transition-colors">FAQ</a>
          <span className="text-xs text-[#5C6670]/60">© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
  const [blueprintMode, setBlueprintMode] = useState(true);
  const [selectedTab, setSelectedTab] = useState<HeroTab>(heroTabs[0]);
  const [selectedBusinessId, setSelectedBusinessId] = useState(businessTypes[0].id);
  const [loaded, setLoaded] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time: number) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    return () => {
      lenis.destroy();
    };
  }, []);

  // Show sticky CTA after scrolling past hero
  useEffect(() => {
    const handler = () => {
      setShowStickyCta(window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      <StarField />
      <FloatingOrbs />
      <ScrollProgress />

      <div
        className={`noise-overlay min-h-screen bg-[#050816] relative ${
          blueprintMode
            ? "bg-[image:linear-gradient(rgba(103,232,249,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(103,232,249,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"
            : ""
        }`}
      >
        <Navigation blueprintMode={blueprintMode} setBlueprintMode={setBlueprintMode} />

        <main>
          <HeroSection selectedTab={selectedTab} setSelectedTab={setSelectedTab} loaded={loaded} />
          <MicroInsight text={microInsights[0]} />
          <SignalSection />
          <MicroInsight text={microInsights[1]} />
          <MapSection selectedBusinessId={selectedBusinessId} onSelectBusiness={setSelectedBusinessId} />
          <HowItWorksSection />
          <UseCasesSection />
          <MicroInsight text={microInsights[2]} />
          <BeforeAfterSection />
          <OfferSection />
          <MethodologySection />
          <StatsSection />
          <ProofSection />
          <WhatItsNotSection />
          <FAQSection />
          <CTASection />
        </main>

        <Footer />
      </div>

      <StickyCtaBar show={showStickyCta} />
    </>
  );
}