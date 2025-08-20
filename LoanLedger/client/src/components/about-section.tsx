import { Rocket, Handshake, TrendingUp, Shield } from "lucide-react";

const features = [
  {
    title: "Fast Approval Process",
    description: "Get approved in as little as 24 hours with our streamlined application process.",
    icon: Rocket
  },
  {
    title: "Personalized Service",
    description: "Work directly with experienced loan specialists who understand your industry.",
    icon: Handshake
  },
  {
    title: "Competitive Rates",
    description: "Access competitive interest rates and flexible terms tailored to your business needs.",
    icon: TrendingUp
  },
  {
    title: "Secure & Trusted",
    description: "Bank-level security and transparent lending practices you can trust.",
    icon: Shield
  }
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-6">
              Why Choose INSTO-LENDO?
            </h2>
            <p className="text-lg text-slate-600 mb-8">
              Starting from university campuses and expanding to serve the working class across Zambia, 
              we've successfully circulated over K200,000 in microfinance solutions with a growing network.
            </p>

            <div className="space-y-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div key={index} className="flex items-start">
                    <div className="bg-blue-50 w-12 h-12 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                      <IconComponent className="text-primary text-xl h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 mb-2">{feature.title}</h3>
                      <p className="text-slate-600">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <img 
              src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Professional business team meeting discussing financing solutions in modern office" 
              className="rounded-xl shadow-xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
