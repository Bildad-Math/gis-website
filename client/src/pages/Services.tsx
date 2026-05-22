/*
 * GIS Ltd — Services Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Four service pillars with detailed deliverables + Request a Proposal CTA
 */

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import { TrendingUp, Calendar, Users, Award, CheckCircle, ArrowRight, Send } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 50 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }} className={className}>
      {children}
    </motion.div>
  );
}

function SectionLabel({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
      <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#7FBF3F" }}>
        {children}
      </span>
    </div>
  );
}

const services = [
  {
    id: "strategic",
    icon: TrendingUp,
    num: "01",
    title: "Strategic Planning & Advisory",
    tagline: "Clarity of direction. Confidence in execution.",
    description: "We partner with boards, executive teams, and leadership groups to develop strategies that are analytically rigorous, practically executable, and genuinely transformative. Our advisory work spans organisational strategy, market entry, stakeholder engagement, and institutional strengthening.",
    deliverables: [
      "Organisational strategy development & facilitation",
      "Market entry & expansion advisory",
      "Stakeholder mapping & engagement strategy",
      "Board advisory & governance support",
      "Policy analysis & advocacy strategy",
      "Institutional capacity assessments",
      "Strategic planning retreats & workshops",
      "Performance frameworks & KPI design",
    ],
    img: "/site-images/about-hero-services-stragegic.jpg",
    bgDark: true,
  },
  {
    id: "events",
    icon: Calendar,
    num: "02",
    title: "Event Management",
    tagline: "Every detail. Every moment. Every impression.",
    description: "From intimate executive roundtables to large-scale national conferences, awards galas, and product launches — we design and deliver events that create lasting impressions, generate meaningful connections, and achieve measurable objectives. Our end-to-end event management service covers concept through to post-event evaluation.",
    deliverables: [
      "Event concept development & creative direction",
      "Venue sourcing & logistics management",
      "Speaker & VIP management",
      "Programme design & agenda facilitation",
      "Branding, décor & experiential design",
      "Audio-visual & technical production",
      "Media & communications management",
      "Sponsorship activation & management",
      "Post-event reporting & impact assessment",
    ],
    img: "/site-images/home-scroll-showcase2.jpeg",
    bgDark: false,
  },
  {
    id: "pr",
    icon: Users,
    num: "03",
    title: "Public Relations & Communications",
    tagline: "Shaping perception. Building reputation.",
    description: "In a world where narrative is everything, we help organisations communicate with clarity, consistency, and conviction. Our communications practice spans strategic PR, media relations, crisis communications, digital communications, and brand positioning — always grounded in insight and executed with precision.",
    deliverables: [
      "Communications strategy development",
      "Media relations & press office management",
      "Crisis communications & reputation management",
      "Brand positioning & messaging frameworks",
      "Content strategy & editorial planning",
      "Social media strategy & management",
      "Thought leadership development",
      "Internal communications strategy",
      "Stakeholder communications programmes",
    ],
    img: "/site-images/services-pr.jpg",
    bgDark: true,
  },
  {
    id: "leadership",
    icon: Award,
    num: "04",
    title: "Leadership Development",
    tagline: "Building the leaders Africa needs.",
    description: "Our leadership development practice designs and delivers transformative programmes that build the mindset, skills, and networks of tomorrow's leaders. From emerging talent to C-suite executives, we offer bespoke coaching, facilitated learning journeys, and structured development programmes grounded in the African context.",
    deliverables: [
      "Executive coaching (individual & team)",
      "Leadership assessment & 360° feedback",
      "Bespoke leadership development programmes",
      "Emerging leaders & talent development",
      "Board effectiveness & governance training",
      "Facilitation skills & presentation coaching",
      "Women in leadership programmes",
      "Youth leadership initiatives",
      "Mentorship programme design & facilitation",
    ],
    img: "/site-images/services-leadership.jpg",
    bgDark: false,
  },
];

function ServiceBlock({ service, index }: { service: typeof services[0]; index: number }) {
  const isEven = index % 2 === 0;
  return (
    <section
      id={service.id}
      className="py-24"
      style={{ backgroundColor: service.bgDark ? "#0A1A12" : "#F8F6F2" }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-16 items-center ${!isEven ? "lg:flex-row-reverse" : ""}`}>
          <FadeUp className={!isEven ? "lg:order-2" : ""}>
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 flex items-center justify-center" style={{ backgroundColor: "rgba(127,191,63,0.1)", border: "1px solid rgba(127,191,63,0.25)" }}>
                  <service.icon size={20} style={{ color: "#7FBF3F" }} />
                </div>
                <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "3.5rem", fontWeight: 700, color: "rgba(127,191,63,0.1)", lineHeight: 1 }}>
                  {service.num}
                </span>
              </div>
              <SectionLabel>{`Service ${service.num}`}</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 700, color: service.bgDark ? "#F5F0E8" : "#0A1A12", lineHeight: 1.2, marginBottom: "0.75rem" }}>
                {service.title}
              </h2>
              <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", color: "#7FBF3F", fontSize: "1rem", marginBottom: "1.25rem" }}>
                {service.tagline}
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif", color: service.bgDark ? "rgba(245,240,232,0.7)" : "#4a5568", fontSize: "0.9rem", lineHeight: 1.85, marginBottom: "1.75rem" }}>
                {service.description}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-7">
                {service.deliverables.map((item) => (
                  <div key={item} className="flex items-start gap-2.5">
                    <CheckCircle size={13} style={{ color: "#7FBF3F", marginTop: "3px", flexShrink: 0 }} />
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.8rem", color: service.bgDark ? "rgba(245,240,232,0.65)" : "#4a5568", lineHeight: 1.5 }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
              <Link href="/contact">
                <button className="gis-btn-gold flex items-center gap-2">
                  Request a Proposal <ArrowRight size={14} />
                </button>
              </Link>
            </div>
          </FadeUp>

          <FadeUp delay={0.2} className={!isEven ? "lg:order-1" : ""}>
            <div className="relative">
              <div className="overflow-hidden" style={{ aspectRatio: "4/3" }}>
                <img src={service.img} alt={service.title} className="w-full h-full object-cover" />
              </div>
              <div style={{ position: "absolute", top: "-10px", right: "-10px", width: "40px", height: "40px", borderTop: "2px solid #7FBF3F", borderRight: "2px solid #7FBF3F" }} />
              <div style={{ position: "absolute", bottom: "-10px", left: "-10px", width: "40px", height: "40px", borderBottom: "2px solid #7FBF3F", borderLeft: "2px solid #7FBF3F" }} />
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

function FlagshipPrograms() {
  const programs = [
    {
      code: "SGIH",
      name: "Strategic Growth & Innovation Hub",
      description: "A comprehensive consulting solution transforming how organisations plan, innovate, and grow.",
      capabilities: [
        "AI-driven strategic planning and scenario modelling",
        "Business model innovation and digital transformation",
        "ESG and sustainability integration frameworks",
        "Executive leadership development and advisory services"
      ]
    },
    {
      code: "RIA",
      name: "Reputation & Influence Accelerator",
      description: "Our integrated public relations and brand management solution designed to build, protect, and amplify organisational influence.",
      capabilities: [
        "Crisis communication and rapid response strategies",
        "Authentic storytelling and narrative development",
        "Strategic media relations and thought leadership",
        "Digital identity strengthening and influencer partnerships"
      ]
    },
    {
      code: "SEEM",
      name: "Smart Event & Experience Management",
      description: "Seamlessly blending in-person and virtual experiences with immersive technologies and eco-conscious practices.",
      capabilities: [
        "Hybrid & physical event design and execution",
        "Eco-conscious planning and carbon-neutral solutions",
        "Immersive technologies (VR, AR, interactive platforms)",
        "Real-time attendee analytics and ROI measurement"
      ]
    }
  ];

  return (
    <section className="py-24 section-light">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="text-center mb-14">
            <SectionLabel>Integrated Solutions</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2, marginBottom: "1rem" }}>
              Flagship Programs
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#4a5568", fontSize: "0.95rem", lineHeight: 1.8, maxWidth: "600px", margin: "0 auto" }}>
              Comprehensive solutions that combine our four core services into powerful, integrated programmes designed to drive measurable transformation.
            </p>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {programs.map((prog, i) => (
            <FadeUp key={prog.code} delay={i * 0.1}>
              <div className="h-full" style={{ backgroundColor: "#ffffff", border: "1px solid rgba(10,26,18,0.08)", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
                <div style={{ padding: "2rem", borderBottom: "3px solid #7FBF3F" }}>
                  <div style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "#7FBF3F",
                    marginBottom: "0.5rem"
                  }}>
                    Programme
                  </div>
                  <h3 style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1.3rem",
                    fontWeight: 700,
                    color: "#0A1A12",
                    marginBottom: "0.5rem"
                  }}>
                    {prog.name}
                  </h3>
                  <div style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "2rem",
                    fontWeight: 800,
                    color: "rgba(127,191,63,0.15)",
                    marginTop: "0.75rem"
                  }}>
                    {prog.code}
                  </div>
                </div>
                <div style={{ padding: "2rem" }}>
                  <p style={{
                    fontFamily: "'Inter', sans-serif",
                    color: "#4a5568",
                    fontSize: "0.9rem",
                    lineHeight: 1.8,
                    marginBottom: "1.5rem"
                  }}>
                    {prog.description}
                  </p>
                  <div style={{ marginBottom: "1.5rem" }}>
                    <p style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      color: "#7FBF3F",
                      marginBottom: "1rem"
                    }}>
                      Core Capabilities
                    </p>
                    <ul className="space-y-2">
                      {prog.capabilities.map((cap, j) => (
                        <li key={j} className="flex gap-3">
                          <CheckCircle size={14} style={{ color: "#7FBF3F", flexShrink: 0, marginTop: "3px" }} />
                          <span style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: "0.8rem",
                            color: "#4a5568",
                            lineHeight: 1.6
                          }}>
                            {cap}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href="/contact">
                    <button className="gis-btn-gold-outline text-xs w-full flex items-center justify-center gap-2">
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

function ProposalForm() {
  const [form, setForm] = useState({ name: "", org: "", email: "", phone: "", service: "", message: "" });
  const proposalMutation = trpc.proposals.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await proposalMutation.mutateAsync({
        fullName: form.name,
        organisation: form.org,
        email: form.email,
        phone: form.phone || undefined,
        serviceInterest: form.service,
        description: form.message,
      });
      toast.success("Thank you! We'll review your proposal request and be in touch within 2 business days.");
      setForm({ name: "", org: "", email: "", phone: "", service: "", message: "" });
    } catch {
      toast.error("Failed to submit request. Please try again.");
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.75rem 1rem",
    backgroundColor: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(127,191,63,0.2)",
    color: "rgba(245,240,232,0.9)",
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.875rem",
    outline: "none",
  };

  return (
    <section className="py-24 section-navy">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <FadeUp>
            <div className="text-center mb-12">
              <SectionLabel>Get Started</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Request a Proposal
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.9rem", lineHeight: 1.8, marginTop: "0.75rem" }}>
                Tell us about your needs and we'll prepare a tailored proposal within 2 business days.
              </p>
            </div>
          </FadeUp>

          <FadeUp delay={0.15}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input style={inputStyle} placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input style={inputStyle} placeholder="Organisation *" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="email" style={inputStyle} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <input style={inputStyle} placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <select
                style={{ ...inputStyle, cursor: "pointer" }}
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                required
              >
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Service of Interest *</option>
                <option value="strategic" style={{ backgroundColor: "#0F2B1E" }}>Strategic Planning & Advisory</option>
                <option value="events" style={{ backgroundColor: "#0F2B1E" }}>Event Management</option>
                <option value="pr" style={{ backgroundColor: "#0F2B1E" }}>Public Relations & Communications</option>
                <option value="leadership" style={{ backgroundColor: "#0F2B1E" }}>Leadership Development</option>
                <option value="multiple" style={{ backgroundColor: "#0F2B1E" }}>Multiple Services</option>
              </select>
              <textarea
                style={{ ...inputStyle, minHeight: "130px", resize: "vertical" }}
                placeholder="Brief description of your needs *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
              <button type="submit" className="gis-btn-gold w-full flex items-center justify-center gap-2">
                Submit Proposal Request <Send size={14} />
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

export default function Services() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section className="pt-32 pb-16" style={{ backgroundColor: "#0A1A12" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>What We Do</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Four Pillars of<br />
              <span style={{ color: "#7FBF3F" }}>Transformative Impact</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "560px" }}>
              Our integrated service offering is designed to address the full spectrum of organisational needs — from strategy to execution, communications to leadership.
            </p>
          </motion.div>

          {/* Service nav anchors */}
          <div className="flex flex-wrap gap-3 mt-10">
            {services.map((s) => (
              <a key={s.id} href={`#${s.id}`} style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,240,232,0.6)", padding: "0.5rem 1rem", border: "1px solid rgba(127,191,63,0.2)" }}
                className="hover:text-[#7FBF3F] hover:border-[#7FBF3F] transition-colors duration-200">
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {services.map((service, i) => (
        <ServiceBlock key={service.id} service={service} index={i} />
      ))}

      <FlagshipPrograms />
      <ProposalForm />
      <Footer />
    </div>
  );
}

