/*
 * GIS Ltd — Events Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Sections: Hero, Upcoming Events, Past Events, Host Your Event form
 */

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import { Calendar, MapPin, Users, ArrowRight, Send, Clock, Tag } from "lucide-react";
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

const upcomingEvents = [
  {
    title: "Entrepreneurship Forum & Networking Summit 2026",
    date: "15 May 2026",
    time: "8:00 AM – 6:00 PM EAT",
    location: "Nairobi, Kenya",
    venue: "The Safari Park Hotel",
    category: "Summit",
    capacity: "1,500+ entrepreneurs",
    description: "A transformational gathering bringing together young entrepreneurs, business leaders, and innovators across the continent. Co-hosted with strategic partners to foster networking, learning, and collaboration for sustainable growth.",
    img: "/site-images/summit-home-event-cards-events-pages.jpeg",
    featured: true,
  },
  {
    title: "Strategic Growth & Leadership Summit 2026",
    date: "22 June 2026",
    time: "8:00 AM – 5:30 PM EAT",
    location: "Nairobi, Kenya",
    venue: "HH Towers",
    category: "Summit",
    capacity: "500+ business leaders",
    description: "Engaging 100+ SMEs and organizational leaders on sustainable growth strategies, influence-building, and market adaptability. Expert speakers share cutting-edge insights on strategic planning and leadership excellence.",
    img: "/site-images/awards.jpg",
    featured: false,
  },
  {
    title: "The Unspoken Conference 2026",
    date: "10 July 2026",
    time: "9:00 AM – 5:00 PM EAT",
    location: "Nairobi, Kenya",
    venue: "Radisson Blu Hotel",
    category: "Conference",
    capacity: "200+ young leaders",
    description: "A transformational gathering empowering 100+ young leaders, creatives, and changemakers to unlock their potential and drive social impact. Interactive workshops, keynote sessions, and networking opportunities.",
    img: "/site-images/masterclass.jpg",
    featured: false,
  },
];

const pastEvents = [
  {
    title: "Youth Spark Summit 2025",
    date: "March 29, 2025",
    location: "Nairobi Cinema, Nairobi",
    category: "Summit",
    attendees: "1,000+",
    img: "/site-images/forum.jpg",
  },
  {
    title: "The Unspoken Conference 2025",
    date: "March 15, 2025",
    location: "Nairobi, Kenya",
    category: "Conference",
    attendees: "100+",
    img: "/site-images/unspoken-2025-event.jpg",
  },
  {
    title: "The Growth Summit 2024",
    date: "October 12, 2024",
    location: "HH Towers, Nairobi",
    category: "Summit",
    attendees: "50+",
    img: "/site-images/growth-summit-2024-board.jpg",
  },
  {
    title: "Entrepreneurship Hub Africa 2024",
    date: "March 1, 2024",
    location: "Nairobi, Kenya",
    category: "Summit",
    attendees: "2,000+",
    img: "/site-images/enterpreneurship-2024.jpg",
  },
  {
    title: "Women in Leadership Forum 2024",
    date: "February 20, 2024",
    location: "Nairobi, Kenya",
    category: "Forum",
    attendees: "300+",
    img: "/site-images/women-leadership-2024.jpeg",
  },
  {
    title: "Strategic Planning Masterclass 2023",
    date: "November 15, 2023",
    location: "Nairobi, Kenya",
    category: "Training",
    attendees: "75",
    img: "/site-images/master-class-2023.jpeg",
  },
];

function RegistrationModal({ event, onClose }: { event: typeof upcomingEvents[0]; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", org: "", email: "", phone: "", role: "", dietary: "" });
  const eventRegMutation = trpc.eventRegistrations.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventRegMutation.mutateAsync({
        fullName: form.name,
        organisation: form.org || undefined,
        email: form.email,
        phone: form.phone,
        eventName: event.title,
        ticketType: form.role || undefined,
        dietaryRequirements: form.dietary || undefined,
      });
      toast.success(`Registration received for ${event.title}. A confirmation will be sent to ${form.email}.`);
      onClose();
    } catch (error) {
      toast.error("Failed to register. Please try again.");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(10,26,18,0.9)" }} onClick={onClose}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ backgroundColor: "#0F2B1E", border: "1px solid rgba(127,191,63,0.2)" }} onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b" style={{ borderColor: "rgba(127,191,63,0.15)" }}>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.4rem" }}>
            Register Now
          </div>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", fontWeight: 700, color: "#F5F0E8" }}>
            {event.title}
          </h3>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.8rem", color: "rgba(245,240,232,0.55)", marginTop: "0.25rem" }}>
            {event.date} · {event.location}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          <input style={inputStyle} placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input style={inputStyle} placeholder="Organisation *" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} required />
          <input type="email" style={inputStyle} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input style={inputStyle} placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input style={inputStyle} placeholder="Job Title / Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <input style={inputStyle} placeholder="Dietary requirements (if any)" value={form.dietary} onChange={(e) => setForm({ ...form, dietary: e.target.value })} />
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.72rem", color: "rgba(245,240,232,0.4)", fontStyle: "italic" }}>
            [Note: This is a registration concept. Actual payment/ticketing integration to be configured.]
          </p>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 text-xs" style={{ border: "1px solid rgba(127,191,63,0.2)", color: "rgba(245,240,232,0.6)", fontFamily: "'Montserrat', sans-serif", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Cancel
            </button>
            <button type="submit" className="flex-1 gis-btn-gold">
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function HostEventForm() {
  const [form, setForm] = useState({ name: "", org: "", email: "", phone: "", eventType: "", attendees: "", date: "", budget: "", message: "" });
  const hostEventMutation = trpc.hostEvent.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await hostEventMutation.mutateAsync({
        fullName: form.name,
        organisation: form.org,
        email: form.email,
        phone: form.phone,
        eventType: form.eventType,
        expectedAttendees: form.attendees || undefined,
        preferredDate: form.date || undefined,
        budgetRange: form.budget || undefined,
        additionalDetails: form.message || undefined,
      });
      toast.success("Thank you! Our events team will be in touch within 2 business days to discuss your event.");
      setForm({ name: "", org: "", email: "", phone: "", eventType: "", attendees: "", date: "", budget: "", message: "" });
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <FadeUp>
            <SectionLabel>Host Your Event</SectionLabel>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2, marginBottom: "1.25rem" }}>
              Let GIS Produce<br />
              <span style={{ color: "#7FBF3F" }}>Your Next Event</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.65)", fontSize: "0.9rem", lineHeight: 1.85, marginBottom: "2rem" }}>
              Whether you're planning a corporate conference, product launch, awards ceremony, or leadership retreat — our events team brings the expertise, creativity, and operational rigour to make it exceptional.
            </p>
            <div className="space-y-4">
              {[
                { icon: Users, text: "Events from 20 to 5,000+ attendees" },
                { icon: Calendar, text: "End-to-end management from concept to delivery" },
                { icon: MapPin, text: "Nairobi and across East Africa" },
                { icon: Tag, text: "Sponsorship facilitation available" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <Icon size={15} style={{ color: "#7FBF3F", flexShrink: 0 }} />
                  <span style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "0.875rem" }}>{text}</span>
                </div>
              ))}
            </div>
          </FadeUp>

          <FadeUp delay={0.2}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input style={inputStyle} placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input style={inputStyle} placeholder="Organisation *" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="email" style={inputStyle} placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <input style={inputStyle} placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} required>
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Event Type *</option>
                {["Conference / Summit", "Awards Ceremony / Gala", "Product Launch", "Corporate Retreat", "Training / Workshop", "Other"].map((t) => (
                  <option key={t} value={t} style={{ backgroundColor: "#0F2B1E" }}>{t}</option>
                ))}
              </select>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input style={inputStyle} placeholder="Expected Attendees *" value={form.attendees} onChange={(e) => setForm({ ...form, attendees: e.target.value })} required />
                <input style={inputStyle} placeholder="Preferred Date / Period" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
                <option value="" style={{ backgroundColor: "#0F2B1E" }}>Approximate Budget Range</option>
                {["Under KES 500K", "KES 500K – 1M", "KES 1M – 3M", "KES 3M – 10M", "Over KES 10M", "To be discussed"].map((b) => (
                  <option key={b} value={b} style={{ backgroundColor: "#0F2B1E" }}>{b}</option>
                ))}
              </select>
              <textarea style={{ ...inputStyle, minHeight: "110px", resize: "vertical" }} placeholder="Additional details about your event" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <button type="submit" className="gis-btn-gold w-full flex items-center justify-center gap-2">
                Submit Event Enquiry <Send size={14} />
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

export default function Events() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");
  const [selectedEvent, setSelectedEvent] = useState<typeof upcomingEvents[0] | null>(null);
  const publishedEvents = trpc.content.publicList.useQuery({ type: "event" });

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
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,26,18,0.88) 0%, rgba(10,26,18,0.8) 100%)" }} />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>Events</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Where Ideas Become<br />
              <span style={{ color: "#7FBF3F" }}>Movements</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.75)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "520px" }}>
              GIS produces East Africa's most consequential convenings — from intimate executive roundtables to large-scale national summits and gala ceremonies.
            </p>
          </motion.div>
        </div>
      </section>

      {publishedEvents.data && publishedEvents.data.length > 0 && (
        <section className="py-20 section-light">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <FadeUp>
              <div className="mb-10">
                <SectionLabel>Published From Admin</SectionLabel>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 700, color: "#0A1A12", lineHeight: 1.2 }}>
                  Live events added through the dashboard
                </h2>
              </div>
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedEvents.data.map((event, index) => (
                <FadeUp key={event.id} delay={index * 0.08}>
                  <div className="overflow-hidden h-full" style={{ backgroundColor: "#ffffff", border: "1px solid rgba(10,26,18,0.08)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                    {event.imageUrl && <img src={event.imageUrl} alt={event.title} className="w-full h-48 object-cover" />}
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7FBF3F" }}>
                          {event.category}
                        </span>
                        <span style={{ fontSize: "0.7rem", color: "#6b7280" }}>{event.eventDate || "Date TBA"}</span>
                      </div>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#0A1A12", lineHeight: 1.3, marginBottom: "0.75rem" }}>
                        {event.title}
                      </h3>
                      <p style={{ fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: "0.875rem", lineHeight: 1.7 }}>
                        {event.summary}
                      </p>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Events Tabs */}
      <section className="py-24 section-dark">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tab switcher */}
          <FadeUp>
            <div className="flex gap-0 mb-12 w-fit">
              {(["upcoming", "past"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    padding: "0.65rem 1.5rem",
                    backgroundColor: activeTab === tab ? "#7FBF3F" : "transparent",
                    color: activeTab === tab ? "#0A1A12" : "rgba(245,240,232,0.6)",
                    border: "1px solid rgba(127,191,63,0.3)",
                    borderRight: tab === "upcoming" ? "none" : "1px solid rgba(127,191,63,0.3)",
                    transition: "all 0.2s ease",
                  }}
                >
                  {tab === "upcoming" ? "Upcoming Events" : "Past Events"}
                </button>
              ))}
            </div>
          </FadeUp>

          {/* Upcoming Events */}
          {activeTab === "upcoming" && (
            <div className="space-y-6">
              {upcomingEvents.map((event, i) => (
                <FadeUp key={event.title} delay={i * 0.1}>
                  <div
                    className="grid grid-cols-1 lg:grid-cols-3 overflow-hidden"
                    style={{ border: "1px solid rgba(127,191,63,0.15)", backgroundColor: "#123122" }}
                  >
                    <div className="relative h-52 lg:h-auto overflow-hidden">
                      <img src={event.img} alt={event.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3">
                        <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", padding: "0.2rem 0.5rem", backgroundColor: "#7FBF3F", color: "#0A1A12" }}>
                          Upcoming
                        </span>
                      </div>
                      {event.featured && (
                        <div className="absolute top-3 right-3">
                          <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", padding: "0.2rem 0.5rem", backgroundColor: "#1A6B5C", color: "#F5F0E8" }}>
                            Featured
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-2 p-7 flex flex-col justify-between">
                      <div>
                        <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.5rem" }}>
                          {event.category}
                        </div>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "0.75rem", lineHeight: 1.3 }}>
                          {event.title}
                        </h3>
                        <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.875rem", lineHeight: 1.75, marginBottom: "1.25rem" }}>
                          {event.description}
                        </p>
                        <div className="flex flex-wrap gap-5 mb-5">
                          {[
                            { icon: Calendar, text: event.date },
                            { icon: Clock, text: event.time },
                            { icon: MapPin, text: `${event.venue}, ${event.location}` },
                            { icon: Users, text: event.capacity },
                          ].map(({ icon: Icon, text }) => (
                            <div key={text} className="flex items-center gap-2">
                              <Icon size={13} style={{ color: "#7FBF3F", flexShrink: 0 }} />
                              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.8rem", color: "rgba(245,240,232,0.6)" }}>{text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button onClick={() => setSelectedEvent(event)} className="gis-btn-gold">
                          Register Now
                        </button>
                        <Link href="/sponsorship">
                          <button className="gis-btn-outline">Sponsor This Event</button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          )}

          {/* Past Events */}
          {activeTab === "past" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event, i) => (
                <FadeUp key={event.title} delay={i * 0.07}>
                  <div className="overflow-hidden" style={{ border: "1px solid rgba(127,191,63,0.1)", backgroundColor: "#123122" }}>
                    <div className="relative h-44 overflow-hidden">
                      <img src={event.img} alt={event.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(10,26,18,0.6) 0%, transparent 60%)" }} />
                      <div className="absolute top-3 left-3">
                        <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", padding: "0.2rem 0.5rem", backgroundColor: "rgba(26,107,92,0.9)", color: "#F5F0E8" }}>
                          Past
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.4rem" }}>
                        {event.category}
                      </div>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "0.95rem", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.35, marginBottom: "0.75rem" }}>
                        {event.title}
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={11} style={{ color: "#7FBF3F" }} />
                          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "rgba(245,240,232,0.5)" }}>{event.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users size={11} style={{ color: "#7FBF3F" }} />
                          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "rgba(245,240,232,0.5)" }}>{event.attendees} attendees</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          )}
        </div>
      </section>

      <HostEventForm />

      {/* Registration Modal */}
      {selectedEvent && (
        <RegistrationModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}

      <Footer />
    </div>
  );
}

