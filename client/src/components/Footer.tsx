/*
 * GIS Ltd — Footer Component
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Deep navy background, gold accents, comprehensive links
 */

import { Link } from "wouter";
import { Mail, Phone, MapPin, Linkedin, Facebook, Instagram, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Footer() {
  const [email, setEmail] = useState("");
  const newsletterMutation = trpc.newsletter.subscribe.useMutation();

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        await newsletterMutation.mutateAsync({ email });
        toast.success("Thank you for subscribing to our insights newsletter.");
        setEmail("");
      } catch {
        toast.error("Failed to subscribe. Please try again.");
      }
    }
  };

  return (
    <footer style={{ backgroundColor: "#0A1A12" }}>
      {/* Main Footer */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 flex-shrink-0">
                <img src="/gis-logo.png" alt="GIS Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, color: "#7FBF3F", fontSize: "0.9rem", letterSpacing: "0.15em" }}>
                  GIS LTD
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", color: "rgba(245,240,232,0.5)", fontSize: "0.5rem", letterSpacing: "0.15em" }}>
                  GLOBAL IMPACTIVE SOLUTIONS
                </div>
              </div>
            </div>
            <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", color: "rgba(245,240,232,0.7)", fontSize: "1rem", lineHeight: 1.6, marginBottom: "1.25rem" }}>
              "Igniting Progress. Expanding Influence."
            </p>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.55)", fontSize: "0.85rem", lineHeight: 1.75, marginBottom: "1.5rem" }}>
              A Nairobi-based firm delivering strategic consulting, world-class events, communications excellence, and leadership transformation across East Africa and beyond.
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {[
                { Icon: Linkedin, href: "https://www.linkedin.com/in/global-impactive-solution-790a57385/", label: "LinkedIn" },
                { Icon: Facebook, href: "https://www.facebook.com/p/Global-impactive-solutions-61559385128207/", label: "Facebook" },
                { Icon: Instagram, href: "https://www.instagram.com/globalimpactivesolution/", label: "Instagram" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center transition-all duration-200 hover:border-[#7FBF3F]"
                  style={{ border: "1px solid rgba(127,191,63,0.25)", color: "rgba(245,240,232,0.6)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#7FBF3F")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(245,240,232,0.6)")}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "1.25rem" }}>
              Services
            </h4>
            <ul className="space-y-3">
              {[
                { label: "Strategic Planning & Advisory", href: "/services#strategic" },
                { label: "Event Management", href: "/services#events" },
                { label: "Public Relations & Communications", href: "/services#pr" },
                { label: "Leadership Development", href: "/services#leadership" },
                { label: "Sponsorship Facilitation", href: "/sponsorship" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>
                    <span
                      className="text-xs transition-colors duration-200 hover:text-[#7FBF3F]"
                      style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", lineHeight: 1.5 }}
                    >
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "1.25rem" }}>
              Company
            </h4>
            <ul className="space-y-3">
              {[
                { label: "About GIS", href: "/about" },
                { label: "Our Team", href: "/about#team" },
                { label: "Events", href: "/events" },
                { label: "Insights & Blog", href: "/insights" },
                { label: "Careers", href: "/careers" },
                { label: "Contact", href: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>
                    <span
                      className="text-xs transition-colors duration-200 hover:text-[#7FBF3F]"
                      style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", lineHeight: 1.5 }}
                    >
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h4 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "1.25rem" }}>
              Get In Touch
            </h4>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2.5">
                <MapPin size={13} style={{ color: "#7FBF3F", marginTop: "2px", flexShrink: 0 }} />
                <span style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.8rem", lineHeight: 1.6 }}>
                  Nairobi, Kenya
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={13} style={{ color: "#7FBF3F", flexShrink: 0 }} />
                <span style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.8rem" }}>
                  +254 794528346 / 0799 285 195
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={13} style={{ color: "#7FBF3F", flexShrink: 0 }} />
                <span style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.8rem" }}>
                  globalimpactivesolutions@gmail.com
                </span>
              </li>
            </ul>

            {/* Newsletter */}
            <div>
              <p style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.5)", marginBottom: "0.75rem" }}>
                Insights Newsletter
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-0">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  required
                  className="flex-1 px-3 py-2.5 text-xs outline-none"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(127,191,63,0.2)",
                    borderRight: "none",
                    color: "rgba(245,240,232,0.8)",
                    fontFamily: "'Inter', sans-serif",
                  }}
                />
                <button
                  type="submit"
                  className="px-3 py-2.5 transition-colors duration-200"
                  style={{ backgroundColor: "#7FBF3F", color: "#0A1A12" }}
                  aria-label="Subscribe"
                >
                  <ArrowRight size={14} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: "1px solid rgba(127,191,63,0.12)" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.35)", fontSize: "0.75rem" }}>
            © {new Date().getFullYear()} Global Impactive Solutions Ltd. All rights reserved.
          </p>
          <div className="flex gap-5">
            {[
              { label: "Privacy Policy", href: "/privacy-policy" },
              { label: "Terms & Conditions", href: "/terms-and-conditions" },
            ].map((item) => (
              <Link key={item.label} href={item.href}>
                <span
                  style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.35)", fontSize: "0.75rem" }}
                  className="hover:text-[#7FBF3F] transition-colors duration-200"
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

