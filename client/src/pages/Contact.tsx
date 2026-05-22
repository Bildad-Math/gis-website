/*
 * GIS Ltd — Contact Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Sections: Hero, Contact Form, FAQs, Map
 */

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Send, ChevronDown, Linkedin, Facebook, Instagram } from "lucide-react";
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

const faqs = [
  {
    q: "How do I book a consultation with GIS?",
    a: "You can book a consultation by completing the contact form on this page, selecting 'Book a Consultation' as your enquiry type. Our team will respond within 1 business day to schedule a call or meeting at your convenience.",
  },
  {
    q: "What is the typical engagement process?",
    a: "Our engagements typically begin with a discovery conversation to understand your needs and context, followed by a tailored proposal. Once agreed, we move into the design and delivery phase, with regular check-ins and a formal review at the end of each engagement.",
  },
  {
    q: "Do you work with organisations outside Kenya?",
    a: "Yes. While we are headquartered in Nairobi, we work with clients across East Africa and beyond. We have delivered engagements in Uganda, Tanzania, Rwanda, Ethiopia, and internationally.",
  },
  {
    q: "How far in advance should I engage GIS for an event?",
    a: "For large-scale events (500+ attendees), we recommend engaging us at least 4–6 months in advance. For smaller events, 6–8 weeks is typically sufficient. That said, we can accommodate shorter timelines — please reach out to discuss.",
  },
  {
    q: "Do you offer sponsorship facilitation for events?",
    a: "Yes. We offer a full sponsorship facilitation service, including sponsor prospectus development, outreach, and activation management. Visit our Sponsorship page for more details.",
  },
  {
    q: "What sectors do you specialise in?",
    a: "We work across sectors, with particular depth in financial services, technology, healthcare, government and public sector, NGOs and development organisations, and professional services.",
  },
];

function FAQItem({ faq }: { faq: typeof faqs[0] }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid rgba(127,191,63,0.12)" }}>
      <button
        className="w-full flex items-start justify-between py-5 text-left"
        onClick={() => setOpen(!open)}
      >
        <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: "0.95rem", color: "#0A1A12", lineHeight: 1.4, paddingRight: "1rem" }}>
          {faq.q}
        </span>
        <ChevronDown
          size={16}
          style={{ color: "#7FBF3F", flexShrink: 0, marginTop: "3px", transition: "transform 0.3s ease", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#4a5568", fontSize: "0.875rem", lineHeight: 1.8, paddingBottom: "1.25rem" }}>
              {faq.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState({
    name: "", org: "", email: "", phone: "", enquiryType: "", subject: "", message: "", howHeard: "",
  });

  const contactMutation = trpc.contact.create.useMutation();
  const consultationMutation = trpc.consultations.create.useMutation();
  const proposalMutation = trpc.proposals.create.useMutation();
  const eventRegistrationMutation = trpc.eventRegistrations.create.useMutation();
  const hostEventMutation = trpc.hostEvent.create.useMutation();
  const sponsorshipMutation = trpc.sponsorships.create.useMutation();
  const careerMutation = trpc.careers.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (form.enquiryType === "Book a Consultation") {
        await consultationMutation.mutateAsync({
          fullName: form.name,
          email: form.email,
          phone: form.phone || undefined,
          organisation: form.org || undefined,
          serviceInterest: form.subject || undefined,
          message: form.message || undefined,
        });
      } else if (form.enquiryType === "Request a Proposal") {
        await proposalMutation.mutateAsync({
          fullName: form.name,
          organisation: form.org || "Not provided",
          email: form.email,
          phone: form.phone || undefined,
          serviceInterest: form.subject,
          description: form.message,
        });
      } else if (form.enquiryType === "Event Registration") {
        await eventRegistrationMutation.mutateAsync({
          fullName: form.name,
          email: form.email,
          phone: form.phone || "Not provided",
          organisation: form.org || undefined,
          eventName: form.subject,
          specialRequests: form.message || undefined,
        });
      } else if (form.enquiryType === "Host an Event") {
        await hostEventMutation.mutateAsync({
          fullName: form.name,
          organisation: form.org || "Not provided",
          email: form.email,
          phone: form.phone || "Not provided",
          eventType: form.subject || "General event enquiry",
          additionalDetails: form.message || undefined,
        });
      } else if (form.enquiryType === "Sponsorship Enquiry") {
        await sponsorshipMutation.mutateAsync({
          fullName: form.name,
          organisation: form.org || "Not provided",
          email: form.email,
          phone: form.phone || "Not provided",
          objective: form.message || undefined,
          eventInterest: form.subject || undefined,
        });
      } else if (form.enquiryType === "Careers") {
        await careerMutation.mutateAsync({
          fullName: form.name,
          email: form.email,
          phone: form.phone || "Not provided",
          position: form.subject || "General application",
          coverLetter: form.message || undefined,
        });
      } else {
        await contactMutation.mutateAsync({
          fullName: form.name,
          email: form.email,
          phone: form.phone || undefined,
          organisation: form.org || undefined,
          enquiryType: form.enquiryType || "general",
          subject: form.subject,
          message: form.message,
          hearAboutUs: form.howHeard || undefined,
        });
      }
      
      toast.success("Message received. Our team will be in touch within 1 business day.");
      setForm({ name: "", org: "", email: "", phone: "", enquiryType: "", subject: "", message: "", howHeard: "" });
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
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section className="pt-32 pb-16" style={{ backgroundColor: "#0A1A12" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>Contact</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Let's Start a<br />
              <span style={{ color: "#7FBF3F" }}>Conversation</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "520px" }}>
              Whether you're ready to engage or simply exploring how GIS can help — we'd love to hear from you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-20 section-navy">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <FadeUp>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "1.5rem" }}>
                  Get In Touch
                </h2>

                <div className="space-y-6 mb-8">
                  {[
                    { icon: MapPin, label: "Office", value: "Nairobi, Kenya" },
                    { icon: Phone, label: "Phone", value: "+254 794528346\n0799 285 195" },
                    { icon: Mail, label: "Email", value: "globalimpactivesolutions@gmail.com" },
                    { icon: Clock, label: "Office Hours", value: "Monday – Friday\n8:00 AM – 5:30 PM EAT" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-4">
                      <div className="w-9 h-9 flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "rgba(127,191,63,0.1)", border: "1px solid rgba(127,191,63,0.2)" }}>
                        <Icon size={15} style={{ color: "#7FBF3F" }} />
                      </div>
                      <div>
                        <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.25rem" }}>
                          {label}
                        </div>
                        <div style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "0.85rem", lineHeight: 1.6, whiteSpace: "pre-line" }}>
                          {value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Social */}
                <div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.4)", marginBottom: "0.75rem" }}>
                    Follow Us
                  </div>
                    <div className="flex gap-3">
                      {[
                        { Icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/global-impactive-solution-790a57385/" },
                        { Icon: Facebook, label: "Facebook", href: "https://www.facebook.com/p/Global-impactive-solutions-61559385128207/" },
                        { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/globalimpactivesolution/" },
                      ].map(({ Icon, label, href }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className="w-9 h-9 flex items-center justify-center transition-all duration-200"
                          style={{ border: "1px solid rgba(127,191,63,0.2)", color: "rgba(245,240,232,0.5)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "#7FBF3F"; e.currentTarget.style.borderColor = "#7FBF3F"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(245,240,232,0.5)"; e.currentTarget.style.borderColor = "rgba(127,191,63,0.2)"; }}
                      >
                        <Icon size={14} />
                        </a>
                      ))}
                    </div>
                    <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.5)", fontSize: "0.78rem", lineHeight: 1.6, marginTop: "0.8rem" }}>
                      Trusted by organisations across East Africa for strategic guidance, events, and communications excellence.
                    </p>
                  </div>

              </div>
            </FadeUp>

            {/* Contact Form */}
            <FadeUp delay={0.15} className="lg:col-span-2">
              <div className="p-8" style={{ backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(127,191,63,0.12)" }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.5rem" }}>
                  Send Us a Message
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.5)", fontSize: "0.825rem", marginBottom: "1.75rem" }}>
                  All fields marked * are required. We respond within 1 business day.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input style={inputStyle} placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    <input style={inputStyle} placeholder="Organisation" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input type="email" style={inputStyle} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                    <input style={inputStyle} placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <select style={{ ...inputStyle, cursor: "pointer" }} value={form.enquiryType} onChange={(e) => setForm({ ...form, enquiryType: e.target.value })} required>
                    <option value="" style={{ backgroundColor: "#0F2B1E" }}>Enquiry Type *</option>
                    {[
                      "Book a Consultation",
                      "Request a Proposal",
                      "Event Registration",
                      "Host an Event",
                      "Sponsorship Enquiry",
                      "Partnership",
                      "Media / Press",
                      "Careers",
                      "General Enquiry",
                    ].map((t) => (
                      <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                    ))}
                  </select>
                  <input style={inputStyle} placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                  <textarea
                    style={{ ...inputStyle, minHeight: "140px", resize: "vertical" }}
                    placeholder="Your message *"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                  <select style={{ ...inputStyle, cursor: "pointer" }} value={form.howHeard} onChange={(e) => setForm({ ...form, howHeard: e.target.value })}>
                    <option value="" style={{ backgroundColor: "#0F2B1E" }}>How did you hear about us?</option>
                    {["Referral", "LinkedIn", "Google Search", "Event", "Media Coverage", "Other"].map((t) => (
                      <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                    ))}
                  </select>
                  <button type="submit" className="gis-btn-gold w-full flex items-center justify-center gap-2">
                    Send Message <Send size={14} />
                  </button>
                </form>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <FadeUp>
              <div className="mb-10">
                <SectionLabel>FAQs</SectionLabel>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
                  Frequently Asked Questions
                </h2>
              </div>
            </FadeUp>
            <FadeUp delay={0.1}>
              <div>
                {faqs.map((faq) => (
                  <FAQItem key={faq.q} faq={faq} />
                ))}
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

