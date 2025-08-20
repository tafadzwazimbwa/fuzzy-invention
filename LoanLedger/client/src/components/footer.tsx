import { Linkedin, Twitter, Facebook } from "lucide-react";
import Logo from "@/components/logo";

const loanProducts = [
  "Student Loans",
  "Working Class Loans",
  "Gadgets Trade-in",
  "Gadgets Lay-by Plans",
  "Emergency Loans",
  "University Expansion"
];

const resources = [
  "Loan Calculator",
  "Industry Guides",
  "Blog",
  "FAQ",
  "Customer Portal",
  "Application Status"
];

export default function Footer() {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-slate-800 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <Logo className="text-white mb-4" />
            <p className="text-gray-300 mb-4">
              Emergency loans made easy. Microfinance solutions for your immediate needs.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-primary transition-colors">
                <Linkedin className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-300 hover:text-primary transition-colors">
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-300 hover:text-primary transition-colors">
                <Facebook className="h-6 w-6" />
              </a>
            </div>
          </div>

          {/* Loan Products */}
          <div>
            <h4 className="font-semibold mb-4">Loan Products</h4>
            <ul className="space-y-2 text-gray-300">
              {loanProducts.map((product, index) => (
                <li key={index}>
                  <button 
                    onClick={() => scrollToSection("#services")}
                    className="hover:text-primary transition-colors text-left"
                  >
                    {product}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-gray-300">
              {resources.map((resource, index) => (
                <li key={index}>
                  <button 
                    onClick={() => {
                      if (resource === "Loan Calculator") scrollToSection("#calculator");
                      else scrollToSection("#contact");
                    }}
                    className="hover:text-primary transition-colors text-left"
                  >
                    {resource}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <div className="space-y-2 text-gray-300">
              <div className="flex items-center">
                <span>+260 77 204 1284</span>
              </div>
              <div className="flex items-center">
                <span>bonginkositshuma2002@gmail.com</span>
              </div>
              <div className="flex items-start">
                <span>
                  Bonginkosi Andile Tshuma<br />
                  Microfinance Solutions<br />
                  Zambia
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-300">
              <p>&copy; 2024 INSTO-LENDO Microfinance Solutions. All rights reserved.</p>
            </div>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-300 hover:text-primary transition-colors text-sm">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-300 hover:text-primary transition-colors text-sm">
                Terms of Service
              </a>
              <a href="#" className="text-gray-300 hover:text-primary transition-colors text-sm">
                Accessibility
              </a>
              <a href="#" className="text-gray-300 hover:text-primary transition-colors text-sm">
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
