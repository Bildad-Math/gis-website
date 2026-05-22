/*
 * GIS Ltd — Careers Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 */

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { MapPin, Clock, ChevronDown, Send, Briefcase, Users, TrendingUp } from "lucide-react";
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

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div style={{ width: "32px", height: "1.5px", backgroundColor: "#7FBF3F" }} />
      <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#7FBF3F" }}>
        {children}
      </span>
    </div>
  );
}

const openings = [
  {
    title: "Senior Strategy Consultant",
    department: "Strategic Advisory",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "We are seeking an experienced strategy consultant to join our advisory practice. The ideal candidate brings 5+ years of management consulting or strategy experience, strong analytical skills, and a deep understanding of the East African business landscape.",
    requirements: [
      "5+ years in management consulting or corporate strategy",
      "Strong quantitative and qualitative analytical skills",
      "Excellent written and verbal communication",
      "Experience working with C-suite stakeholders",
      "MBA or equivalent advanced degree preferred",
    ],
  },
  {
    title: "Events Manager",
    department: "Event Management",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "An experienced events professional to lead the planning and delivery of GIS's flagship events and client events. You will manage end-to-end event production, vendor relationships, and client communications.",
    requirements: [
      "3+ years in professional event management",
      "Experience with large-scale conferences (300+ attendees)",
      "Strong project management and organisational skills",
      "Vendor and supplier management experience",
      "Excellent attention to detail and ability to work under pressure",
    ],
  },
  {
    title: "Communications & PR Associate",
    department: "Communications",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "A talented communications professional to support our PR and communications practice. You will develop content, manage media relationships, and support client communications programmes.",
    requirements: [
      "2+ years in PR, communications, or journalism",
      "Strong writing and editing skills",
      "Established media relationships in Kenya/East Africa",
      "Experience with social media management",
      "Degree in Communications, Journalism, or related field",
    ],
  },
  {
    title: "Business Development Executive",
    department: "Business Development",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "A commercially-minded professional to drive GIS's growth through new client acquisition and relationship development. You will identify opportunities, develop proposals, and build lasting client relationships.",
    requirements: [
      "3+ years in business development or sales",
      "Strong professional network in East Africa",
      "Excellent presentation and negotiation skills",
      "Experience in professional services preferred",
      "Results-driven with a track record of meeting targets",
    ],
  },
  {
    title: "Leadership Development Facilitator",
    department: "Leadership Development",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "An inspiring leadership coach and facilitator to design and deliver executive development programmes. You will work with C-suite and senior management teams to unlock potential and drive organisational change.",
    requirements: [
      "7+ years in executive coaching or leadership development",
      "Certification in coaching (ICF or equivalent)",
      "Experience designing custom leadership programmes",
      "Strong interpersonal and facilitation skills",
      "Understanding of African business context",
    ],
  },
  {
    title: "Research & Insights Analyst",
    department: "Strategic Advisory",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "A detail-oriented analyst to conduct market research, competitive analysis, and deliver strategic insights for our advisory engagements. You will synthesize data into actionable recommendations.",
    requirements: [
      "3+ years in market research or business analysis",
      "Strong analytical and data visualization skills",
      "Experience with research methodologies (quantitative & qualitative)",
      "Proficiency in Excel, Tableau, or similar tools",
      "Degree in Business, Economics, or related field",
    ],
  },
  {
    title: "Operations & Finance Manager",
    department: "Operations",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "A skilled operations professional to streamline GIS processes, manage financial operations, and support business planning. You will ensure efficiency and sustainability of our operations.",
    requirements: [
      "4+ years in operations or finance management",
      "Strong financial acumen and budgeting experience",
      "Experience with enterprise systems (ERPs, CRMs)",
      "Excellent attention to detail and process improvement mindset",
      "ACCA, CPA, or MBA preferred",
    ],
  },
  {
    title: "Content & Digital Marketing Specialist",
    department: "Communications",
    type: "Full-time",
    location: "Nairobi, Kenya",
    description: "A creative content creator and digital marketer to build GIS's brand presence across digital channels. You will develop content strategy, manage social media, and drive engagement.",
    requirements: [
      "3+ years in digital marketing or content creation",
      "Strong writing and visual storytelling skills",
      "Social media management and analytics experience",
      "SEO and SEM knowledge preferred",
      "Portfolio demonstrating successful campaigns",
    ],
  },
];

function JobCard({ job }: { job: typeof openings[0] }) {
  const [expanded, setExpanded] = useState(false);
  const [applying, setApplying] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", linkedin: "", coverLetter: "" });
  const jobApplicationMutation = trpc.careers.create.useMutation();

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await jobApplicationMutation.mutateAsync({
        fullName: form.name,
        email: form.email,
        phone: form.phone,
        linkedinProfile: form.linkedin || undefined,
        coverLetter: form.coverLetter,
        position: job.title,
      });
      toast.success(`Application submitted for ${job.title}. We'll be in touch if your profile is a match.`);
      setApplying(false);
      setExpanded(false);
      setForm({ name: "", email: "", phone: "", linkedin: "", coverLetter: "" });
    } catch (error) {
      toast.error("Failed to submit application. Please try again.");
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.65rem 0.875rem",
    backgroundColor: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(127,191,63,0.2)",
    color: "rgba(245,240,232,0.9)",
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.825rem",
    outline: "none",
  };

  return (
    <div style={{ border: "1px solid rgba(127,191,63,0.15)", backgroundColor: "#123122", marginBottom: "1rem" }}>
      <button
        className="w-full flex items-start justify-between p-6 text-left"
        onClick={() => { setExpanded(!expanded); setApplying(false); }}
      >
        <div className="flex-1 pr-4">
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.4rem" }}>
            {job.department}
          </div>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.5rem" }}>
            {job.title}
          </h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-1.5">
              <MapPin size={12} style={{ color: "#7FBF3F" }} />
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.775rem", color: "rgba(245,240,232,0.55)" }}>{job.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} style={{ color: "#7FBF3F" }} />
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.775rem", color: "rgba(245,240,232,0.55)" }}>{job.type}</span>
            </div>
          </div>
        </div>
        <ChevronDown size={16} style={{ color: "#7FBF3F", flexShrink: 0, marginTop: "4px", transition: "transform 0.3s ease", transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6" style={{ borderTop: "1px solid rgba(127,191,63,0.1)" }}>
              <div className="pt-5">
                <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "0.875rem", lineHeight: 1.8, marginBottom: "1.25rem" }}>
                  {job.description}
                </p>
                <h4 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.75rem" }}>
                  Requirements
                </h4>
                <ul className="space-y-2 mb-6">
                  {job.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <div style={{ width: "4px", height: "4px", backgroundColor: "#7FBF3F", borderRadius: "50%", marginTop: "8px", flexShrink: 0 }} />
                      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.825rem", color: "rgba(245,240,232,0.65)", lineHeight: 1.6 }}>{req}</span>
                    </li>
                  ))}
                </ul>

                {!applying ? (
                  <button onClick={() => setApplying(true)} className="gis-btn-gold">
                    Apply for This Role
                  </button>
                ) : (
                  <div className="mt-4 p-5" style={{ backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(127,191,63,0.1)" }}>
                    <h4 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: "1rem", color: "#F5F0E8", marginBottom: "1rem" }}>
                      Apply: {job.title}
                    </h4>
                    <form onSubmit={handleApply} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input style={inputStyle} placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        <input type="email" style={inputStyle} placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input style={inputStyle} placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                        <input style={inputStyle} placeholder="LinkedIn Profile URL" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
                      </div>
                      <textarea
                        style={{ ...inputStyle, minHeight: "100px", resize: "vertical" }}
                        placeholder="Cover letter / Why you're a great fit *"
                        value={form.coverLetter}
                        onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                        required
                      />
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.7rem", color: "rgba(245,240,232,0.35)", fontStyle: "italic" }}>
                        [CV/resume upload — to be configured. Please include LinkedIn or attach via email to globalimpactivesolutions@gmail.com]
                      </p>
                      <div className="flex gap-3">
                        <button type="button" onClick={() => setApplying(false)} style={{ padding: "0.6rem 1.25rem", border: "1px solid rgba(127,191,63,0.2)", color: "rgba(245,240,232,0.5)", fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                          Cancel
                        </button>
                        <button type="submit" className="gis-btn-gold flex items-center gap-2">
                          Submit Application <Send size={12} />
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Careers() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section className="pt-32 pb-16" style={{ backgroundColor: "#0A1A12" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>Careers</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Build Your Career<br />
              <span style={{ color: "#7FBF3F" }}>at the Forefront of Impact</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "560px" }}>
              GIS is a place for exceptional people who want to do consequential work. If you're driven by impact, committed to excellence, and excited by the African opportunity — we'd love to hear from you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why GIS */}
      <section className="py-20 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-12">
              <SectionLabel>Why GIS</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
                What Makes GIS Different
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Briefcase, title: "Meaningful Work", desc: "Every engagement at GIS has real stakes. You'll work on challenges that matter — for clients, communities, and the region." },
              { icon: TrendingUp, title: "Accelerated Growth", desc: "Our lean, high-performing team means you'll take on significant responsibility early and develop at pace." },
              { icon: Users, title: "Exceptional Colleagues", desc: "You'll work alongside some of East Africa's sharpest strategic minds — people who challenge and inspire you every day." },
            ].map((item, i) => (
              <FadeUp key={item.title} delay={i * 0.1}>
                <div className="p-7" style={{ border: "1px solid rgba(10,26,18,0.1)", backgroundColor: "#ffffff" }}>
                  <item.icon size={22} style={{ color: "#7FBF3F", marginBottom: "1rem" }} />
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#0A1A12", marginBottom: "0.5rem" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280", fontSize: "0.875rem", lineHeight: 1.75 }}>
                    {item.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-24 section-dark">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-12">
              <SectionLabel>Open Positions</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Current Opportunities
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.5)", fontSize: "0.85rem", fontStyle: "italic", marginTop: "0.5rem" }}>
                We are actively reviewing applications for the listed roles and upcoming client programmes.
              </p>
            </div>
          </FadeUp>

          <FadeUp delay={0.1}>
            <div>
              {openings.map((job) => (
                <JobCard key={job.title} job={job} />
              ))}
            </div>
          </FadeUp>

          {/* Speculative application */}
          <FadeUp delay={0.2}>
            <div className="mt-10 p-7" style={{ border: "1px solid rgba(127,191,63,0.2)", backgroundColor: "rgba(127,191,63,0.05)" }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.5rem" }}>
                Don't See the Right Role?
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.65)", fontSize: "0.875rem", lineHeight: 1.75, marginBottom: "1.25rem" }}>
                We're always interested in hearing from exceptional people. Send a speculative application to{" "}
                <a href="mailto:globalimpactivesolutions@gmail.com" style={{ color: "#7FBF3F" }}>globalimpactivesolutions@gmail.com</a>{" "}
                with your CV and a note on how you'd contribute to GIS.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      <Footer />
    </div>
  );
}

