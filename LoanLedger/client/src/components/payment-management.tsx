import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  CreditCard,
  Eye,
  Plus,
  History,
  Bell,
  MessageSquare,
  Phone,
  Mail
} from "lucide-react";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PaymentSchedule {
  id: number;
  loanApplicationId: number;
  principalAmount: number;
  chargeAmount: number;
  totalAmount: number;
  dueDate: string;
  status: string;
  paidAmount: number;
  paidDate?: string;
  remindersSent: number;
  lastReminderDate?: string;
  createdAt: string;
}

interface PaymentTransaction {
  id: number;
  scheduleId: number;
  amount: number;
  paymentMethod: string;
  reference?: string;
  receivedBy: string;
  notes?: string;
  createdAt: string;
}

interface LoanApplication {
  id: number;
  firstName: string;
  lastName: string;
  loanAmount: number;
  loanTerm: string;
  status: string;
  phoneNumber: string;
}

export default function PaymentManagement() {
  const [selectedSchedule, setSelectedSchedule] = useState<PaymentSchedule | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  // Fetch all loan applications
  const { data: applicationsData } = useQuery({
    queryKey: ["/api/loan-applications"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch overdue payments
  const { data: overdueData } = useQuery({
    queryKey: ["/api/overdue-payments"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch all payment transactions
  const { data: transactionsData } = useQuery({
    queryKey: ["/api/payment-transactions"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const approvedLoans = applicationsData?.applications?.filter((app: LoanApplication) => app.status === "approved") || [];
  const overduePayments = overdueData?.overduePayments || [];
  const transactions = transactionsData?.transactions || [];

  // Create payment schedule mutation
  const createScheduleMutation = useMutation({
    mutationFn: async (loanId: number) => {
      const response = await apiRequest("POST", `/api/create-payment-schedule/${loanId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment-schedules"] });
      toast({
        title: "Success",
        description: "Payment schedule created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create payment schedule",
        variant: "destructive",
      });
    },
  });

  // Record payment mutation
  const recordPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/payment-transactions", data);
      return response.json();
    },
    onSuccess: async () => {
      // Update payment schedule status
      if (selectedSchedule) {
        const amount = parseInt(paymentAmount);
        const newPaidAmount = selectedSchedule.paidAmount + amount;
        const newStatus = newPaidAmount >= selectedSchedule.totalAmount ? "paid" : "partial";
        
        await apiRequest("PATCH", `/api/payment-schedules/${selectedSchedule.id}`, {
          status: newStatus,
          paidAmount: newPaidAmount,
          paidDate: newStatus === "paid" ? new Date().toISOString() : undefined
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/payment-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/overdue-payments"] });
      
      setPaymentDialogOpen(false);
      resetPaymentForm();
      toast({
        title: "Success",
        description: "Payment recorded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record payment",
        variant: "destructive",
      });
    },
  });

  const resetPaymentForm = () => {
    setPaymentAmount("");
    setPaymentMethod("");
    setPaymentReference("");
    setReceivedBy("");
    setNotes("");
    setSelectedSchedule(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZM', {
      style: 'currency',
      currency: 'ZMW',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case "partial":
        return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>;
      case "overdue":
        return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Pending</Badge>;
    }
  };

  const handleRecordPayment = () => {
    if (!selectedSchedule || !paymentAmount || !paymentMethod || !receivedBy) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const transactionData = {
      scheduleId: selectedSchedule.id,
      amount: parseInt(paymentAmount),
      paymentMethod,
      reference: paymentReference || null,
      receivedBy,
      notes: notes || null,
    };

    recordPaymentMutation.mutate(transactionData);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedLoans.length}</div>
            <p className="text-xs text-muted-foreground">
              Loans with payment schedules
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overduePayments.length}</div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(transactions.reduce((sum: number, t: PaymentTransaction) => sum + t.amount, 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              All time collections
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="schedules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedules">Payment Schedules</TabsTrigger>
          <TabsTrigger value="overdue">Overdue Payments</TabsTrigger>
          <TabsTrigger value="reminders">Smart Reminders</TabsTrigger>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
        </TabsList>

        <TabsContent value="schedules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Loans - Create Payment Schedules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {approvedLoans.map((loan: LoanApplication) => (
                  <div key={loan.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{loan.firstName} {loan.lastName}</p>
                      <p className="text-sm text-gray-600">
                        {formatCurrency(loan.loanAmount)} • {loan.loanTerm} days • {loan.phoneNumber}
                      </p>
                    </div>
                    <Button
                      onClick={() => createScheduleMutation.mutate(loan.id)}
                      disabled={createScheduleMutation.isPending}
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Schedule
                    </Button>
                  </div>
                ))}
                {approvedLoans.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No approved loans found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overdue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                Overdue Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {overduePayments.map((schedule: PaymentSchedule) => (
                  <div key={schedule.id} className="p-4 border border-red-200 rounded-lg bg-red-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-red-900">
                          Loan #{schedule.loanApplicationId}
                        </p>
                        <p className="text-sm text-red-700">
                          Due: {formatDate(schedule.dueDate)} • Amount: {formatCurrency(schedule.totalAmount)}
                        </p>
                        <p className="text-xs text-red-600">
                          Paid: {formatCurrency(schedule.paidAmount)} / {formatCurrency(schedule.totalAmount)}
                        </p>
                      </div>
                      <div className="space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedSchedule(schedule);
                            setPaymentDialogOpen(true);
                          }}
                        >
                          Record Payment
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {overduePayments.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No overdue payments</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 text-blue-500 mr-2" />
                Smart Payment Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Real-time Alert Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {overduePayments.length > 0 && (
                    <div className="border-red-200 bg-red-50 border rounded-lg p-4">
                      <div className="flex items-center">
                        <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                        <div className="text-red-800">
                          <strong>{overduePayments.length} overdue payments</strong> require immediate attention
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="border-blue-200 bg-blue-50 border rounded-lg p-4">
                    <div className="flex items-center">
                      <Bell className="h-4 w-4 text-blue-600 mr-2" />
                      <div className="text-blue-800">
                        <strong>Auto-refresh:</strong> This dashboard updates every 30 seconds to show new overdue payments
                      </div>
                    </div>
                  </div>
                </div>

                {/* Automated Reminder System */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-3 flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    How the System Reminds You
                  </h4>
                  <div className="space-y-3 text-sm text-green-800">
                    <div className="flex items-start">
                      <span className="font-medium mr-2">1.</span>
                      <div>
                        <strong>Dashboard Alerts:</strong> Red notifications appear in this admin panel when payments become overdue
                      </div>
                    </div>
                    <div className="flex items-start">
                      <span className="font-medium mr-2">2.</span>
                      <div>
                        <strong>Auto-refresh:</strong> Payment status updates automatically every 30 seconds
                      </div>
                    </div>
                    <div className="flex items-start">
                      <span className="font-medium mr-2">3.</span>
                      <div>
                        <strong>Overdue Counter:</strong> The "Overdue Payments" tab shows the exact number of late payments
                      </div>
                    </div>
                    <div className="flex items-start">
                      <span className="font-medium mr-2">4.</span>
                      <div>
                        <strong>Urgency Levels:</strong> Critical (7+ days), Urgent (3+ days), Overdue (1+ days)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Reminder Actions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-3 flex items-center">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Customer Reminder Options
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="bg-white p-3 rounded border">
                      <div className="flex items-center mb-2">
                        <MessageSquare className="h-4 w-4 text-blue-600 mr-2" />
                        <strong>SMS Reminders</strong>
                      </div>
                      <p className="text-gray-600">Send instant text messages to customers about overdue payments</p>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="flex items-center mb-2">
                        <Phone className="h-4 w-4 text-green-600 mr-2" />
                        <strong>Phone Calls</strong>
                      </div>
                      <p className="text-gray-600">Generate call lists for personal follow-up with customers</p>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="flex items-center mb-2">
                        <Mail className="h-4 w-4 text-purple-600 mr-2" />
                        <strong>Email Notices</strong>
                      </div>
                      <p className="text-gray-600">Send formal payment notices via email</p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions for Overdue Payments */}
                {overduePayments.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-medium text-red-900 mb-3 flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2" />
                      Immediate Actions Required
                    </h4>
                    <div className="space-y-3">
                      {overduePayments.slice(0, 3).map((payment: any) => (
                        <div key={payment.id} className="flex items-center justify-between bg-white p-3 rounded border border-red-300">
                          <div>
                            <p className="font-medium text-red-900">
                              {payment.firstName} {payment.lastName}
                            </p>
                            <p className="text-sm text-red-700">
                              {formatCurrency(payment.totalAmount - (payment.paidAmount || 0))} overdue • {payment.phoneNumber}
                            </p>
                          </div>
                          <div className="space-x-2">
                            <Button size="sm" variant="outline">
                              <Phone className="h-4 w-4 mr-1" />
                              Call
                            </Button>
                            <Button size="sm">
                              <MessageSquare className="h-4 w-4 mr-1" />
                              SMS
                            </Button>
                          </div>
                        </div>
                      ))}
                      {overduePayments.length > 3 && (
                        <p className="text-sm text-red-600 text-center">
                          +{overduePayments.length - 3} more overdue payments in the "Overdue Payments" tab
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {overduePayments.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
                    <h3 className="text-lg font-medium text-green-900 mb-2">All Payments Up to Date!</h3>
                    <p className="text-green-700">No overdue payments requiring attention at this time.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <History className="h-5 w-5 mr-2" />
                Payment Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.map((transaction: PaymentTransaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{formatCurrency(transaction.amount)}</p>
                      <p className="text-sm text-gray-600">
                        {transaction.paymentMethod} • {formatDate(transaction.createdAt)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Received by: {transaction.receivedBy}
                        {transaction.reference && ` • Ref: ${transaction.reference}`}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No transactions recorded</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Recording Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              {selectedSchedule && (
                <>
                  Payment for Loan #{selectedSchedule.loanApplicationId} • 
                  Outstanding: {formatCurrency(selectedSchedule.totalAmount - selectedSchedule.paidAmount)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">
                Amount *
              </Label>
              <Input
                id="amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="col-span-3"
                placeholder="Enter payment amount"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="method" className="text-right">
                Method *
              </Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reference" className="text-right">
                Reference
              </Label>
              <Input
                id="reference"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                className="col-span-3"
                placeholder="Transaction reference (optional)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="receivedBy" className="text-right">
                Received By *
              </Label>
              <Input
                id="receivedBy"
                value={receivedBy}
                onChange={(e) => setReceivedBy(e.target.value)}
                className="col-span-3"
                placeholder="Staff member name"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notes" className="text-right">
                Notes
              </Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="col-span-3"
                placeholder="Additional notes (optional)"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleRecordPayment}
              disabled={recordPaymentMutation.isPending}
            >
              {recordPaymentMutation.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}