/*
 * GIS Ltd — Homepage
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Sections: Hero, Impact Counters, About Snapshot, Services, Flagship Programs,
 *           How We Work, Events, Testimonials, Who We Serve, Newsletter, Final CTA
 */

import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useInView, useAnimation } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Calendar, Users, Building2, TrendingUp, Award, ChevronLeft, ChevronRight, Quote, Mail } from "lucide-react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// ─── Animation Helpers ────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Impact Counter ────────────────────────────────────────────────────────────
function Counter({ end, suffix = "", label }: { end: number; suffix?: string; label: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end]);

  return (
    <div ref={ref} className="text-center">
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 700, color: "#7FBF3F", lineHeight: 1 }}>
        {count}{suffix}
      </div>
      <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.6)", marginTop: "0.5rem" }}>
        {label}
      </div>
    </div>
  );
}

// ─── Section Label ─────────────────────────────────────────────────────────────
function SectionLabel({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
      <span style={{
        fontFamily: "'Montserrat', sans-serif",
        fontSize: "0.65rem",
        fontWeight: 700,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color: "#7FBF3F",
      }}>
        {children}
      </span>
    </div>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex items-center"
      style={{
        backgroundImage: `url(/site-images/home-hero.jpg)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(105deg, rgba(10,26,18,0.92) 0%, rgba(10,26,18,0.75) 55%, rgba(10,26,18,0.4) 100%)" }} />

      {/* Geometric accent line */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div style={{ position: "absolute", top: "15%", left: 0, width: "35%", height: "1px", backgroundColor: "rgba(127,191,63,0.3)" }} />
        <div style={{ position: "absolute", bottom: "20%", right: 0, width: "25%", height: "1px", backgroundColor: "rgba(127,191,63,0.2)" }} />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <SectionLabel>Nairobi, Kenya · Est. 2018</SectionLabel>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)",
              fontWeight: 700,
              color: "#F5F0E8",
              lineHeight: 1.15,
              marginBottom: "1.5rem",
            }}
          >
            Igniting Progress.<br />
            <span style={{ color: "#7FBF3F" }}>Expanding Influence.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "clamp(1rem, 1.8vw, 1.15rem)",
              color: "rgba(245,240,232,0.78)",
              lineHeight: 1.8,
              marginBottom: "2.5rem",
              maxWidth: "560px",
            }}
          >
            Global Impactive Solutions delivers strategic consulting, world-class events, communications excellence, and leadership transformation — built for organisations that demand results.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75 }}
            className="flex flex-wrap gap-4"
          >
            <Link href="/contact">
              <button className="gis-btn-gold">Book a Consultation</button>
            </Link>
            <Link href="/services">
              <button className="gis-btn-outline flex items-center gap-2">
                Explore Services <ArrowRight size={14} />
              </button>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", letterSpacing: "0.2em", color: "rgba(245,240,232,0.4)", textTransform: "uppercase" }}>Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          style={{ width: "1px", height: "40px", backgroundColor: "rgba(127,191,63,0.5)" }}
        />
      </motion.div>
    </section>
  );
}

// ─── Impact Counters ───────────────────────────────────────────────────────────
function ImpactSection() {
  const stats = [
    { end: 120, suffix: "+", label: "Events Delivered" },
    { end: 50000, suffix: "+", label: "Lives Impacted" },
    { end: 300, suffix: "+", label: "SMEs Empowered" },
    { end: 1500, suffix: "+", label: "Leaders Developed" },
  ];

  return (
    <section style={{ backgroundColor: "#0F2B1E" }} className="py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
          {stats.map((stat, i) => (
            <FadeUp key={stat.label} delay={i * 0.1}>
              <div className="relative text-center py-6 px-4">
                {i < stats.length - 1 && (
                  <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-12" style={{ backgroundColor: "rgba(127,191,63,0.2)" }} />
                )}
                <Counter end={stat.end} suffix={stat.suffix} label={stat.label} />
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── About Snapshot ────────────────────────────────────────────────────────────
function AboutSnapshot() {
  return (
    <section className="py-24 section-light">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeUp>
            <div>
              <SectionLabel>About GIS</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2, marginBottom: "1.5rem" }}>
                A Firm Built on<br />
                <span style={{ color: "#7FBF3F" }}>Consequence & Craft</span>
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#3a4a5c", lineHeight: 1.85, marginBottom: "1.25rem", fontSize: "0.95rem" }}>
                Global Impactive Solutions Ltd (GIS) is a Nairobi-based strategic consulting and solutions firm. We work at the intersection of strategy, communications, and leadership — partnering with governments, corporations, NGOs, and ambitious entrepreneurs to drive measurable impact.
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#3a4a5c", lineHeight: 1.85, marginBottom: "2rem", fontSize: "0.95rem" }}>
                Our work is defined by rigour, discretion, and a commitment to outcomes that outlast the engagement. From boardroom strategy to flagship national events, we bring the same standard of excellence to every mandate.
              </p>
              <Link href="/about">
                <button className="gis-btn-gold-outline flex items-center gap-2">
                  Our Story <ArrowRight size={14} />
                </button>
              </Link>
            </div>
          </FadeUp>

          <FadeUp delay={0.2}>
            <div className="relative">
              <div
                className="relative overflow-hidden"
                style={{ aspectRatio: "4/3" }}
              >
                <img
                  src="/gis-home.png"
                  alt="GIS boardroom — Nairobi"
                  className="w-full h-full object-cover"
                />
                {/* Corner accent */}
                <div style={{ position: "absolute", top: "-10px", left: "-10px", width: "40px", height: "40px", borderTop: "2px solid #7FBF3F", borderLeft: "2px solid #7FBF3F" }} />
                <div style={{ position: "absolute", bottom: "-10px", right: "-10px", width: "40px", height: "40px", borderBottom: "2px solid #7FBF3F", borderRight: "2px solid #7FBF3F" }} />
              </div>
              {/* Floating stat card */}
              <div
                className="absolute -bottom-6 -left-6 p-5 hidden lg:block"
                style={{ backgroundColor: "#0A1A12", border: "1px solid rgba(127,191,63,0.2)", minWidth: "180px" }}
              >
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#7FBF3F" }}>7+</div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.6)", marginTop: "0.25rem" }}>
                  Years of Impact
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Services Section ──────────────────────────────────────────────────────────
const services = [
  {
    icon: TrendingUp,
    title: "Strategic Planning & Advisory",
    description: "We partner with leadership teams to craft actionable strategies, navigate complexity, and position organisations for sustained competitive advantage.",
    href: "/services#strategic",
    tag: "01",
  },
  {
    icon: Calendar,
    title: "Event Management",
    description: "From intimate executive roundtables to large-scale national conferences and galas — we design and deliver events that leave a lasting impression.",
    href: "/services#events",
    tag: "02",
  },
  {
    icon: Users,
    title: "Public Relations & Communications",
    description: "Strategic narrative crafting, media relations, crisis communications, and brand positioning that shapes perception and builds enduring reputation.",
    href: "/services#pr",
    tag: "03",
  },
  {
    icon: Award,
    title: "Leadership Development",
    description: "Transformative programmes that build the mindset, skills, and networks of tomorrow's leaders — from emerging talent to C-suite executives.",
    href: "/services#leadership",
    tag: "04",
  },
];

function ServicesSection() {
  return (
    <section className="py-24 section-dark">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="mb-14">
            <SectionLabel>What We Do</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
              Four Pillars of<br />
              <span style={{ color: "#7FBF3F" }}>Transformative Impact</span>
            </h2>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, i) => (
            <FadeUp key={service.title} delay={i * 0.1}>
              <Link href={service.href}>
                <div
                  className="group relative p-8 transition-all duration-300 cursor-pointer"
                  style={{
                    backgroundColor: "#123122",
                    border: "1px solid rgba(127,191,63,0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "rgba(127,191,63,0.35)";
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(127,191,63,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-12 h-12 flex items-center justify-center" style={{ backgroundColor: "rgba(127,191,63,0.1)", border: "1px solid rgba(127,191,63,0.2)" }}>
                      <service.icon size={20} style={{ color: "#7FBF3F" }} />
                    </div>
                    <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "3rem", fontWeight: 700, color: "rgba(127,191,63,0.08)", lineHeight: 1 }}>
                      {service.tag}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.75rem", lineHeight: 1.3 }}>
                    {service.title}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.875rem", lineHeight: 1.75, marginBottom: "1.25rem" }}>
                    {service.description}
                  </p>
                  <div className="flex items-center gap-2" style={{ color: "#7FBF3F", fontFamily: "'Montserrat', sans-serif", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    Learn More <ArrowRight size={12} />
                  </div>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>

        <FadeUp delay={0.4}>
          <div className="mt-10 text-center">
            <Link href="/services">
              <button className="gis-btn-gold">View All Services</button>
            </Link>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Flagship Programs ─────────────────────────────────────────────────────────
function FlagshipPrograms() {
  const programs = [
    {
      code: "SGIH",
      name: "Strategic Growth & Innovation Hub",
      description: "A comprehensive consulting solution that transforms how organisations plan, innovate, and grow. SGIH combines cutting-edge methodologies with practical implementation support, featuring AI-driven strategic planning, business model innovation, ESG integration, and executive leadership development.",
      tags: ["Strategic Planning", "AI-Driven", "Digital Transformation", "Executive Development"],
      img: "/programs/sgih.jpeg",
    },
    {
      code: "RIA",
      name: "Reputation & Influence Accelerator",
      description: "Our integrated public relations and brand management solution designed to build, protect, and amplify organisational influence in competitive markets. RIA expertise includes crisis communication, authentic storytelling, strategic media relations, and digital identity strengthening.",
      tags: ["PR & Communications", "Brand Management", "Crisis Response", "Digital Presence"],
      img: "/programs/ria.png",
    },
    {
      code: "SEEM",
      name: "Smart Event & Experience Management",
      description: "Seamlessly blending in-person and virtual experiences with immersive technologies and eco-conscious planning. Our event expertise spans hybrid & physical events, sustainable practices, VR/AR integration, and real-time attendee analytics for continuous ROI improvement.",
      tags: ["Hybrid Events", "Immersive Tech", "Eco-Conscious", "Analytics-Driven"],
      img: "/programs/seem.png",
    },
  ];

  return (
    <section className="py-24 section-light">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="mb-14">
            <SectionLabel>Flagship Programs</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
              Signature Platforms That<br />
              <span style={{ color: "#7FBF3F" }}>Define the Conversation</span>
            </h2>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {programs.map((prog, i) => (
            <FadeUp key={prog.code} delay={i * 0.15}>
              <div
                className="overflow-hidden h-full"
                style={{ border: "1px solid rgba(10,26,18,0.1)", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}
              >
                <div className="relative h-52 overflow-hidden">
                  <img src={prog.img} alt={prog.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(10,26,18,0.8) 0%, transparent 60%)" }} />
                  <div className="absolute bottom-4 left-5">
                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#7FBF3F", letterSpacing: "0.05em" }}>
                      {prog.code}
                    </span>
                  </div>
                </div>
                <div className="p-7" style={{ backgroundColor: "#ffffff" }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#0A1A12", marginBottom: "0.75rem", lineHeight: 1.3 }}>
                    {prog.name}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "#4a5568", fontSize: "0.875rem", lineHeight: 1.8, marginBottom: "1.25rem" }}>
                    {prog.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {prog.tags.map((tag) => (
                      <span key={tag} style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", backgroundColor: "rgba(127,191,63,0.08)", color: "#7FBF3F", padding: "0.25rem 0.6rem", border: "1px solid rgba(127,191,63,0.2)" }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link href="/events">
                    <button className="gis-btn-gold-outline text-xs flex items-center gap-2">
                      Learn More <ArrowRight size={12} />
                    </button>
                  </Link>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How We Work ──────────────────────────────────────────────────────────────
function HowWeWork() {
  const steps = [
    { num: "01", title: "Discovery & Diagnosis", desc: "We invest time understanding your context, challenges, and aspirations before proposing any solution." },
    { num: "02", title: "Strategic Design", desc: "Our team crafts a bespoke approach — drawing on sector expertise, data, and creative thinking." },
    { num: "03", title: "Execution Excellence", desc: "We deploy with precision, managing every detail to ensure flawless delivery and measurable outcomes." },
    { num: "04", title: "Impact & Iteration", desc: "We measure, report, and refine — ensuring every engagement builds lasting capability and value." },
  ];

  return (
    <section className="py-24 section-navy">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="mb-14">
            <SectionLabel>Our Approach</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
              How We Work
            </h2>
          </div>
        </FadeUp>

        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-8 left-0 right-0 h-px" style={{ backgroundColor: "rgba(127,191,63,0.2)", top: "2rem" }} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <FadeUp key={step.num} delay={i * 0.12}>
                <div className="relative">
                  <div
                    className="w-14 h-14 flex items-center justify-center mb-6 relative z-10"
                    style={{ backgroundColor: "#0F2B1E", border: "1px solid rgba(127,191,63,0.3)" }}
                  >
                    <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#7FBF3F" }}>
                      {step.num}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.6rem" }}>
                    {step.title}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.85rem", lineHeight: 1.75 }}>
                    {step.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Events Showcase ───────────────────────────────────────────────────────────
const featuredEvents = [
  {
    title: "East Africa Leadership Summit 2025",
    date: "15 March 2024",
    location: "Nairobi, Kenya",
    category: "Summit",
    img: "/site-images/summit-home-event-cards-events-pages.jpeg",
    status: "past",
  },
  {
    title: "Resilience & Impact Awards Gala",
    date: "28 April 2025",
    location: "Nairobi, Kenya",
    category: "Awards",
    img: "/site-images/awards.jpg",
    status: "past",
  },
  {
    title: "SME Growth Accelerator Forum",
    date: "10 February 2023",
    location: "Nairobi, Kenya",
    category: "Forum",
    img: "/site-images/forum.jpg",
    status: "past",
  },
  {
    title: "Corporate Communications Masterclass",
    date: "5 January 2024",
    location: "Virtual + Nairobi",
    category: "Masterclass",
    img: "/site-images/masterclass.jpg",
    status: "past",
  },
];

function EventsShowcase() {
  return (
    <section className="py-24 section-dark">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-14 gap-4">
            <div>
              <SectionLabel>Events</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Where Ideas Become<br />
                <span style={{ color: "#7FBF3F" }}>Movements</span>
              </h2>
            </div>
            <Link href="/events">
              <button className="gis-btn-outline flex items-center gap-2 whitespace-nowrap">
                All Events <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredEvents.map((event, i) => (
            <FadeUp key={event.title} delay={i * 0.08}>
              <div
                className="group overflow-hidden cursor-pointer"
                style={{ border: "1px solid rgba(127,191,63,0.1)" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(127,191,63,0.3)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(127,191,63,0.1)"; }}
              >
                <div className="relative h-44 overflow-hidden">
                  <img src={event.img} alt={event.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(10,26,18,0.7) 0%, transparent 60%)" }} />
                  <div className="absolute top-3 left-3">
                    <span
                      style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: "0.6rem",
                        fontWeight: 700,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        padding: "0.2rem 0.5rem",
                        backgroundColor: "rgba(26,107,92,0.9)",
                        color: "#F5F0E8",
                      }}
                    >
                      Past
                    </span>
                  </div>
                </div>
                <div className="p-5" style={{ backgroundColor: "#123122" }}>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.4rem" }}>
                    {event.category}
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "0.95rem", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.35, marginBottom: "0.6rem" }}>
                    {event.title}
                  </h3>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "rgba(245,240,232,0.5)" }}>
                    {event.date} · {event.location}
                  </div>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────────────────────
const testimonials = [
  {
    quote: "GIS transformed our annual conference from a routine gathering into a landmark event that generated significant media coverage and tangible business outcomes. Their attention to detail is extraordinary.",
    name: "Catherine M.",
    title: "CEO, PanAfrica Enterprise Group",
    org: "Corporate Sector",
  },
  {
    quote: "The strategic advisory work GIS delivered gave our board a clarity of direction we had been seeking for two years. Their approach is rigorous, practical, and deeply contextualised for the African market.",
    name: "James O.",
    title: "Board Chair, East Africa Development Trust",
    org: "NGO Sector",
  },
  {
    quote: "Our leadership team emerged from the GIS development programme fundamentally changed. The curriculum was world-class, the facilitation exceptional, and the results have been measurable.",
    name: "Amina K.",
    title: "HR Director, Horizon Financial Services",
    org: "Financial Services",
  },
  {
    quote: "GIS managed our product launch event with a level of professionalism that exceeded our expectations. They understood our brand, our audience, and delivered an experience that resonated.",
    name: "David N.",
    title: "Marketing Director, NexaTech Africa",
    org: "Technology Sector",
  },
];

function TestimonialsSection() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? testimonials.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1));

  return (
    <section className="py-24 section-light">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="mb-14 text-center">
            <SectionLabel>Testimonials</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
              What Our Clients Say
            </h2>
          </div>
        </FadeUp>

        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Quote size={48} style={{ color: "rgba(127,191,63,0.15)", marginBottom: "1.5rem" }} />
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "clamp(1.05rem, 2vw, 1.25rem)", color: "#0A1A12", lineHeight: 1.8, marginBottom: "2rem" }}>
                "{testimonials[current].quote}"
              </p>
              <div className="flex items-center gap-4">
                <div style={{ width: "40px", height: "1px", backgroundColor: "#7FBF3F" }} />
                <div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.8rem", color: "#0A1A12" }}>
                    {testimonials[current].name}
                  </div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "#6b7280" }}>
                    {testimonials[current].title}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between mt-10">
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className="transition-all duration-200"
                  style={{ width: i === current ? "24px" : "8px", height: "2px", backgroundColor: i === current ? "#7FBF3F" : "rgba(127,191,63,0.3)" }}
                />
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={prev} className="w-10 h-10 flex items-center justify-center transition-all duration-200" style={{ border: "1px solid rgba(10,26,18,0.2)" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#7FBF3F"; e.currentTarget.style.color = "#7FBF3F"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(10,26,18,0.2)"; e.currentTarget.style.color = ""; }}>
                <ChevronLeft size={16} />
              </button>
              <button onClick={next} className="w-10 h-10 flex items-center justify-center transition-all duration-200" style={{ border: "1px solid rgba(10,26,18,0.2)" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#7FBF3F"; e.currentTarget.style.color = "#7FBF3F"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(10,26,18,0.2)"; e.currentTarget.style.color = ""; }}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Who We Serve ──────────────────────────────────────────────────────────────
function WhoWeServe() {
  const clients = [
    { icon: Building2, label: "Corporations & Multinationals" },
    { icon: Users, label: "Government & Public Sector" },
    { icon: Award, label: "NGOs & Development Organisations" },
    { icon: TrendingUp, label: "SMEs & Entrepreneurs" },
    { icon: Calendar, label: "Associations & Professional Bodies" },
    { icon: ArrowRight, label: "Educational Institutions" },
  ];

  return (
    <section className="py-24 section-dark">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="mb-14 text-center">
            <SectionLabel>Our Clients</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
              Who We Serve
            </h2>
          </div>
        </FadeUp>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {clients.map((client, i) => (
            <FadeUp key={client.label} delay={i * 0.07}>
              <div
                className="flex flex-col items-center text-center p-6 transition-all duration-300"
                style={{ border: "1px solid rgba(127,191,63,0.1)", backgroundColor: "#123122" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(127,191,63,0.3)"; e.currentTarget.style.backgroundColor = "#0F2B1E"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(127,191,63,0.1)"; e.currentTarget.style.backgroundColor = "#123122"; }}
              >
                <client.icon size={22} style={{ color: "#7FBF3F", marginBottom: "0.75rem" }} />
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(245,240,232,0.7)", lineHeight: 1.5 }}>
                  {client.label}
                </span>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Final CTA Banner ──────────────────────────────────────────────────────────
function FinalCTA() {
  return (
    <section
      className="relative py-24 overflow-hidden"
      style={{ backgroundColor: "#0F2B1E" }}
    >
      {/* Geometric accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div style={{ position: "absolute", top: 0, right: "10%", width: "1px", height: "100%", backgroundColor: "rgba(127,191,63,0.08)" }} />
        <div style={{ position: "absolute", top: 0, right: "30%", width: "1px", height: "100%", backgroundColor: "rgba(127,191,63,0.04)" }} />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <FadeUp>
          <SectionLabel>Ready to Begin?</SectionLabel>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2, marginBottom: "1.25rem" }}>
            Let's Build Something<br />
            <span style={{ color: "#7FBF3F" }}>Consequential Together</span>
          </h2>
          <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.65)", fontSize: "1rem", lineHeight: 1.8, maxWidth: "520px", margin: "0 auto 2.5rem" }}>
            Whether you need strategic counsel, a world-class event, or a leadership transformation programme — we're ready to engage.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/contact">
              <button className="gis-btn-gold">Book a Consultation</button>
            </Link>
            <Link href="/services">
              <button className="gis-btn-outline">Request a Proposal</button>
            </Link>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Newsletter Section ───────────────────────────────────────────────────────
function NewsletterSection() {
  const [email, setEmail] = useState("");
  const newsletterMutation = trpc.newsletter.subscribe.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        await newsletterMutation.mutateAsync({ email });
        toast.success("Thank you for subscribing! You'll receive our next insights edition soon.");
        setEmail("");
      } catch (error) {
        toast.error("Failed to subscribe. Please try again.");
      }
    }
  };

  return (
    <section className="py-20" style={{ backgroundColor: "#0A1A12", borderTop: "1px solid rgba(127,191,63,0.12)" }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <FadeUp>
            <div className="flex items-center gap-3 mb-4">
              <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
              <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#7FBF3F" }}>
                Stay Informed
              </span>
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2, marginBottom: "0.75rem" }}>
              The GIS Insights Newsletter
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.9rem", lineHeight: 1.8 }}>
              Strategy, leadership, and African business perspectives — delivered monthly to your inbox.
            </p>
          </FadeUp>
          <FadeUp delay={0.15}>
            <form onSubmit={handleSubmit} className="flex gap-0">
              <div className="flex items-center gap-3 flex-1" style={{ backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid rgba(127,191,63,0.2)", borderRight: "none", paddingLeft: "1rem" }}>
                <Mail size={15} style={{ color: "rgba(127,191,63,0.6)", flexShrink: 0 }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  style={{ flex: 1, padding: "0.875rem 0.5rem", backgroundColor: "transparent", border: "none", color: "rgba(245,240,232,0.9)", fontFamily: "'Inter', sans-serif", fontSize: "0.875rem", outline: "none" }}
                />
              </div>
              <button type="submit" className="gis-btn-gold px-6 whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Scroll Showcase ───────────────────────────────────────────────────────────
function ScrollShowcase() {
  return (
    <section className="section-dark overflow-hidden">
      <ContainerScroll
        titleComponent={
          <div className="mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
              <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#7FBF3F" }}>
                Our Work in Action
              </span>
              <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
              Delivering Excellence<br />
              <span style={{ color: "#7FBF3F" }}>Across Every Mandate</span>
            </h2>
          </div>
        }
      >
        <div className="w-full h-full relative overflow-hidden">
          <img
            src="/site-images/home-scroll-showcase2.jpeg"
            alt="GIS Events — Excellence in Delivery"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(10,26,18,0.8) 0%, transparent 50%)" }} />
          <div className="absolute bottom-8 left-8 right-8">
            <div className="grid grid-cols-3 gap-4">
              {[
                { num: "120+", label: "Events Delivered" },
                { num: "50K+", label: "Lives Impacted" },
                { num: "1,500+", label: "Leaders Developed" },
              ].map((stat) => (
                <div key={stat.label} className="text-center p-4" style={{ backgroundColor: "rgba(10,26,18,0.8)", border: "1px solid rgba(127,191,63,0.2)" }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#7FBF3F" }}>{stat.num}</div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,240,232,0.6)", marginTop: "0.25rem" }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ContainerScroll>
    </section>
  );
}

// ─── Main Home Page ────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <HeroSection />
      <ImpactSection />
      <AboutSnapshot />
      <ServicesSection />
      <FlagshipPrograms />
      <HowWeWork />
      <EventsShowcase />
      <ScrollShowcase />
      <TestimonialsSection />
      <WhoWeServe />
      <NewsletterSection />
      <FinalCTA />
      <Footer />
    </div>
  );
}

