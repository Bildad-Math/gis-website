/*
 * GIS Ltd — About Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Sections: Hero, Mission/Vision, Values, Team, Partners
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Target, Eye, Heart, Shield, Zap, Users } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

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

const teamMembers = [
  { name: "Lisper Karimi", title: "Founder & CEO", bio: "A visionary executive with deep expertise in strategic planning, leadership advisory, and institutional growth. Lisper leads GIS with a strong focus on measurable impact, strategic partnerships, and long-term organisational transformation.", img: "/team/ceo-lisper-karimi.jpeg" },
  { name: "Neema Cheruto", title: "Chief Operating Officer (COO)", bio: "An operations and execution leader driving delivery excellence across consulting, events, and client services. Neema oversees cross-functional coordination, quality assurance, and operational systems that keep GIS responsive, efficient, and results-driven.", img: "/team/neema.jpeg" },
  { name: "Amos Muchiri", title: "Strategic Planning Director", bio: "A strategic planning specialist focused on translating organisational vision into executable growth plans and measurable outcomes.", img: "/team/amos.jpeg" },
  { name: "Sir Bildad Mathenge", title: "Technology Manager", bio: "An innovative tech strategist with expertise in digital transformation, infrastructure management, and technology leadership. Driving technological excellence across all GIS operations.", img: "/team/technology-manager.jpeg" },
  { name: "Samona Gabriel", title: "Public Relations Director", bio: "A communications leader driving brand visibility, stakeholder engagement, and strategic public relations across key markets.", img: "/team/samona-gabriel.png" },
  { name: "Kivoko Alex", title: "Director, Marketing & PR", bio: "A brand and communications strategist focused on market positioning, campaign execution, and reputation growth. Kivoko leads integrated marketing and PR initiatives that strengthen visibility, engagement, and influence for GIS and its partners.", img: "/team/kivoko.jpeg" },
];

const values = [
  { icon: Zap, title: "Innovation", desc: "Designing forward-thinking, impactful solutions that push boundaries" },
  { icon: Shield, title: "Integrity", desc: "Upholding the highest ethical standards in everything we do" },
  { icon: Target, title: "Excellence", desc: "Delivering superior service and measurable results consistently" },
  { icon: Users, title: "Collaboration", desc: "Building strong, long-lasting client partnerships based on trust" },
  { icon: Heart, title: "Accountability", desc: "Taking responsibility and delivering on our commitments" },
  { icon: Eye, title: "Adaptability", desc: "Responding swiftly to evolving client and market needs" },
];

export default function About() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section
        className="relative pt-32 pb-20"
        style={{
          backgroundImage: `url(/site-images/about-hero-services-stragegic.jpg)`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      >
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,26,18,0.88) 0%, rgba(10,26,18,0.75) 100%)" }} />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>About GIS</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Built on Consequence.<br />
              <span style={{ color: "#7FBF3F" }}>Defined by Impact.</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.75)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "560px" }}>
              We are a Nairobi-based strategic consulting and solutions firm, working at the intersection of strategy, communications, and leadership to drive measurable impact across East Africa and beyond.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <FadeUp>
              <div>
                <SectionLabel>Our Story</SectionLabel>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.25, marginBottom: "1.5rem" }}>
                  A Firm Born from a<br />Conviction About Africa
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#3a4a5c", lineHeight: 1.85, marginBottom: "1.25rem", fontSize: "0.95rem" }}>
                  Global Impactive Solutions was founded on a simple but powerful conviction: that African organisations deserve access to the same quality of strategic counsel, communications expertise, and leadership development that the world's best firms receive — delivered by people who understand the African context deeply.
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#3a4a5c", lineHeight: 1.85, marginBottom: "1.25rem", fontSize: "0.95rem" }}>
                  Since our founding, we have worked with governments, corporations, NGOs, and entrepreneurs across East Africa — helping them navigate complexity, communicate with clarity, and build the leadership capacity to realise their ambitions.
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#3a4a5c", lineHeight: 1.85, fontSize: "0.95rem" }}>
                  Our work is defined by rigour, discretion, and a commitment to outcomes that outlast the engagement. We are not a vendor — we are a partner, invested in your success for the long term.
                </p>
              </div>
            </FadeUp>

            <FadeUp delay={0.2}>
              <div className="space-y-6">
                {[
                  { icon: Target, label: "Our Vision", text: "To be a world leader in delivering cutting-edge solutions in strategic planning, event management, and public relations, enabling organisations to thrive in a dynamic global landscape and achieve unprecedented influence." },
                  { icon: Eye, label: "Our Mission", text: "To provide meaningful, tailored, and results-driven solutions through professional public relations, event management, and strategic consulting — enhancing organisational growth, leadership capacity, and long-term sustainable impact across all sectors." },
                ].map(({ icon: Icon, label, text }) => (
                  <div key={label} className="p-7" style={{ backgroundColor: "#0A1A12", border: "1px solid rgba(127,191,63,0.15)" }}>
                    <div className="flex items-center gap-3 mb-4">
                      <Icon size={18} style={{ color: "#7FBF3F" }} />
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "#7FBF3F" }}>
                        {label}
                      </span>
                    </div>
                    <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", color: "rgba(245,240,232,0.85)", fontSize: "1rem", lineHeight: 1.75 }}>
                      "{text}"
                    </p>
                  </div>
                ))}
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 section-dark">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-14">
              <SectionLabel>What We Stand For</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Our Core Values
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, i) => (
              <FadeUp key={value.title} delay={i * 0.08}>
                <div className="p-7" style={{ backgroundColor: "#123122", border: "1px solid rgba(127,191,63,0.1)" }}>
                  <value.icon size={22} style={{ color: "#7FBF3F", marginBottom: "1rem" }} />
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.6rem" }}>
                    {value.title}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.875rem", lineHeight: 1.75 }}>
                    {value.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="py-24 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-14">
              <SectionLabel>Leadership Team</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
                The People Behind<br />
                <span style={{ color: "#7FBF3F" }}>the Impact</span>
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {teamMembers.map((member, i) => (
              <FadeUp key={member.name} delay={i * 0.1}>
                <div className="group">
                  <div className="relative overflow-hidden mb-4" style={{ aspectRatio: "3/4" }}>
                    <img src={member.img} alt={member.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 transition-opacity duration-300" style={{ background: "linear-gradient(to top, rgba(10,26,18,0.7) 0%, transparent 50%)", opacity: 0 }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.opacity = "1"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.opacity = "0"; }}
                    />
                    {/* Corner accent */}
                    <div style={{ position: "absolute", top: 0, left: 0, width: "20px", height: "20px", borderTop: "1.5px solid #7FBF3F", borderLeft: "1.5px solid #7FBF3F" }} />
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 700, color: "#0A1A12", marginBottom: "0.25rem" }}>
                    {member.name}
                  </h3>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.6rem" }}>
                    {member.title}
                  </div>
                  <p style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280", fontSize: "0.8rem", lineHeight: 1.7, marginBottom: "0.5rem" }}>
                    {member.bio}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Organizational Structure */}
      <section className="py-24 section-dark">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="mb-14">
              <SectionLabel>How We Operate</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2 }}>
                Strategic Organisational<br />
                <span style={{ color: "#7FBF3F" }}>Structure</span>
              </h2>
            </div>
          </FadeUp>

          <div className="space-y-8">
            {[
              {
                number: "01",
                title: "Board of Directors",
                desc: "Provides governance, oversight, and strategic direction"
              },
              {
                number: "02",
                title: "Executive Leadership",
                desc: "CEO, COO, Director of Legal Affairs, Director of Accounts & Finance, Leadership Consulting Director"
              },
              {
                number: "03",
                title: "Operational Directors",
                desc: "Strategic Planning, Event Management, PR & Communication, HR & Talent Management, Client Relations"
              }
            ].map((item, i) => (
              <FadeUp key={item.number} delay={i * 0.1}>
                <div className="flex gap-8 items-start" style={{ borderLeft: "2px solid #7FBF3F", paddingLeft: "2rem" }}>
                  <div style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "2rem",
                    fontWeight: 700,
                    color: "#7FBF3F",
                    minWidth: "60px"
                  }}>
                    {item.number}
                  </div>
                  <div>
                    <h3 style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                      color: "#F5F0E8",
                      marginBottom: "0.5rem"
                    }}>
                      {item.title}
                    </h3>
                    <p style={{
                      fontFamily: "'Inter', sans-serif",
                      color: "rgba(245,240,232,0.65)",
                      fontSize: "0.95rem",
                      lineHeight: 1.7
                    }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>

          <FadeUp delay={0.3}>
            <div style={{
              marginTop: "3rem",
              padding: "1.5rem",
              backgroundColor: "rgba(127,191,63,0.05)",
              border: "1px solid rgba(127,191,63,0.15)",
              borderRadius: "4px"
            }}>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                color: "rgba(245,240,232,0.8)",
                fontSize: "0.9rem",
                lineHeight: 1.8,
                fontStyle: "italic"
              }}>
                This integrated structure ensures strategic alignment, operational efficiency, and excellence in service delivery across all touchpoints.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ backgroundColor: "#0F2B1E" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeUp>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", marginBottom: "1.25rem" }}>
              Ready to Work With Us?
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.65)", fontSize: "0.95rem", lineHeight: 1.8, maxWidth: "480px", margin: "0 auto 2rem" }}>
              Reach out to discuss how GIS can support your organisation's goals.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/contact">
                <button className="gis-btn-gold">Book a Consultation</button>
              </Link>
              <Link href="/services">
                <button className="gis-btn-outline flex items-center gap-2">
                  Our Services <ArrowRight size={14} />
                </button>
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

      <Footer />
    </div>
  );
}

