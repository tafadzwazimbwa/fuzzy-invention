import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Shield, 
  Clock, 
  FileText,
  Check 
} from "lucide-react";

const services = [
  {
    title: "1 Week Loan",
    description: "Short-term collateral loan with 20% charge. Quick access to Kwacha for urgent needs.",
    icon: Clock,
    features: ["20% charge", "7-day term", "Collateral secured"],
    bgColor: "bg-green-50"
  },
  {
    title: "2 Week Loan",
    description: "Extended short-term loan with 25% charge. Ideal for medium-term financial needs.",
    icon: Clock,
    features: ["25% charge", "14-day term", "Collateral secured"],
    bgColor: "bg-green-50"
  },
  {
    title: "3 Week Loan", 
    description: "Three-week collateral loan with 30% charge. Perfect for planned expenses.",
    icon: Clock,
    features: ["30% charge", "21-day term", "Collateral secured"],
    bgColor: "bg-green-50"
  },
  {
    title: "4 Week Loan",
    description: "Maximum term collateral loan with 35% charge. Best for larger financial needs.",
    icon: Clock,
    features: ["35% charge", "28-day term", "Collateral secured"],
    bgColor: "bg-green-50"
  },
  {
    title: "Loan Requirements",
    description: "Simple documentation process for all collateral-based loans. Fast approval guaranteed.",
    icon: FileText,
    features: ["NRC photos required", "Passport & photo", "Collateral proof needed"],
    bgColor: "bg-green-50"
  },
  {
    title: "Collateral Security",
    description: "Your valuables secure your loan. Fair valuations and safe storage guaranteed.",
    icon: Shield,
    features: ["Fair valuations", "Secure storage", "Proof of ownership"],
    bgColor: "bg-green-50"
  }
];

export default function ServicesSection() {
  const scrollToApply = () => {
    const element = document.querySelector("#apply");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="services" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            Microfinance Solutions for Zambia
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Starting with university students and expanding to the working class, 
            we've circulated over K200,000 and continue growing across Zambian universities.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card key={index} className="hover:shadow-xl transition-shadow duration-300 border border-gray-100">
                <CardHeader>
                  <div className={`w-16 h-16 rounded-lg flex items-center justify-center mb-4 ${service.bgColor}`}>
                    <IconComponent className="text-primary text-2xl h-8 w-8" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-slate-800">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-6">
                    {service.description}
                  </p>
                  <ul className="space-y-2 mb-6">
                    {service.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-sm text-slate-600">
                        <Check className="text-green-500 mr-2 h-4 w-4" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    onClick={scrollToApply}
                    className="w-full bg-primary hover:bg-blue-700 text-white"
                  >
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
