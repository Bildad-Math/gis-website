import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <section className="pt-32 pb-16 section-dark">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3rem)", color: "#F5F0E8", marginBottom: "0.75rem" }}>
            Terms &amp; Conditions
          </h1>
          <p style={{ color: "rgba(245,240,232,0.7)", fontFamily: "'Inter', sans-serif" }}>
            Global Impactive Solutions (GIS) Ltd — Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </section>

      <section className="py-14 section-light">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8" style={{ fontFamily: "'Inter', sans-serif", color: "#304050", lineHeight: 1.8 }}>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>1. Acceptance of Terms</h2>
            <p>By using this website and engaging Global Impactive Solutions (GIS) Ltd services, you agree to these terms and all applicable laws and regulations.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>2. Services</h2>
            <p>GIS provides advisory, strategy, event management, leadership development, and communication services. Specific scope, timelines, and fees are confirmed through separate project agreements.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>3. Intellectual Property</h2>
            <p>All content on this website, including text, visuals, branding, and layout, is owned by or licensed to GIS unless otherwise stated and may not be used without permission.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>4. User Conduct</h2>
            <p>You agree not to submit false information, misuse forms, attempt unauthorised access, or disrupt website operations.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>5. Limitation of Liability</h2>
            <p>GIS is not liable for indirect or consequential losses arising from use of this site. Information is provided in good faith but may be updated without prior notice.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>6. Changes and Contact</h2>
            <p>We may revise these terms periodically. For questions regarding these terms, contact us at <a href="mailto:globalimpactivesolutions@gmail.com" className="underline">globalimpactivesolutions@gmail.com</a>.</p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
