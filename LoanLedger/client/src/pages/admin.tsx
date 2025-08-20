import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { 
  FileText, 
  Users, 
  Calculator, 
  MessageSquare, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  Building,
  GraduationCap,
  Briefcase,
  Mail,
  CreditCard,
  RefreshCw
} from "lucide-react";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import PaymentManagement from "@/components/payment-management";

interface LoanApplication {
  id: number;
  firstName: string;
  lastName: string;
  nrcNumber: string;
  phoneNumber: string;
  address: string;
  customerType: "student" | "working";
  university?: string;
  workplace?: string;
  loanAmount: number;
  loanTerm: string;
  loanPurpose: string;
  collateralType: string;
  collateralDescription: string;
  collateralValue: number;
  status: string;
  createdAt: string;
}

interface ContactMessage {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
}

interface LoanCalculation {
  id: number;
  amount: number;
  termDays: number;
  chargeRate: number;
  totalPayment: number;
  totalCharges: number;
  createdAt: string;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);

  const { data: applications, isLoading: loadingApplications, refetch: refetchApplications, error: applicationsError } = useQuery({
    queryKey: ['/api/loan-applications'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: isAuthenticated,
  });

  const { data: contacts, isLoading: loadingContacts, error: contactsError } = useQuery({
    queryKey: ['/api/contact'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: isAuthenticated,
  });

  const { data: calculations, isLoading: loadingCalculations, error: calculationsError } = useQuery({
    queryKey: ['/api/calculations'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: isAuthenticated,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiRequest("PATCH", `/api/loan-applications/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      setSelectedApplication(null);
      toast({
        title: "Success",
        description: "Application status updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    },
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You need to log in to access the admin dashboard. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Handle unauthorized errors
  useEffect(() => {
    const errors = [applicationsError, contactsError, calculationsError].filter(Boolean);
    if (errors.some(error => isUnauthorizedError(error as Error))) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [applicationsError, contactsError, calculationsError, toast]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render admin content if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // Show loading state for data
  if (loadingApplications || loadingContacts || loadingCalculations) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge className="bg-green-600"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCustomerIcon = (customerType: string) => {
    return customerType === "student" ? 
      <GraduationCap className="h-4 w-4 text-blue-600" /> : 
      <Briefcase className="h-4 w-4 text-green-600" />;
  };

  const formatCurrency = (amount: number) => {
    return `K${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getLoanTermText = (days: string) => {
    const termDays = parseInt(days);
    if (termDays <= 7) return "1 Week (20%)";
    if (termDays <= 14) return "2 Weeks (25%)";
    if (termDays <= 21) return "3 Weeks (30%)";
    return "4 Weeks (35%)";
  };

  // Countdown timer for approved cases
  const CountdownTimer = ({ approvedDate, loanTerm }: { approvedDate: string, loanTerm: string }) => {
    const [timeRemaining, setTimeRemaining] = useState<string>("");

    useEffect(() => {
      const updateCountdown = () => {
        const termDays = parseInt(loanTerm);
        const approvalDate = new Date(approvedDate);
        const dueDate = new Date(approvalDate.getTime() + (termDays * 24 * 60 * 60 * 1000));
        const now = new Date();
        const timeDiff = dueDate.getTime() - now.getTime();

        if (timeDiff <= 0) {
          setTimeRemaining("Overdue");
          return;
        }

        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 0) {
          setTimeRemaining(`${days}d ${hours}h ${minutes}m`);
        } else {
          setTimeRemaining(`${hours}h ${minutes}m`);
        }
      };

      updateCountdown();
      const interval = setInterval(updateCountdown, 60000); // Update every minute

      return () => clearInterval(interval);
    }, [approvedDate, loanTerm]);

    return (
      <div className={`text-sm font-medium ${timeRemaining === "Overdue" ? "text-red-600" : "text-orange-600"}`}>
        {timeRemaining === "Overdue" ? (
          <Badge variant="destructive" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            Overdue
          </Badge>
        ) : (
          <Badge variant="outline" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            {timeRemaining}
          </Badge>
        )}
      </div>
    );
  };

  const applicationsData = applications?.applications || [];
  const contactsData = contacts?.messages || [];
  const calculationsData = calculations?.calculations || [];
  
  // Filter out rejected cases
  const filteredApplicationsData = applicationsData.filter((app: LoanApplication) => app.status !== "rejected");

  // Add helper functions
  const handleRefresh = () => {
    refetchApplications();
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const stats = {
    totalApplications: filteredApplicationsData.length,
    pendingApplications: filteredApplicationsData.filter((app: LoanApplication) => app.status === "submitted").length,
    approvedApplications: filteredApplicationsData.filter((app: LoanApplication) => app.status === "approved").length,
    totalContacts: contactsData.length,
    totalCalculations: calculationsData.length,
    totalLoanValue: filteredApplicationsData.reduce((sum: number, app: LoanApplication) => sum + app.loanAmount, 0)
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">INSTO-LENDO Admin Dashboard</h1>
            <p className="text-gray-600">Manage loan applications and customer inquiries</p>
          </div>
          <div className="flex space-x-4">
            <Button 
              onClick={handleRefresh}
              variant="outline" 
              disabled={loadingApplications || loadingContacts || loadingCalculations}
              className="flex items-center"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${(loadingApplications || loadingContacts || loadingCalculations) ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              onClick={handleLogout}
              variant="destructive"
              className="flex items-center"
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalApplications}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.pendingApplications}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved Loans</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approvedApplications}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Loan Value</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalLoanValue)}</p>
                </div>
                <Building className="h-8 w-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="applications">Loan Applications</TabsTrigger>
            <TabsTrigger value="payments">Payment Management</TabsTrigger>
            <TabsTrigger value="contacts">Contact Messages</TabsTrigger>
            <TabsTrigger value="calculations">Loan Calculations</TabsTrigger>
          </TabsList>

          {/* Loan Applications Tab */}
          <TabsContent value="applications">
            <Card>
              <CardHeader>
                <CardTitle>Loan Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingApplications ? (
                  <p>Loading applications...</p>
                ) : (
                  <div className="space-y-4">
                    {filteredApplicationsData.map((app: LoanApplication) => (
                      <div key={app.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getCustomerIcon(app.customerType)}
                            <h3 className="font-semibold">{app.firstName} {app.lastName}</h3>
                            {getStatusBadge(app.status)}
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedApplication(app)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View Details
                            </Button>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Amount:</span> {formatCurrency(app.loanAmount)}
                          </div>
                          <div>
                            <span className="font-medium">Term:</span> {getLoanTermText(app.loanTerm)}
                          </div>
                          <div>
                            <span className="font-medium">Customer:</span> {app.customerType === "student" ? app.university : app.workplace}
                          </div>
                          <div>
                            <span className="font-medium">Applied:</span> {formatDate(app.createdAt)}
                          </div>
                        </div>
                        
                        {/* Countdown timer for approved cases */}
                        {app.status === "approved" && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-600">Payment Due:</span>
                              <CountdownTimer approvedDate={app.createdAt} loanTerm={app.loanTerm} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Management Tab */}
          <TabsContent value="payments">
            <PaymentManagement />
          </TabsContent>

          {/* Contact Messages Tab */}
          <TabsContent value="contacts">
            <Card>
              <CardHeader>
                <CardTitle>Contact Messages</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingContacts ? (
                  <p>Loading messages...</p>
                ) : (
                  <div className="space-y-4">
                    {contactsData.map((contact: ContactMessage) => (
                      <div key={contact.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{contact.firstName} {contact.lastName}</h3>
                          <span className="text-sm text-gray-500">{formatDate(contact.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Email:</span> {contact.email}
                          {contact.phone && (
                            <span className="ml-4"><span className="font-medium">Phone:</span> {contact.phone}</span>
                          )}
                        </p>
                        <p className="text-gray-700">{contact.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Loan Calculations Tab */}
          <TabsContent value="calculations">
            <Card>
              <CardHeader>
                <CardTitle>Loan Calculations</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingCalculations ? (
                  <p>Loading calculations...</p>
                ) : (
                  <div className="space-y-4">
                    {calculationsData.map((calc: LoanCalculation) => (
                      <div key={calc.id} className="border rounded-lg p-4">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Amount:</span> {formatCurrency(calc.amount)}
                          </div>
                          <div>
                            <span className="font-medium">Term:</span> {calc.termDays} days
                          </div>
                          <div>
                            <span className="font-medium">Rate:</span> {calc.chargeRate}%
                          </div>
                          <div>
                            <span className="font-medium">Total:</span> {formatCurrency(calc.totalPayment)}
                          </div>
                          <div>
                            <span className="font-medium">Date:</span> {formatDate(calc.createdAt)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Application Details Modal */}
        {selectedApplication && (
          <AlertDialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
            <AlertDialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Loan Application Details - {selectedApplication.firstName} {selectedApplication.lastName}
                </AlertDialogTitle>
              </AlertDialogHeader>
              
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="font-semibold mb-3">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="font-medium">Name:</span> {selectedApplication.firstName} {selectedApplication.lastName}</div>
                    <div><span className="font-medium">NRC:</span> {selectedApplication.nrcNumber}</div>
                    <div><span className="font-medium">Phone:</span> {selectedApplication.phoneNumber}</div>
                    <div><span className="font-medium">Customer Type:</span> {selectedApplication.customerType}</div>
                    {selectedApplication.customerType === "student" && (
                      <div><span className="font-medium">University:</span> {selectedApplication.university}</div>
                    )}
                    {selectedApplication.customerType === "working" && (
                      <div><span className="font-medium">Workplace:</span> {selectedApplication.workplace}</div>
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="font-medium">Address:</span> {selectedApplication.address}
                  </div>
                </div>

                {/* Loan Details */}
                <div>
                  <h3 className="font-semibold mb-3">Loan Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="font-medium">Amount:</span> {formatCurrency(selectedApplication.loanAmount)}</div>
                    <div><span className="font-medium">Term:</span> {getLoanTermText(selectedApplication.loanTerm)}</div>
                  </div>
                  <div className="mt-2">
                    <span className="font-medium">Purpose:</span> {selectedApplication.loanPurpose}
                  </div>
                </div>

                {/* Collateral Information */}
                <div>
                  <h3 className="font-semibold mb-3">Collateral Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="font-medium">Type:</span> {selectedApplication.collateralType}</div>
                    <div><span className="font-medium">Value:</span> {formatCurrency(selectedApplication.collateralValue)}</div>
                  </div>
                  <div className="mt-2">
                    <span className="font-medium">Description:</span> {selectedApplication.collateralDescription}
                  </div>
                </div>

                {/* Documents Status */}
                <div>
                  <h3 className="font-semibold mb-3">Documents Submitted</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                      {selectedApplication.hasNrcPhotos ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <span>NRC Photos</span>
                    </div>
                    <div className="flex items-center">
                      {selectedApplication.hasPassport ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <span>Passport Document</span>
                    </div>
                    <div className="flex items-center">
                      {selectedApplication.hasPassportPhoto ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <span>Passport Photo</span>
                    </div>
                    <div className="flex items-center">
                      {selectedApplication.hasProofOfOwnership ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <span>Collateral Proof</span>
                    </div>
                    {selectedApplication.customerType === "working" && (
                      <div className="flex items-center">
                        {selectedApplication.hasEmploymentProof ? (
                          <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600 mr-2" />
                        )}
                        <span>Employment Proof</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Mail className="h-4 w-4 text-green-600" />
                      <p className="font-medium text-sm text-green-800">Document Collection Process</p>
                    </div>
                    <p className="text-sm text-green-800 mb-2">
                      Customer documents are collected via email at: <strong>bonginkositshuma2022@gmail.com</strong>
                    </p>
                    <p className="text-sm text-green-700">
                      Check your email for documents from: <strong>{selectedApplication.firstName} {selectedApplication.lastName}</strong>
                      <br />
                      Subject should include: "Application Documents - {selectedApplication.firstName} {selectedApplication.lastName}"
                    </p>
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <h3 className="font-semibold mb-3">Update Status</h3>
                  <div className="flex items-center space-x-4">
                    <Select 
                      value={selectedApplication.status} 
                      onValueChange={(status) => {
                        updateStatusMutation.mutate({ id: selectedApplication.id, status });
                        setSelectedApplication({...selectedApplication, status});
                      }}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="submitted">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                      </SelectContent>
                    </Select>
                    {getStatusBadge(selectedApplication.status)}
                  </div>
                </div>
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel>Close</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}