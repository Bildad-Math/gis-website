import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function createLazyRoute(loader: () => Promise<{ default: ComponentType }>) {
  const LazyComponent = lazy(loader);
  return function LazyRouteComponent() {
    return (
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center text-emerald-900">
            Loading...
          </div>
        }
      >
        <LazyComponent />
      </Suspense>
    );
  };
}

const About = createLazyRoute(() => import("./pages/About"));
const Services = createLazyRoute(() => import("./pages/Services"));
const Events = createLazyRoute(() => import("./pages/Events"));
const Insights = createLazyRoute(() => import("./pages/Insights"));
const Contact = createLazyRoute(() => import("./pages/Contact"));
const Sponsorship = createLazyRoute(() => import("./pages/Sponsorship"));
const Careers = createLazyRoute(() => import("./pages/Careers"));
const AdminDashboard = createLazyRoute(() => import("./pages/AdminDashboard"));
const PrivacyPolicy = createLazyRoute(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = createLazyRoute(() => import("./pages/TermsAndConditions"));

type SeoEntry = {
  title: string;
  description: string;
  keywords: string;
  path: string;
  type?: "website" | "article";
  noindex?: boolean;
};

const SEO_ENTRIES: SeoEntry[] = [
  {
    path: "/",
    title: "Global Impactive Solutions Ltd | Strategic Consulting & Events in Nairobi",
    description:
      "Global Impactive Solutions (GIS) delivers strategic planning, executive advisory, event management, PR and leadership development in Nairobi, Kenya.",
    keywords:
      "strategic consulting Nairobi, event management Kenya, public relations Kenya, leadership development East Africa, GIS consulting",
    type: "website",
  },
  {
    path: "/about",
    title: "About GIS | Strategic Advisory Firm in Nairobi",
    description:
      "Learn about Global Impactive Solutions, our mission, values, leadership team, and impact across strategy, communications, and leadership in East Africa.",
    keywords:
      "about GIS, consulting firm Nairobi, strategic advisory East Africa, leadership team GIS",
  },
  {
    path: "/services",
    title: "Services | Strategy, PR, Events & Leadership Development",
    description:
      "Explore GIS services: strategic planning, public relations, event management, and leadership development programs for organizations and institutions.",
    keywords:
      "strategic planning services, PR consultancy Kenya, event planning Nairobi, leadership training Kenya",
  },
  {
    path: "/events",
    title: "Events | GIS Summits, Forums & Masterclasses",
    description:
      "Discover GIS events including leadership summits, business forums, and professional masterclasses designed for measurable growth and impact.",
    keywords:
      "business summit Kenya, leadership forum Nairobi, masterclass events Kenya, GIS events",
  },
  {
    path: "/insights",
    title: "Insights | Strategy, Leadership & Communications Articles",
    description:
      "Read GIS insights on strategic planning, executive leadership, communications, and organizational growth in Africa.",
    keywords:
      "strategic insights Kenya, leadership articles Africa, communications strategy blog",
    type: "article",
  },
  {
    path: "/contact",
    title: "Contact GIS | Book Consultation in Nairobi",
    description:
      "Contact Global Impactive Solutions for consultations, proposals, partnerships, and event support. Nairobi, Kenya.",
    keywords:
      "contact GIS, consulting Nairobi contact, book strategy consultation Kenya",
  },
  {
    path: "/sponsorship",
    title: "Sponsorship Opportunities | GIS Events & Partnerships",
    description:
      "Partner with GIS through strategic sponsorship opportunities for events and programs across Kenya and East Africa.",
    keywords:
      "event sponsorship Kenya, partnership opportunities Nairobi, GIS sponsorship",
  },
  {
    path: "/careers",
    title: "Careers at GIS | Join Our Consulting Team",
    description:
      "Explore career opportunities at Global Impactive Solutions in strategic consulting, communications, events, and leadership development.",
    keywords:
      "careers in consulting Kenya, GIS jobs Nairobi, event and PR jobs Kenya",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | Global Impactive Solutions",
    description:
      "Read the GIS privacy policy and how we collect, process, and protect personal information.",
    keywords: "GIS privacy policy, data protection policy Kenya",
  },
  {
    path: "/terms-and-conditions",
    title: "Terms and Conditions | Global Impactive Solutions",
    description:
      "Review the terms and conditions for using GIS services and digital platforms.",
    keywords: "GIS terms and conditions, service terms Kenya",
  },
  {
    path: "/admin",
    title: "Admin Portal | Global Impactive Solutions",
    description: "Administrative access for authorized GIS team members.",
    keywords: "GIS admin portal",
    noindex: true,
  },
];

function upsertMeta(attribute: "name" | "property", key: string, content: string) {
  const selector = `meta[${attribute}="${key}"]`;
  let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!tag) {
    tag = document.createElement("link");
    tag.rel = rel;
    document.head.appendChild(tag);
  }
  tag.href = href;
}

function upsertJsonLd(id: string, json: Record<string, unknown>) {
  let script = document.head.querySelector(`#${id}`) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(json);
}

function SeoManager() {
  const [location] = useLocation();

  useEffect(() => {
    const entry = SEO_ENTRIES.find((item) => item.path === location) ?? SEO_ENTRIES[0];
    const origin = window.location.origin;
    const canonicalPath = entry.path === "/" ? "/" : entry.path.replace(/\/+$/, "");
    const canonicalUrl = `${origin}${canonicalPath}`;
    const ogImage = `${origin}/gis-logo.png`;

    document.title = entry.title;
    upsertMeta("name", "description", entry.description);
    upsertMeta("name", "keywords", entry.keywords);
    upsertMeta("name", "robots", entry.noindex ? "noindex, nofollow" : "index, follow");
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", entry.title);
    upsertMeta("name", "twitter:description", entry.description);
    upsertMeta("name", "twitter:image", ogImage);
    upsertMeta("property", "og:title", entry.title);
    upsertMeta("property", "og:description", entry.description);
    upsertMeta("property", "og:type", entry.type ?? "website");
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", ogImage);
    upsertLink("canonical", canonicalUrl);

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Global Impactive Solutions Ltd",
      url: origin,
      logo: `${origin}/gis-logo.png`,
      email: "globalimpactivesolutions@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Nairobi",
        addressCountry: "KE",
      },
      sameAs: [],
    };
    upsertJsonLd("gis-org-jsonld", structuredData);
  }, [location]);

  return null;
}

function ImageOptimizationManager() {
  const [location] = useLocation();

  useEffect(() => {
    const optimizeImages = () => {
      const images = Array.from(document.querySelectorAll("img"));
      images.forEach((img, index) => {
        if (!img.getAttribute("loading")) {
          const isHomepageHero = location === "/" && index === 0;
          img.setAttribute("loading", isHomepageHero ? "eager" : "lazy");
        }
        if (!img.getAttribute("decoding")) {
          img.setAttribute("decoding", "async");
        }
      });
    };

    optimizeImages();
    const observer = new MutationObserver(() => optimizeImages());
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location]);

  return null;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/services" component={Services} />
      <Route path="/events" component={Events} />
      <Route path="/insights" component={Insights} />
      <Route path="/contact" component={Contact} />
      <Route path="/sponsorship" component={Sponsorship} />
      <Route path="/careers" component={Careers} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-and-conditions" component={TermsAndConditions} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-right" />
          <SeoManager />
          <ImageOptimizationManager />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

