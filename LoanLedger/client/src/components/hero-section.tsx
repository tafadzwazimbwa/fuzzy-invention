import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export default function HeroSection() {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="bg-gradient-to-br from-primary to-green-600 text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-slide-up">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
              Emergency loans made easy with{" "}
              <span className="text-yellow-300">INSTO-LENDO</span>
            </h1>
            <p className="text-xl text-green-100 mb-8 leading-relaxed">
              • Short-term collateral based loans<br/>
              • 1-4 week loan terms available<br/>
              • Quick approval with collateral<br/>
              • Competitive rates in Kwacha
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button 
                onClick={() => scrollToSection("#apply")}
                className="bg-white text-primary hover:bg-gray-50 px-8 py-3 text-lg font-semibold transform hover:scale-105 transition-all duration-200"
              >
                Apply in Minutes
              </Button>
              <Button 
                variant="outline"
                onClick={() => scrollToSection("#calculator")}
                className="border-2 border-white bg-transparent text-white hover:bg-white hover:text-primary px-8 py-3 text-lg font-semibold transition-all duration-200"
              >
                Calculate Payments
              </Button>
            </div>

            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center">
                <Check className="text-green-400 mr-2 h-4 w-4" />
                <span>Same-day approval</span>
              </div>
              <div className="flex items-center">
                <Check className="text-green-400 mr-2 h-4 w-4" />
                <span>Flexible repayment</span>
              </div>
              <div className="flex items-center">
                <Check className="text-green-400 mr-2 h-4 w-4" />
                <span>Competitive rates</span>
              </div>
            </div>
          </div>

          <div className="lg:pl-8 animate-fade-in">
            <img 
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Professional businesspeople discussing financing options in modern office" 
              className="rounded-xl shadow-2xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
