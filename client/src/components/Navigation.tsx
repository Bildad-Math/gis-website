/*
 * GIS Ltd — Navigation Component
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 * Sticky header: transparent over hero → solid navy on scroll
 * Mobile-first hamburger menu
 */

import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Strategic Planning & Advisory", href: "/services#strategic" },
      { label: "Event Management", href: "/services#events" },
      { label: "Public Relations & Communications", href: "/services#pr" },
      { label: "Leadership Development", href: "/services#leadership" },
    ],
  },
  { label: "Events", href: "/events" },
  { label: "Insights", href: "/insights" },
  { label: "Sponsorship", href: "/sponsorship" },
  { label: "Contact", href: "/contact" },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const isHome = location === "/";
  const isTransparent = isHome && !scrolled;

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          backgroundColor: isTransparent ? "transparent" : "#0A1A12",
          borderBottom: isTransparent ? "none" : "1px solid rgba(200, 149, 46, 0.15)",
          boxShadow: isTransparent ? "none" : "0 4px 30px rgba(0,0,0,0.4)",
        }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 group">
                <div className="relative w-10 h-10 flex-shrink-0">
                  <img src="/gis-logo.png" alt="GIS Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div
                    className="font-bold text-sm tracking-wider leading-none"
                    style={{ fontFamily: "'Montserrat', sans-serif", color: "#7FBF3F" }}
                  >
                    GIS
                  </div>
                  <div
                    className="text-xs tracking-widest leading-none mt-0.5"
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      color: isTransparent ? "rgba(245,240,232,0.7)" : "rgba(245,240,232,0.6)",
                      fontSize: "0.55rem",
                      letterSpacing: "0.15em",
                    }}
                  >
                    GLOBAL IMPACTIVE SOLUTIONS
                  </div>
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) =>
                link.children ? (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(link.label)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      className="gis-nav-link flex items-center gap-1 py-2"
                      style={{ color: isTransparent ? "rgba(245,240,232,0.85)" : "rgba(245,240,232,0.85)" }}
                    >
                      {link.label}
                      <ChevronDown size={12} className={`transition-transform duration-200 ${activeDropdown === link.label ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {activeDropdown === link.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.2 }}
                          className="absolute top-full left-0 mt-1 w-64 py-2"
                          style={{
                            backgroundColor: "#0A1A12",
                            border: "1px solid rgba(127,191,63,0.2)",
                            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                          }}
                        >
                          {link.children.map((child) => (
                            <Link key={child.label} href={child.href}>
                              <div
                                className="block px-5 py-3 text-xs tracking-wider transition-colors duration-200 hover:text-[#7FBF3F]"
                                style={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 500,
                                  color: "rgba(245,240,232,0.75)",
                                  letterSpacing: "0.08em",
                                }}
                              >
                                {child.label}
                              </div>
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link key={link.label} href={link.href}>
                    <span
                      className="gis-nav-link py-2 hover:text-[#7FBF3F] transition-colors duration-200"
                      style={{ color: isTransparent ? "rgba(245,240,232,0.85)" : "rgba(245,240,232,0.85)" }}
                    >
                      {link.label}
                    </span>
                  </Link>
                )
              )}
            </nav>

            {/* CTA + Hamburger */}
            <div className="flex items-center gap-4">
              <Link href="/contact" className="hidden lg:block">
                <button className="gis-btn-gold text-xs">Book a Consultation</button>
              </Link>
              <button
                className="lg:hidden p-2 transition-colors"
                style={{ color: "rgba(245,240,232,0.9)" }}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-0 z-40 lg:hidden"
            style={{ backgroundColor: "#0A1A12" }}
          >
            <div className="flex flex-col h-full pt-20 pb-8 px-6 overflow-y-auto">
              <nav className="flex flex-col gap-1">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 + 0.1 }}
                  >
                    {link.children ? (
                      <div>
                        <button
                          className="w-full flex items-center justify-between py-4 border-b"
                          style={{
                            borderColor: "rgba(127,191,63,0.15)",
                            fontFamily: "'Montserrat', sans-serif",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "rgba(245,240,232,0.9)",
                          }}
                          onClick={() => setActiveDropdown(activeDropdown === link.label ? null : link.label)}
                        >
                          {link.label}
                          <ChevronDown size={14} className={`transition-transform ${activeDropdown === link.label ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence>
                          {activeDropdown === link.label && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden pl-4"
                            >
                              {link.children.map((child) => (
                                <Link key={child.label} href={child.href}>
                                  <div
                                    className="py-3 border-b text-xs"
                                    style={{
                                      borderColor: "rgba(127,191,63,0.08)",
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontWeight: 500,
                                      letterSpacing: "0.08em",
                                      color: "rgba(245,240,232,0.65)",
                                    }}
                                  >
                                    {child.label}
                                  </div>
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ) : (
                      <Link href={link.href}>
                        <div
                          className="py-4 border-b"
                          style={{
                            borderColor: "rgba(127,191,63,0.15)",
                            fontFamily: "'Montserrat', sans-serif",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "rgba(245,240,232,0.9)",
                          }}
                        >
                          {link.label}
                        </div>
                      </Link>
                    )}
                  </motion.div>
                ))}
              </nav>
              <div className="mt-8">
                <Link href="/contact">
                  <button className="gis-btn-gold w-full text-center">Book a Consultation</button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

