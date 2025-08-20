import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface CalculationResult {
  monthlyPayment: number;
  totalAmount: number;
  totalInterest: number;
}

export default function CalculatorSection() {
  const [amount, setAmount] = useState("5000");
  const [term, setTerm] = useState("7");
  const [result, setResult] = useState<CalculationResult | null>(null);

  const calculateMutation = useMutation({
    mutationFn: async (data: { amount: number; termDays: number }) => {
      const response = await apiRequest("POST", "/api/calculate-loan", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setResult(data.calculation);
      }
    },
  });

  const calculateLocal = (principal: number, termDays: number): CalculationResult => {
    // INSTO-LENDO collateral loan charges
    let chargeRate: number;
    
    if (termDays <= 7) {
      chargeRate = 0.20; // 1 week = 20%
    } else if (termDays <= 14) {
      chargeRate = 0.25; // 2 weeks = 25%
    } else if (termDays <= 21) {
      chargeRate = 0.30; // 3 weeks = 30%
    } else if (termDays <= 28) {
      chargeRate = 0.35; // 4 weeks = 35%
    } else {
      chargeRate = 0.35; // Maximum 4 weeks
    }
    
    const charges = principal * chargeRate;
    const totalAmount = principal + charges;
    
    return {
      monthlyPayment: totalAmount, // Single payment at end
      totalAmount,
      totalInterest: charges
    };
  };

  const handleCalculate = () => {
    const loanAmount = parseFloat(amount);
    const termDays = parseInt(term);

    if (loanAmount > 0 && termDays > 0) {
      const localResult = calculateLocal(loanAmount, termDays);
      setResult(localResult);
      
      calculateMutation.mutate({
        amount: loanAmount,
        termDays
      });
    }
  };

  return (
    <section id="calculator" className="bg-slate-50 py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            Loan Payment Calculator
          </h2>
          <p className="text-xl text-slate-600">
            Get an instant estimate of your monthly payments and total loan cost.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Calculator Form */}
              <div>
                <CardTitle className="text-xl font-semibold text-slate-800 mb-6">
                  Loan Details
                </CardTitle>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="amount" className="text-sm font-medium text-slate-700">
                      Loan Amount (Kwacha)
                    </Label>
                    <div className="relative mt-2">
                      <span className="absolute left-3 top-3 text-slate-500">K</span>
                      <Input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="10000"
                        className="pl-8"
                      />
                    </div>
                  </div>



                  <div>
                    <Label htmlFor="term" className="text-sm font-medium text-slate-700">
                      Loan Term
                    </Label>
                    <Select value={term} onValueChange={setTerm}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select loan term" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">1 Week (20% charge)</SelectItem>
                        <SelectItem value="14">2 Weeks (25% charge)</SelectItem>
                        <SelectItem value="21">3 Weeks (30% charge)</SelectItem>
                        <SelectItem value="28">4 Weeks (35% charge)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    onClick={handleCalculate}
                    disabled={calculateMutation.isPending}
                    className="w-full bg-primary hover:bg-blue-700 text-white"
                  >
                    {calculateMutation.isPending ? "Calculating..." : "Calculate Payment"}
                  </Button>
                </div>
              </div>

              {/* Results */}
              <div>
                <CardTitle className="text-xl font-semibold text-slate-800 mb-6">
                  Payment Breakdown
                </CardTitle>
                
                <div className="space-y-4">
                  <div className="bg-slate-50 rounded-lg p-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">
                        K{result ? Math.round(result.totalAmount).toLocaleString() : "0"}
                      </div>
                      <div className="text-slate-600">Total Repayment</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-xl font-semibold text-slate-800 mb-1">
                        K{result ? Math.round(parseFloat(amount)).toLocaleString() : "0"}
                      </div>
                      <div className="text-sm text-slate-600">Loan Amount</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-xl font-semibold text-slate-800 mb-1">
                        K{result ? Math.round(result.totalInterest).toLocaleString() : "0"}
                      </div>
                      <div className="text-sm text-slate-600">Total Charges</div>
                    </div>
                  </div>

                  <Alert className="bg-blue-50 border-blue-200">
                    <Info className="h-4 w-4 text-primary" />
                    <AlertDescription className="text-blue-800">
                      <p className="font-medium mb-1">Ready to apply?</p>
                      <p className="text-sm">This calculation is an estimate. Actual rates and terms may vary based on creditworthiness and other factors.</p>
                    </AlertDescription>
                  </Alert>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
