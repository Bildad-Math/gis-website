/*
 * GIS Ltd — Insights / Blog Page
 * Design: Quiet Luxury — Executive Consulting Aesthetic
 */

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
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

const categories = ["All", "Updates", "Campaigns"];

export default function Insights() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const publishedUpdates = trpc.content.publicList.useQuery({ type: "update" });
  const publishedCampaigns = trpc.content.publicList.useQuery({ type: "campaign" });
  const newsletterMutation = trpc.newsletter.subscribe.useMutation();

  const websiteContent = [...(publishedUpdates.data ?? []), ...(publishedCampaigns.data ?? [])].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  const filtered = websiteContent.filter((a) => {
    const matchCat =
      activeCategory === "All" ||
      (activeCategory === "Updates" && a.type === "update") ||
      (activeCategory === "Campaigns" && a.type === "campaign");
    const matchSearch =
      !searchQuery ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.body.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = filtered.find((a) => a.featured);
  const rest = filtered.filter((a) => a.id !== featured?.id);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        await newsletterMutation.mutateAsync({ email });
        toast.success("You're subscribed! Expect our next insights edition in your inbox soon.");
        setEmail("");
      } catch {
        toast.error("Failed to subscribe. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Page Hero */}
      <section className="pt-32 pb-16" style={{ backgroundColor: "#0A1A12" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <SectionLabel>Insights</SectionLabel>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Perspectives on<br />
              <span style={{ color: "#7FBF3F" }}>Strategy & Leadership</span>
            </h1>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.7)", fontSize: "1.05rem", lineHeight: 1.8, maxWidth: "520px" }}>
              Thinking, analysis, and perspectives from the GIS team — on strategy, leadership, communications, and the African business landscape.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8" style={{ backgroundColor: "#0F2B1E", borderBottom: "1px solid rgba(127,191,63,0.1)" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    padding: "0.4rem 0.875rem",
                    backgroundColor: activeCategory === cat ? "#7FBF3F" : "transparent",
                    color: activeCategory === cat ? "#0A1A12" : "rgba(245,240,232,0.6)",
                    border: "1px solid rgba(127,191,63,0.25)",
                    transition: "all 0.2s ease",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search size={14} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "rgba(245,240,232,0.4)" }} />
              <input
                placeholder="Search insights..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  paddingLeft: "2.25rem",
                  paddingRight: "0.875rem",
                  paddingTop: "0.5rem",
                  paddingBottom: "0.5rem",
                  backgroundColor: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(127,191,63,0.2)",
                  color: "rgba(245,240,232,0.8)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "0.8rem",
                  outline: "none",
                  width: "220px",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="py-20 section-light">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", color: "#6b7280", fontSize: "1.1rem" }}>
                No articles found matching your criteria.
              </p>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {featured && (
                <FadeUp>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 mb-12 overflow-hidden" style={{ border: "1px solid rgba(10,26,18,0.1)", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
                    <div className="relative h-72 lg:h-auto overflow-hidden">
                      {featured.imageUrl ? (
                        <img src={featured.imageUrl} alt={featured.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[rgba(245,240,232,0.1)]" />
                      )}
                      <div className="absolute top-4 left-4">
                        <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", padding: "0.25rem 0.6rem", backgroundColor: "#7FBF3F", color: "#0A1A12" }}>
                          Featured
                        </span>
                      </div>
                    </div>
                    <div className="p-8 lg:p-10 flex flex-col justify-center" style={{ backgroundColor: "#0A1A12" }}>
                      <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#7FBF3F", marginBottom: "0.75rem" }}>
                        {featured.category}
                      </div>
                      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.3rem, 2.5vw, 1.8rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.3, marginBottom: "1rem" }}>
                        {featured.title}
                      </h2>
                      <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.65)", fontSize: "0.875rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
                        {featured.summary}
                      </p>
                      <div className="flex items-center gap-4 mb-5">
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "rgba(245,240,232,0.45)" }}>
                          {new Date(featured.updatedAt).toLocaleDateString()}
                        </span>
                        <span style={{ color: "rgba(127,191,63,0.3)" }}>·</span>
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "rgba(245,240,232,0.45)" }}>
                          {featured.type}
                        </span>
                      </div>
                      <a href={`/insights#${featured.slug}`} className="gis-btn-gold flex items-center gap-2 w-fit">
                        Read Article <ArrowRight size={14} />
                      </a>
                    </div>
                  </div>
                </FadeUp>
              )}

              {/* Article Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {rest.map((article, i) => (
                  <FadeUp key={article.id} delay={i * 0.08}>
                    <div
                      className="group overflow-hidden cursor-pointer"
                      style={{ border: "1px solid rgba(10,26,18,0.1)", backgroundColor: "#ffffff", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "translateY(0)"; }}
                    >
                      <div className="relative h-48 overflow-hidden">
                        {article.imageUrl ? (
                          <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="w-full h-full bg-[rgba(10,26,18,0.06)]" />
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-3">
                          <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7FBF3F" }}>
                            {article.category}
                          </span>
                          <span style={{ color: "rgba(127,191,63,0.3)" }}>·</span>
                          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.72rem", color: "#9ca3af" }}>{article.type}</span>
                        </div>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 700, color: "#0A1A12", lineHeight: 1.4, marginBottom: "0.6rem" }}>
                          {article.title}
                        </h3>
                        <p style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280", fontSize: "0.825rem", lineHeight: 1.7, marginBottom: "1rem" }}>
                          {article.summary}
                        </p>
                        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.72rem", color: "#9ca3af" }}>
                          {new Date(article.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20" style={{ backgroundColor: "#0F2B1E" }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto text-center">
            <FadeUp>
              <SectionLabel>Stay Informed</SectionLabel>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2, marginBottom: "1rem" }}>
                The GIS Insights Newsletter
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "rgba(245,240,232,0.6)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: "2rem" }}>
                Receive our latest thinking on strategy, leadership, and the African business landscape — delivered to your inbox monthly.
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-0 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  style={{
                    flex: 1,
                    padding: "0.875rem 1rem",
                    backgroundColor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(127,191,63,0.25)",
                    borderRight: "none",
                    color: "rgba(245,240,232,0.9)",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "0.875rem",
                    outline: "none",
                  }}
                />
                <button type="submit" className="gis-btn-gold px-6">
                  Subscribe
                </button>
              </form>
            </FadeUp>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

