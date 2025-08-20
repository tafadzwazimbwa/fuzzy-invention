import { DollarSign } from "lucide-react";

export default function Logo({ className = "" }: { className?: string }) {
  const isLight = className.includes("text-white");
  
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="relative">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
          <DollarSign className="text-white h-6 w-6" />
        </div>
        {/* Motion lines */}
        <div className="absolute -right-1 top-2 flex flex-col space-y-0.5">
          <div className={`w-3 h-0.5 rounded ${isLight ? 'bg-white' : 'bg-primary'}`}></div>
          <div className={`w-2 h-0.5 rounded ${isLight ? 'bg-white' : 'bg-primary'}`}></div>
          <div className={`w-3 h-0.5 rounded ${isLight ? 'bg-white' : 'bg-primary'}`}></div>
        </div>
      </div>
      <div className="flex flex-col">
        <span className={`text-xl font-bold ${isLight ? 'text-white' : 'text-slate-800'}`}>Insto-lendo</span>
        <span className={`text-xs font-medium ${isLight ? 'text-green-300' : 'text-primary'}`}>Microfinance Solutions</span>
      </div>
    </div>
  );
}