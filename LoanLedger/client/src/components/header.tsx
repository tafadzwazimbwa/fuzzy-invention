import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Phone } from "lucide-react";
import Logo from "@/components/logo";

const navigation = [
  { name: "Services", href: "#services" },
  { name: "Calculator", href: "#calculator" },
  { name: "Apply Now", href: "#apply" },
  { name: "Auctions", href: "/auction" },
  { name: "About", href: "#about" },
  { name: "Contact", href: "#contact" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const scrollToSection = (href: string) => {
    if (href.startsWith('/')) {
      // For URL paths, navigate directly
      window.location.href = href;
    } else {
      // For anchor links, scroll to section
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
    setIsOpen(false);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Logo />
          
          <nav className="hidden md:flex space-x-8">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => scrollToSection(item.href)}
                className="text-slate-600 hover:text-primary transition-colors duration-200"
              >
                {item.name}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <span className="hidden lg:flex items-center text-sm text-slate-600">
              <Phone className="text-primary mr-1 h-4 w-4" />
              +260 96 508 5544
            </span>
            <a 
              href="/admin"
              className="hidden md:block text-sm text-slate-500 hover:text-primary transition-colors"
            >
              Admin
            </a>
            <Button 
              onClick={() => scrollToSection("#apply")}
              className="bg-primary hover:bg-green-700 text-white"
            >
              Get Started
            </Button>
          </div>

          {/* Mobile menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex flex-col space-y-4 mt-8">
                {navigation.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => scrollToSection(item.href)}
                    className="text-left text-slate-600 hover:text-primary transition-colors duration-200"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
