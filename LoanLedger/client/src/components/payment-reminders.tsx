import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bell, 
  MessageSquare, 
  Phone, 
  Mail, 
  AlertTriangle, 
  Calendar,
  Send,
  Clock,
  CheckCircle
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
  remindersSent: number;
  lastReminderDate?: string;
}

interface LoanWithSchedule extends PaymentSchedule {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
  loanAmount: number;
  loanTerm: string;
}

export default function PaymentReminders() {
  const [selectedReminders, setSelectedReminders] = useState<number[]>([]);
  const { toast } = useToast();

  // Fetch overdue payments
  const { data: overdueData } = useQuery({
    queryKey: ["/api/overdue-payments"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch upcoming payments (due in next 3 days)
  const { data: upcomingData } = useQuery({
    queryKey: ["/api/upcoming-payments"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 30000,
  });

  const overduePayments = overdueData?.overduePayments || [];
  const upcomingPayments = upcomingData?.upcomingPayments || [];

  // Send reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async (data: { scheduleIds: number[], method: string }) => {
      const response = await apiRequest("POST", "/api/send-reminders", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/overdue-payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/upcoming-payments"] });
      setSelectedReminders([]);
      toast({
        title: "Success",
        description: "Reminders sent successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to send reminders",
        variant: "destructive",
      });
    },
  });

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

  const getDaysOverdue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleSelectReminder = (scheduleId: number) => {
    setSelectedReminders(prev => 
      prev.includes(scheduleId) 
        ? prev.filter(id => id !== scheduleId)
        : [...prev, scheduleId]
    );
  };

  const handleSendReminders = (method: string) => {
    if (selectedReminders.length === 0) {
      toast({
        title: "Error",
        description: "Please select payments to send reminders for",
        variant: "destructive",
      });
      return;
    }

    sendReminderMutation.mutate({
      scheduleIds: selectedReminders,
      method
    });
  };

  const getUrgencyBadge = (daysOverdue: number) => {
    if (daysOverdue >= 7) {
      return <Badge className="bg-red-600 text-white">Critical</Badge>;
    } else if (daysOverdue >= 3) {
      return <Badge className="bg-orange-500 text-white">Urgent</Badge>;
    } else {
      return <Badge className="bg-yellow-500 text-white">Overdue</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {overduePayments.length > 0 && (
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>{overduePayments.length} overdue payments</strong> require immediate attention
            </AlertDescription>
          </Alert>
        )}
        
        {upcomingPayments.length > 0 && (
          <Alert className="border-yellow-200 bg-yellow-50">
            <Clock className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <strong>{upcomingPayments.length} payments</strong> due in the next 3 days
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Tabs defaultValue="overdue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overdue">
            Overdue Payments ({overduePayments.length})
          </TabsTrigger>
          <TabsTrigger value="upcoming">
            Upcoming Payments ({upcomingPayments.length})
          </TabsTrigger>
          <TabsTrigger value="automated">
            Automated Reminders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overdue" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                  Overdue Payments
                </CardTitle>
                <div className="space-x-2">
                  <Button
                    onClick={() => handleSendReminders('sms')}
                    disabled={selectedReminders.length === 0 || sendReminderMutation.isPending}
                    size="sm"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send SMS
                  </Button>
                  <Button
                    onClick={() => handleSendReminders('call')}
                    disabled={selectedReminders.length === 0 || sendReminderMutation.isPending}
                    size="sm"
                    variant="outline"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Schedule Calls
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {overduePayments.map((payment: LoanWithSchedule) => {
                  const daysOverdue = getDaysOverdue(payment.dueDate);
                  const isSelected = selectedReminders.includes(payment.id);
                  
                  return (
                    <div
                      key={payment.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => handleSelectReminder(payment.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium">{payment.firstName} {payment.lastName}</h3>
                            {getUrgencyBadge(daysOverdue)}
                            <span className="text-sm text-gray-500">
                              {daysOverdue} day{daysOverdue !== 1 ? 's' : ''} overdue
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>Amount Due: {formatCurrency(payment.totalAmount - payment.paidAmount)}</div>
                            <div>Due Date: {formatDate(payment.dueDate)}</div>
                            <div>Phone: {payment.phoneNumber}</div>
                            <div>Reminders Sent: {payment.remindersSent}</div>
                          </div>
                          {payment.lastReminderDate && (
                            <div className="text-xs text-gray-500 mt-1">
                              Last reminder: {formatDate(payment.lastReminderDate)}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectReminder(payment.id)}
                            className="w-4 h-4"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
                {overduePayments.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                    <p>No overdue payments! All loans are up to date.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 text-blue-500 mr-2" />
                Upcoming Payments (Next 3 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingPayments.map((payment: LoanWithSchedule) => {
                  const daysUntilDue = getDaysUntilDue(payment.dueDate);
                  
                  return (
                    <div key={payment.id} className="p-4 border border-blue-200 rounded-lg bg-blue-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium">{payment.firstName} {payment.lastName}</h3>
                            <Badge className="bg-blue-100 text-blue-800">
                              Due in {daysUntilDue} day{daysUntilDue !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>Amount Due: {formatCurrency(payment.totalAmount)}</div>
                            <div>Due Date: {formatDate(payment.dueDate)}</div>
                            <div>Phone: {payment.phoneNumber}</div>
                            <div>Status: {payment.status}</div>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleSendReminders('sms')}
                          size="sm"
                          variant="outline"
                        >
                          <Bell className="h-4 w-4 mr-2" />
                          Send Reminder
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {upcomingPayments.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p>No payments due in the next 3 days.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automated" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 text-green-500 mr-2" />
                Automated Reminder Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <Alert className="border-green-200 bg-green-50">
                  <Bell className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Automatic SMS Reminders:</strong> The system will automatically send SMS reminders to customers:
                    <ul className="mt-2 ml-4 space-y-1">
                      <li>• 2 days before payment due date</li>
                      <li>• On payment due date</li>
                      <li>• 1 day after payment is overdue</li>
                      <li>• 3 days after payment is overdue</li>
                      <li>• 7 days after payment is overdue</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Manual Reminder Options</h4>
                  <div className="space-y-2 text-sm text-blue-800">
                    <div className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      <span><strong>SMS Reminders:</strong> Send instant text messages to customers</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      <span><strong>Phone Call Schedule:</strong> Create a call list for personal follow-up</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      <span><strong>Email Notices:</strong> Send formal payment notices via email</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">Dashboard Notifications</h4>
                  <p className="text-sm text-yellow-800">
                    The admin dashboard will show real-time alerts for overdue payments and upcoming due dates. 
                    Check the Payment Management tab regularly for the latest status updates.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}