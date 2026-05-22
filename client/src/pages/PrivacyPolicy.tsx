import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <section className="pt-32 pb-16 section-dark">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3rem)", color: "#F5F0E8", marginBottom: "0.75rem" }}>
            Privacy Policy
          </h1>
          <p style={{ color: "rgba(245,240,232,0.7)", fontFamily: "'Inter', sans-serif" }}>
            Global Impactive Solutions (GIS) Ltd — Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </section>

      <section className="py-14 section-light">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8" style={{ fontFamily: "'Inter', sans-serif", color: "#304050", lineHeight: 1.8 }}>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>1. Information We Collect</h2>
            <p>We collect information you submit through our forms, including name, email, phone number, organisation details, and enquiry content for consultations, proposals, events, sponsorships, careers, and newsletter subscriptions.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>2. How We Use Your Information</h2>
            <p>We use submitted data to respond to enquiries, deliver services, process registrations, send confirmations, provide newsletter updates, and improve our service quality and client experience.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>3. Data Security</h2>
            <p>We apply reasonable technical and administrative controls to protect your information from unauthorised access, loss, misuse, or disclosure.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>4. Data Sharing</h2>
            <p>We do not sell your personal information. We only share data with trusted service providers where required for website operations, communication delivery, and service execution.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>5. Retention</h2>
            <p>We retain data for as long as needed to fulfil service, legal, and operational obligations, and then securely delete or anonymise where practical.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "#0A1A12" }}>6. Your Rights</h2>
            <p>You may request access, correction, or deletion of your personal information by contacting us at <a href="mailto:globalimpactivesolutions@gmail.com" className="underline">globalimpactivesolutions@gmail.com</a>.</p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
