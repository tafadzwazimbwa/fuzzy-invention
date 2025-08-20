import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Michael Rodriguez",
    company: "Rodriguez Family Restaurants",
    content: "Capital Business Loans helped us expand our restaurant chain with a quick SBA loan approval. The process was smooth and their team was incredibly supportive throughout.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100"
  },
  {
    name: "Sarah Chen",
    company: "Precision Manufacturing Co.",
    content: "The equipment financing we received allowed us to upgrade our manufacturing line. Same-day approval and competitive rates made the difference for our tight timeline.",
    image: "https://pixabay.com/get/g9bd94b26a0121c8b38e5e4330d10e4e7d7b34c478529c5a3a21d67418b30676522cefb3c17afc7ecf1d94f1ad750e31bed818d57410ee91fdfa30b0b96dfdb5a_1280.jpg"
  },
  {
    name: "David Thompson",
    company: "Thompson Retail Group",
    content: "Their working capital line of credit has been a game-changer for managing our seasonal cash flow. Professional service and transparent terms throughout.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100"
  }
];

export default function TestimonialsSection() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            What Our Clients Say
          </h2>
          <p className="text-xl text-slate-600">
            Hear from business owners who've grown with our financing solutions.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center">
                  <img 
                    src={testimonial.image} 
                    alt={`Professional headshot of ${testimonial.name}`}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  <div>
                    <div className="font-semibold text-slate-800">{testimonial.name}</div>
                    <div className="text-sm text-slate-600">{testimonial.company}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
