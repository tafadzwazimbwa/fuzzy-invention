import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import ServicesSection from "@/components/services-section";
import CalculatorSection from "@/components/calculator-section";
import ApplicationForm from "@/components/application-form";
import TestimonialsSection from "@/components/testimonials-section";
import AboutSection from "@/components/about-section";
import LoanStatusSection from "@/components/loan-status-section";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";

// Trust Indicators Component
function TrustIndicators() {
  const stats = [
    { value: "K200,000+", label: "Kwacha Circulated" },
    { value: "Multi-University", label: "Campus Presence" },
    { value: "Students + Working Class", label: "Target Market" },
    { value: "24h", label: "Fast Approval" }
  ];

  return (
    <section className="bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <HeroSection />
      <TrustIndicators />
      <ServicesSection />
      <CalculatorSection />
      <ApplicationForm />
      <TestimonialsSection />
      <AboutSection />
      <LoanStatusSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
