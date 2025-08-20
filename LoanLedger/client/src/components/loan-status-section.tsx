import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Check, Search, FileSignature, DollarSign, Clock, Mail, Phone } from "lucide-react";

export default function LoanStatusSection() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            Track Your Application
          </h2>
          <p className="text-xl text-slate-600">
            Stay updated on your loan application status with our real-time dashboard.
          </p>
        </div>

        {/* Demo Status Display */}
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-semibold text-slate-800">
                  Application #CB-2024-0156
                </CardTitle>
                <p className="text-slate-600">Submitted on March 15, 2024</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-secondary">Under Review</div>
                <div className="text-sm text-slate-600">Expected decision: March 17, 2024</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700">Application Progress</span>
                <span className="text-sm text-slate-600">60% Complete</span>
              </div>
              <Progress value={60} className="h-2" />
            </div>

            {/* Status Steps */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-secondary text-white rounded-full flex items-center justify-center mx-auto mb-2">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-slate-800 mb-1">Submitted</h4>
                <p className="text-xs text-slate-600">March 15, 2024</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-secondary text-white rounded-full flex items-center justify-center mx-auto mb-2">
                  <Search className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-slate-800 mb-1">Under Review</h4>
                <p className="text-xs text-slate-600">In progress</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <FileSignature className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-gray-500 mb-1">Documentation</h4>
                <p className="text-xs text-gray-400">Pending</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <DollarSign className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-gray-500 mb-1">Funding</h4>
                <p className="text-xs text-gray-400">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Application Details */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-slate-800">
              Application Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-medium text-slate-800 mb-4">Loan Information</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Loan Amount:</span>
                    <span className="font-medium">K15,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Loan Type:</span>
                    <span className="font-medium">Student Emergency</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Term:</span>
                    <span className="font-medium">12 months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Estimated Rate:</span>
                    <span className="font-medium">8.5% APR</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-slate-800 mb-4">Next Steps</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start">
                    <Clock className="text-primary mt-1 mr-2 h-4 w-4" />
                    <span>Your application is currently under review by our underwriting team.</span>
                  </div>
                  <div className="flex items-start">
                    <Mail className="text-primary mt-1 mr-2 h-4 w-4" />
                    <span>You'll receive an email update within 24 hours with next steps.</span>
                  </div>
                  <div className="flex items-start">
                    <Phone className="text-primary mt-1 mr-2 h-4 w-4" />
                    <span>Questions? Call your loan specialist at (555) 123-LOAN</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
