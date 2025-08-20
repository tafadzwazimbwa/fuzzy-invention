import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  loanType: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactSection() {
  const { toast } = useToast();
  
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      loanType: "",
      message: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const response = await apiRequest("POST", "/api/contact", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Message Sent!",
          description: "Thank you for your message. We will get back to you within 24 hours.",
        });
        form.reset();
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    submitMutation.mutate(data);
  };

  return (
    <section id="contact" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-slate-600">
            Contact our loan specialists today for personalized assistance with your financing needs.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1">
            <Card className="bg-primary text-white h-full">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold text-white">
                  Get in Touch
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start">
                  <Phone className="text-yellow-300 text-xl mt-1 mr-4 h-6 w-6" />
                  <div>
                    <h4 className="font-medium mb-1">Phone</h4>
                    <p className="text-blue-100">+260 77 204 1284</p>
                    <p className="text-blue-100 text-sm">Mon-Fri: 8AM-6PM</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <Mail className="text-yellow-300 text-xl mt-1 mr-4 h-6 w-6" />
                  <div>
                    <h4 className="font-medium mb-1">Email</h4>
                    <p className="text-blue-100">bonginkositshuma2002@gmail.com</p>
                    <p className="text-blue-100 text-sm">Response within 4 hours</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <MapPin className="text-yellow-300 text-xl mt-1 mr-4 h-6 w-6" />
                  <div>
                    <h4 className="font-medium mb-1">Location</h4>
                    <p className="text-blue-100">
                      Bonginkosi Andile Tshuma<br />
                      Microfinance Solutions<br />
                      Zambia
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <Clock className="text-yellow-300 text-xl mt-1 mr-4 h-6 w-6" />
                  <div>
                    <h4 className="font-medium mb-1">Business Hours</h4>
                    <p className="text-blue-100 text-sm">
                      Monday - Friday: 8:00 AM - 6:00 PM EST<br />
                      Saturday: Closed<br />
                      Sunday: 9:00 AM - 2:00 PM EST
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold text-slate-800">
                  Send us a Message
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        {...form.register("firstName")}
                        className="mt-2"
                      />
                      {form.formState.errors.firstName && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.firstName.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        {...form.register("lastName")}
                        className="mt-2"
                      />
                      {form.formState.errors.lastName && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        {...form.register("email")}
                        className="mt-2"
                      />
                      {form.formState.errors.email && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        {...form.register("phone")}
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="loanType">Loan Type of Interest</Label>
                    <Select onValueChange={(value) => form.setValue("loanType", value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select loan type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student-loans">Student Loans</SelectItem>
                        <SelectItem value="working-class">Working Class Loans</SelectItem>
                        <SelectItem value="gadget-trade">Gadgets Trade-in</SelectItem>
                        <SelectItem value="layby-plans">Gadgets Lay-by Plans</SelectItem>
                        <SelectItem value="emergency">Emergency Loans</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      {...form.register("message")}
                      rows={4}
                      className="mt-2"
                      placeholder="Tell us about your financing needs..."
                    />
                    {form.formState.errors.message && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.message.message}</p>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    disabled={submitMutation.isPending}
                    className="w-full bg-primary hover:bg-blue-700 text-white py-4"
                  >
                    <Send className="mr-2 h-4 w-4" />
                    {submitMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
