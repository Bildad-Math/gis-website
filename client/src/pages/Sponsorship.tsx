/*
 * GIS Ltd — Sponsorship Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 */

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { CheckCircle, Send, Star, Award, Zap, Shield } from "lucide-react";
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

const packages = [
  {
    tier: "Platinum",
    icon: Star,
    price: "USD 2,000",
    tagline: "Maximum visibility. Premium positioning.",
    benefits: [
      "Exclusive naming rights to one flagship event",
      "Premium logo placement on all event materials",
      "VIP table for 10 at gala events",
      "Keynote speaking opportunity",
      "Full-page feature in event programme",
      "Social media campaign inclusion (5 posts)",
      "Post-event impact report",
      "Year-round brand association with GIS",
      "Executive networking access",
    ],
    highlight: true,
  },
  {
    tier: "Gold",
    icon: Award,
    price: "USD 1,200",
    tagline: "Strong presence. Meaningful engagement.",
    benefits: [
      "Co-branding on event materials",
      "VIP table for 6 at gala events",
      "Panel speaking opportunity",
      "Half-page feature in event programme",
      "Social media campaign inclusion (3 posts)",
      "Post-event impact report",
      "Branded exhibition space",
      "Executive networking access",
    ],
    highlight: false,
  },
  {
    tier: "Silver",
    icon: Zap,
    price: "USD 800",
    tagline: "Targeted reach. Quality connections.",
    benefits: [
      "Logo on event materials",
      "4 complimentary event tickets",
      "Quarter-page feature in event programme",
      "Social media mention (1 post)",
      "Post-event summary report",
      "Networking access",
    ],
    highlight: false,
  },
  {
    tier: "Bronze",
    icon: Shield,
    price: "USD 500",
    tagline: "Entry-level visibility and association.",
    benefits: [
      "Logo on event website",
      "2 complimentary event tickets",
      "Listing in event programme",
      "Networking access",
    ],
    highlight: false,
  },
];

function SponsorshipForm() {
  const [form, setForm] = useState({ name: "", org: "", email: "", phone: "", tier: "", events: "", objectives: "", message: "" });
  const sponsorshipMutation = trpc.sponsorships.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sponsorshipMutation.mutateAsync({
        fullName: form.name,
        organisation: form.org,
        email: form.email,
        phone: form.phone,
        sponsorshipTier: form.tier || undefined,
        eventInterest: form.events || undefined,
        objective: form.objectives || undefined,
        additionalInfo: form.message || undefined,
      });
      toast.success("Thank you for your sponsorship enquiry. Our partnerships team will be in touch within 2 business days.");
      setForm({ name: "", org: "", email: "", phone: "", tier: "", events: "", objectives: "", message: "" });
    } catch (error) {
      toast.error("Failed to submit. Please try again.");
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
              <SectionLabel>Get Involved</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Submit a Sponsorship Enquiry
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.9rem", lineHeight: 1.8, marginTop: "0.75rem" }}>
                Tell us about your organisation and sponsorship objectives. We'll prepare a tailored proposal.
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
                <input type="email" style={inputStyle} placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <input style={inputStyle} placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Preferred Sponsorship Tier</option>
                {["Platinum", "Gold", "Silver", "Bronze", "Custom / To be discussed"].map((t) => (
                  <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                ))}
              </select>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.events} onChange={(e) => setForm({ ...form, events: e.target.value })}>
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Event of Interest</option>
                {["East Africa Leadership Summit", "Resilience & Impact Awards", "SME Growth Forum", "All GIS Events", "Specific event — see message"].map((t) => (
                  <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                ))}
              </select>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })}>
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Primary Sponsorship Objective</option>
                {["Brand Awareness", "Lead Generation", "Thought Leadership", "Client Entertainment", "CSR / Community Impact", "Multiple Objectives"].map((t) => (
                  <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                ))}
              </select>
              <textarea
                style={{ ...inputStyle, minHeight: "120px", resize: "vertical" }}
                placeholder="Additional information or specific requirements"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <button type="submit" className="gis-btn-gold w-full flex items-center justify-center gap-2">
                Submit Enquiry <Send size={14} />
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

export default function Sponsorship() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section
        className="relative pt-32 pb-20"
        style={{
          backgroundImage: `url(/site-images/home-scroll-showcase2.jpeg)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,26,18,0.9) 0%, rgba(10,26,18,0.82) 100%)" }} />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>Sponsorship</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Partner With GIS.<br />
              <span style={{ color: "#7FBF3F" }}>Amplify Your Impact.</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.75)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "560px" }}>
              Sponsoring GIS events connects your brand with East Africa's most influential leaders, decision-makers, and change-agents — in a setting that reflects excellence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why Sponsor */}
      <section className="py-20 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-12">
              <SectionLabel>Why Sponsor GIS Events</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
                The Value of Association
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Reach Decision-Makers", desc: "Our events attract C-suite executives, government officials, and senior leaders from across East Africa and beyond." },
              { title: "Premium Brand Association", desc: "Align your brand with GIS's reputation for excellence, rigour, and impact — qualities that reflect on your organisation." },
              { title: "Thought Leadership Platform", desc: "Speaking opportunities at GIS events position your organisation as a leader in your field." },
              { title: "Quality Networking", desc: "Our curated delegate lists ensure meaningful connections with the right people." },
              { title: "Media Visibility", desc: "GIS events attract significant media coverage, amplifying your brand's reach beyond the event itself." },
              { title: "Measurable ROI", desc: "We provide detailed post-event reports with audience data, media coverage, and engagement metrics." },
            ].map((item, i) => (
              <FadeUp key={item.title} delay={i * 0.07}>
                <div className="p-6" style={{ border: "1px solid rgba(10,26,18,0.1)", backgroundColor: "#ffffff" }}>
                  <div style={{ width: "32px", height: "2px", backgroundColor: "#7FBF3F", marginBottom: "1rem" }} />
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 700, color: "#0A1A12", marginBottom: "0.5rem" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280", fontSize: "0.85rem", lineHeight: 1.75 }}>
                    {item.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="py-24 section-dark">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-14 text-center">
              <SectionLabel>Sponsorship Packages</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Choose Your Level of Engagement
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.55)", fontSize: "0.85rem", fontStyle: "italic", marginTop: "0.5rem" }}>
                Package rates start from USD 500 and can be tailored to your campaign objectives, timeline, and event format.
              </p>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {packages.map((pkg, i) => (
              <FadeUp key={pkg.tier} delay={i * 0.08}>
                <div
                  className="relative flex flex-col h-full"
                  style={{
                    backgroundColor: pkg.highlight ? "#7FBF3F" : "#123122",
                    border: pkg.highlight ? "none" : "1px solid rgba(127,191,63,0.15)",
                    padding: "1.75rem",
                  }}
                >
                  {pkg.highlight && (
                    <div style={{ position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)", backgroundColor: "#0A1A12", padding: "0.2rem 0.75rem", fontFamily: "'Montserrat', sans-serif", fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "#7FBF3F", border: "1px solid #7FBF3F", whiteSpace: "nowrap" }}>
                      Most Popular
                    </div>
                  )}
                  <pkg.icon size={22} style={{ color: pkg.highlight ? "#0A1A12" : "#7FBF3F", marginBottom: "1rem" }} />
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: pkg.highlight ? "#0A1A12" : "#F5F0E8", marginBottom: "0.25rem" }}>
                    {pkg.tier}
                  </div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: pkg.highlight ? "rgba(10,26,18,0.7)" : "rgba(245,240,232,0.5)", marginBottom: "0.75rem" }}>
                    {pkg.tagline}
                  </div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.85rem", color: pkg.highlight ? "#0A1A12" : "#7FBF3F", marginBottom: "1.25rem" }}>
                    {pkg.price}
                  </div>
                  <div style={{ width: "100%", height: "1px", backgroundColor: pkg.highlight ? "rgba(10,26,18,0.15)" : "rgba(127,191,63,0.15)", marginBottom: "1.25rem" }} />
                  <ul className="space-y-2.5 flex-1">
                    {pkg.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <CheckCircle size={12} style={{ color: pkg.highlight ? "#0A1A12" : "#7FBF3F", marginTop: "3px", flexShrink: 0 }} />
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.775rem", color: pkg.highlight ? "rgba(10,26,18,0.8)" : "rgba(245,240,232,0.65)", lineHeight: 1.5 }}>
                          {b}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <SponsorshipForm />
      <Footer />
    </div>
  );
}

