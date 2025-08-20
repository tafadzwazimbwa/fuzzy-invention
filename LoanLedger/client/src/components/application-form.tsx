import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Shield, FileText, Camera, Upload, Mail, CheckCircle, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const applicationSchema = z.object({
  // Personal Information
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  nrcNumber: z.string().min(1, "NRC number is required"),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  address: z.string().min(1, "Address is required"),
  
  // Customer Type
  customerType: z.enum(["student", "working"], {
    required_error: "Please select if you are a student or working professional"
  }),
  university: z.string().optional(),
  workplace: z.string().optional(),
  
  // Loan Details
  loanAmount: z.coerce.number().min(500, "Minimum loan amount is K500"),
  loanTerm: z.string().min(1, "Loan term is required"),
  loanPurpose: z.string().min(1, "Loan purpose is required"),
  
  // Collateral Information
  collateralType: z.string().min(1, "Collateral type is required"),
  collateralDescription: z.string().min(1, "Collateral description is required"),
  collateralValue: z.coerce.number().min(1, "Collateral value is required"),
  
  termsAccepted: z.boolean().refine((val) => val === true, "You must accept the terms"),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

export default function ApplicationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File[]}>({});
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const { toast } = useToast();
  
  const form = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      nrcNumber: "",
      phoneNumber: "",
      address: "",
      customerType: undefined,
      university: "",
      workplace: "",
      loanAmount: 0,
      loanTerm: "7",
      loanPurpose: "",
      collateralType: "",
      collateralDescription: "",
      collateralValue: 0,
      termsAccepted: false,
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ApplicationFormData) => {
      console.log("Submitting data to API:", data);
      const response = await apiRequest("POST", "/api/loan-applications", data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Submission successful:", data);
      if (data.success) {
        // Store application ID for file uploads
        setApplicationId(data.application.id);
        
        // Invalidate and refetch loan applications to update admin dashboard
        queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
        
        setIsSubmitted(true);
        toast({
          title: "Application Submitted Successfully!",
          description: `Application ID: ${data.application.id}. We will review your application and contact you within 24 hours.`,
        });
        
        // Reset form after showing success animation
        setTimeout(() => {
          form.reset();
          setCurrentStep(1);
          setIsSubmitted(false);
        }, 5000);
      } else {
        toast({
          title: "Submission Failed",
          description: data.error || "Unknown error occurred",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error("Submission error:", error);
      toast({
        title: "Error",
        description: `Failed to submit application: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (fileType: string, files: FileList) => {
    if (!applicationId) return;

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append(fileType, files[i]);
    }

    try {
      const response = await fetch(`/api/loan-applications/${applicationId}/files`, {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const result = await response.json();
        setUploadedFiles(prev => ({
          ...prev,
          [fileType]: [...(prev[fileType] || []), ...Array.from(files)]
        }));
        
        toast({
          title: "Files Uploaded",
          description: `${files.length} file(s) uploaded successfully`,
        });
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload files. Please try again.",
        variant: "destructive"
      });
    }
  };

  const onSubmit = (data: ApplicationFormData) => {
    console.log("Form submission started with data:", data);
    
    // Simple validation for required fields
    if (!data.firstName || !data.lastName || !data.nrcNumber || !data.phoneNumber || !data.address) {
      toast({
        title: "Missing Information",
        description: "Please fill in all personal information fields.",
        variant: "destructive",
      });
      return;
    }
    
    const loanAmount = Number(data.loanAmount);
    if (!loanAmount || loanAmount < 500) {
      toast({
        title: "Invalid Loan Amount",
        description: "Minimum loan amount is K500.",
        variant: "destructive",
      });
      return;
    }
    
    if (!data.termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions.",
        variant: "destructive",
      });
      return;
    }
    
    // Convert string values to numbers before submission
    const submissionData = {
      ...data,
      loanAmount: Number(data.loanAmount),
      collateralValue: Number(data.collateralValue)
    };
    
    console.log("Validation passed, submitting with converted data:", submissionData);
    submitMutation.mutate(submissionData);
  };

  const validateStep = (step: number): boolean => {
    const values = form.getValues();
    
    switch (step) {
      case 1:
        // Personal Information validation
        const step1Fields = ['firstName', 'lastName', 'nrcNumber', 'phoneNumber', 'address', 'customerType'];
        const step1Valid = step1Fields.every(field => {
          const value = values[field as keyof typeof values];
          return value && String(value).trim() !== '';
        });
        
        // Additional validation for customer type specific fields
        if (values.customerType === 'student' && !values.university?.trim()) {
          toast({
            title: "Incomplete Information",
            description: "Please enter your university name.",
            variant: "destructive",
          });
          return false;
        }
        
        if (values.customerType === 'working' && !values.workplace?.trim()) {
          toast({
            title: "Incomplete Information", 
            description: "Please enter your workplace.",
            variant: "destructive",
          });
          return false;
        }
        
        if (!step1Valid) {
          toast({
            title: "Incomplete Information",
            description: "Please fill in all required personal information fields.",
            variant: "destructive",
          });
        }
        return step1Valid;
        
      case 2:
        // Loan Details validation
        const step2Valid = values.loanAmount >= 500 && 
                          !!values.loanTerm && 
                          !!(values.loanPurpose?.trim());
        
        if (!step2Valid) {
          toast({
            title: "Incomplete Loan Details",
            description: "Please complete all loan information. Minimum amount is K500.",
            variant: "destructive",
          });
        }
        return step2Valid;
        
      case 3:
        // Skip document validation since we'll handle uploads after submission
        return true;
        
      case 4:
        // Collateral validation (final step)
        const step4Valid = !!(values.collateralType?.trim()) && 
                          !!(values.collateralDescription?.trim()) && 
                          values.collateralValue > 0 && 
                          !!values.termsAccepted;
        
        if (!step4Valid) {
          let message = "Please complete all collateral information:";
          if (!values.collateralType?.trim()) message += " type,";
          if (!values.collateralDescription?.trim()) message += " description,";
          if (!values.collateralValue || values.collateralValue <= 0) message += " value,";
          if (!values.termsAccepted) message += " terms acceptance,";
          
          toast({
            title: "Incomplete Collateral Information",
            description: message.replace(/,$/, "."),
            variant: "destructive",
          });
        }
        return step4Valid;
        
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (currentStep < 4 && validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  // Check if current step is completed
  const isCurrentStepValid = () => {
    return validateStep(currentStep);
  };

  // Get step completion status for visual indicators
  const getStepStatus = (step: number) => {
    if (step < currentStep) return 'completed';
    if (step === currentStep) return 'current';
    return 'pending';
  };

  if (isSubmitted && applicationId) {
    return (
      <section id="apply" className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-green-600">Upload Your Documents</CardTitle>
              <p className="text-slate-600">Application ID: {applicationId}</p>
              <p className="text-sm text-slate-500">Upload required documents to complete your application</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* NRC Photos */}
              <div className="border rounded-lg p-4">
                <Label className="text-lg font-medium mb-2 block">NRC Photos (Required)</Label>
                <p className="text-sm text-slate-600 mb-3">Upload clear photos of both sides of your NRC</p>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => e.target.files && handleFileUpload('nrcPhotos', e.target.files)}
                  className="mb-2"
                />
                {uploadedFiles.nrcPhotos?.length > 0 && (
                  <p className="text-sm text-green-600">{uploadedFiles.nrcPhotos.length} files uploaded</p>
                )}
              </div>

              {/* Passport */}
              <div className="border rounded-lg p-4">
                <Label className="text-lg font-medium mb-2 block">Passport (Required)</Label>
                <p className="text-sm text-slate-600 mb-3">Upload a clear photo of your passport</p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files && handleFileUpload('passport', e.target.files)}
                  className="mb-2"
                />
                {uploadedFiles.passport?.length > 0 && (
                  <p className="text-sm text-green-600">{uploadedFiles.passport.length} files uploaded</p>
                )}
              </div>

              {/* Passport Photo */}
              <div className="border rounded-lg p-4">
                <Label className="text-lg font-medium mb-2 block">Passport Photo (Required)</Label>
                <p className="text-sm text-slate-600 mb-3">Upload a recent passport-style photo</p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files && handleFileUpload('passportPhoto', e.target.files)}
                  className="mb-2"
                />
                {uploadedFiles.passportPhoto?.length > 0 && (
                  <p className="text-sm text-green-600">{uploadedFiles.passportPhoto.length} files uploaded</p>
                )}
              </div>

              {/* Employment Proof (if working) */}
              {form.getValues('customerType') === 'working' && (
                <div className="border rounded-lg p-4">
                  <Label className="text-lg font-medium mb-2 block">Employment Proof</Label>
                  <p className="text-sm text-slate-600 mb-3">Upload employment letter, pay slip, or ID badge</p>
                  <Input
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) => e.target.files && handleFileUpload('employmentProof', e.target.files)}
                    className="mb-2"
                  />
                  {uploadedFiles.employmentProof?.length > 0 && (
                    <p className="text-sm text-green-600">{uploadedFiles.employmentProof.length} files uploaded</p>
                  )}
                </div>
              )}

              {/* Collateral Proof */}
              <div className="border rounded-lg p-4">
                <Label className="text-lg font-medium mb-2 block">Collateral Proof (Required)</Label>
                <p className="text-sm text-slate-600 mb-3">Upload receipt, warranty, or proof of ownership</p>
                <Input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => e.target.files && handleFileUpload('collateralProof', e.target.files)}
                  className="mb-2"
                />
                {uploadedFiles.collateralProof?.length > 0 && (
                  <p className="text-sm text-green-600">{uploadedFiles.collateralProof.length} files uploaded</p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Alternative:</strong> You can also email your documents to bonginkositshuma2002@gmail.com 
                  with your application ID: {applicationId}
                </p>
              </div>

              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsSubmitted(false);
                    setApplicationId(null);
                    setUploadedFiles({});
                    setCurrentStep(1);
                    form.reset();
                  }}
                >
                  Submit Another Application
                </Button>
                <Button
                  onClick={() => {
                    toast({
                      title: "Application Complete!",
                      description: "Your documents have been uploaded. We'll review your application within 24 hours.",
                    });
                    setTimeout(() => {
                      setIsSubmitted(false);
                      setApplicationId(null);
                      setUploadedFiles({});
                      setCurrentStep(1);
                      form.reset();
                    }, 3000);
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Complete Application
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  if (isSubmitted && !applicationId) {
    return (
      <section id="apply" className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Card className="shadow-lg border-green-200 bg-gradient-to-br from-green-50 to-green-100">
              <CardContent className="p-12">
                <div className="animate-bounce mb-6">
                  <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-12 h-12 text-white" />
                  </div>
                </div>
                
                <div className="mb-6">
                  <h2 className="text-4xl font-bold text-green-800 mb-4">
                    Application Submitted Successfully!
                  </h2>
                  <p className="text-xl text-green-700 mb-6">
                    Thank you for choosing INSTO-LENDO Microfinance
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 mb-6 border border-green-200">
                  <h3 className="font-semibold text-green-800 mb-4">What happens next?</h3>
                  <div className="space-y-3 text-left">
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white text-sm font-bold">1</span>
                      </div>
                      <span className="text-green-700">Send your documents to bonginkositshuma2002@gmail.com</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white text-sm font-bold">2</span>
                      </div>
                      <span className="text-green-700">Our team will review your application within 24 hours</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white text-sm font-bold">3</span>
                      </div>
                      <span className="text-green-700">We'll contact you with the loan decision</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="apply" className="py-20 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">
            Apply for Collateral Loan
          </h2>
          <p className="text-xl text-slate-600">
            Quick and easy application process. Get approved in 24 hours.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            {/* Step Indicators */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                {[1, 2, 3, 4].map((step) => {
                  const status = getStepStatus(step);
                  return (
                    <div key={step} className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          status === 'completed'
                            ? 'bg-green-500 text-white'
                            : status === 'current'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {status === 'completed' ? '✓' : step}
                      </div>
                      {step < 4 && (
                        <div
                          className={`w-12 h-0.5 ${
                            step < currentStep ? 'bg-green-500' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-xl font-semibold text-slate-800">
                Step {currentStep} of {totalSteps}
              </CardTitle>
              <div className="text-sm text-slate-600">
                {currentStep === 1 && "Personal Information"}
                {currentStep === 2 && "Loan Details"}
                {currentStep === 3 && "Required Documents"}
                {currentStep === 4 && "Collateral Information"}
              </div>
            </div>
            <Progress value={progress} className="h-2" />
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        {...form.register("firstName")}
                        className="mt-2"
                        placeholder="Enter your first name"
                      />
                      {form.formState.errors.firstName && (
                        <p className="text-red-600 text-sm mt-1">{form.formState.errors.firstName.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        {...form.register("lastName")}
                        className="mt-2"
                        placeholder="Enter your last name"
                      />
                      {form.formState.errors.lastName && (
                        <p className="text-red-600 text-sm mt-1">{form.formState.errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="nrcNumber">NRC Number *</Label>
                    <Input
                      id="nrcNumber"
                      {...form.register("nrcNumber")}
                      className="mt-2"
                      placeholder="Enter your NRC number"
                    />
                    {form.formState.errors.nrcNumber && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.nrcNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phoneNumber">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      {...form.register("phoneNumber")}
                      className="mt-2"
                      placeholder="+260 XXX XXX XXX"
                    />
                    {form.formState.errors.phoneNumber && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.phoneNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="address">Address *</Label>
                    <Textarea
                      id="address"
                      {...form.register("address")}
                      className="mt-2"
                      placeholder="Enter your full address"
                      rows={3}
                    />
                    {form.formState.errors.address && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.address.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="customerType">I am a *</Label>
                    <Select value={form.watch("customerType")} onValueChange={(value) => form.setValue("customerType", value as "student" | "working")}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select customer type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">University Student</SelectItem>
                        <SelectItem value="working">Working Professional</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.customerType && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.customerType.message}</p>
                    )}
                  </div>

                  {/* University Selection for Students */}
                  {form.watch("customerType") === "student" && (
                    <div>
                      <Label htmlFor="university">University *</Label>
                      <Select value={form.watch("university")} onValueChange={(value) => form.setValue("university", value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select your university" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UNZA">University of Zambia (UNZA)</SelectItem>
                          <SelectItem value="UNILUS">University of Lusaka (UNILUS)</SelectItem>
                          <SelectItem value="Apex">Apex Medical University</SelectItem>
                          <SelectItem value="Cavendish">Cavendish University</SelectItem>
                          <SelectItem value="Texila">Texila American University</SelectItem>
                          <SelectItem value="Eden">Eden University</SelectItem>
                          <SelectItem value="LMMU">Levy Mwanawasa Medical University (LMMU)</SelectItem>
                          <SelectItem value="ZCAS">Zambia Centre for Accountancy Studies (ZCAS)</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.university && (
                        <p className="text-red-600 text-sm mt-1">{form.formState.errors.university.message}</p>
                      )}
                    </div>
                  )}

                  {/* Employment Details for Working Professionals */}
                  {form.watch("customerType") === "working" && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="workplace">Workplace/Employer *</Label>
                        <Input
                          id="workplace"
                          {...form.register("workplace")}
                          className="mt-2"
                          placeholder="Enter your workplace or employer name"
                        />
                        {form.formState.errors.workplace && (
                          <p className="text-red-600 text-sm mt-1">{form.formState.errors.workplace.message}</p>
                        )}
                      </div>

                      <div className="p-4 border rounded-lg bg-blue-50">
                        <div className="flex items-center space-x-3 mb-3">
                          <FileText className="h-5 w-5 text-green-600" />
                          <div className="flex-1">
                            <Label className="font-medium">Employment Proof *</Label>
                            <p className="text-sm text-slate-600">Employment letter, pay slip, or work contract</p>
                          </div>
                        </div>
                        <div className="bg-white border border-blue-200 rounded p-3 mb-3">
                          <p className="text-sm text-blue-800">
                            <strong>Email Required:</strong> Send your employment documents to bonginkositshuma2022@gmail.com with your application reference number.
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="hasEmploymentProof"
                            checked={form.watch("hasEmploymentProof")}
                            onCheckedChange={(checked) => form.setValue("hasEmploymentProof", !!checked)}
                          />
                          <Label htmlFor="hasEmploymentProof" className="text-sm">I confirm I have my employment proof ready to email</Label>
                        </div>
                      </div>
                      {form.formState.errors.hasEmploymentProof && (
                        <p className="text-red-600 text-sm">{form.formState.errors.hasEmploymentProof.message}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Loan Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="loanAmount">Loan Amount (Kwacha) *</Label>
                      <div className="relative mt-2">
                        <span className="absolute left-3 top-3 text-slate-500">K</span>
                        <Input
                          id="loanAmount"
                          type="number"
                          {...form.register("loanAmount")}
                          className="pl-8"
                          placeholder="5000"
                          min="500"
                        />
                      </div>
                      {form.formState.errors.loanAmount && (
                        <p className="text-red-600 text-sm mt-1">{form.formState.errors.loanAmount.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="loanTerm">Loan Term *</Label>
                      <Select value={form.watch("loanTerm")} onValueChange={(value) => form.setValue("loanTerm", value)}>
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
                      {form.formState.errors.loanTerm && (
                        <p className="text-red-600 text-sm mt-1">{form.formState.errors.loanTerm.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="loanPurpose">Loan Purpose *</Label>
                    <Textarea
                      id="loanPurpose"
                      {...form.register("loanPurpose")}
                      className="mt-2"
                      placeholder="Describe what you need the loan for"
                      rows={4}
                    />
                    {form.formState.errors.loanPurpose && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.loanPurpose.message}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Required Documents */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Mail className="h-5 w-5 text-green-600" />
                      <h4 className="font-medium text-green-900">Document Submission Instructions</h4>
                    </div>
                    <p className="text-sm text-green-800 mb-3">
                      After submitting this application, please email the following documents to:
                    </p>
                    <div className="bg-white border border-green-300 rounded p-3 mb-3">
                      <p className="font-bold text-green-900">bonginkositshuma2002@gmail.com</p>
                      <p className="text-xs text-green-700">Subject: Application Documents - [Your Full Name]</p>
                    </div>
                    
                    <div className="space-y-2 text-sm text-green-800">
                      <div className="flex items-start">
                        <span className="font-medium mr-2 text-green-700">1.</span>
                        <span>Clear photos of your NRC (front and back)</span>
                      </div>
                      <div className="flex items-start">
                        <span className="font-medium mr-2 text-green-700">2.</span>
                        <span>Passport or travel document</span>
                      </div>
                      <div className="flex items-start">
                        <span className="font-medium mr-2 text-green-700">3.</span>
                        <span>Recent passport-size photograph</span>
                      </div>
                      {form.watch("customerType") === "working" && (
                        <div className="flex items-start">
                          <span className="font-medium mr-2 text-green-700">4.</span>
                          <span>Employment proof (letter, payslip, or work ID)</span>
                        </div>
                      )}
                      <div className="flex items-start">
                        <span className="font-medium mr-2 text-green-700">{form.watch("customerType") === "working" ? "5." : "4."}</span>
                        <span>Proof of collateral ownership (receipt, warranty, etc.)</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center space-x-3 mb-3">
                        <Camera className="h-5 w-5 text-green-600" />
                        <div className="flex-1">
                          <Label className="font-medium">NRC Photos *</Label>
                          <p className="text-sm text-slate-600">Clear pictures of both sides of your National Registration Card</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="hasNrcPhotos"
                          checked={form.watch("hasNrcPhotos")}
                          onCheckedChange={(checked) => form.setValue("hasNrcPhotos", !!checked)}
                        />
                        <Label htmlFor="hasNrcPhotos" className="text-sm">I confirm I have my NRC photos ready to email</Label>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center space-x-3 mb-3">
                        <FileText className="h-5 w-5 text-green-600" />
                        <div className="flex-1">
                          <Label className="font-medium">Passport *</Label>
                          <p className="text-sm text-slate-600">Valid passport document</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="hasPassport"
                          checked={form.watch("hasPassport")}
                          onCheckedChange={(checked) => form.setValue("hasPassport", !!checked)}
                        />
                        <Label htmlFor="hasPassport" className="text-sm">I confirm I have my passport ready to email</Label>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center space-x-3 mb-3">
                        <Camera className="h-5 w-5 text-green-600" />
                        <div className="flex-1">
                          <Label className="font-medium">Passport Photo *</Label>
                          <p className="text-sm text-slate-600">Recent passport-size photograph</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="hasPassportPhoto"
                          checked={form.watch("hasPassportPhoto")}
                          onCheckedChange={(checked) => form.setValue("hasPassportPhoto", !!checked)}
                        />
                        <Label htmlFor="hasPassportPhoto" className="text-sm">I confirm I have my passport photo ready to email</Label>
                      </div>
                    </div>
                  </div>

                  {form.formState.errors.hasNrcPhotos && (
                    <p className="text-red-600 text-sm">{form.formState.errors.hasNrcPhotos.message}</p>
                  )}
                  {form.formState.errors.hasPassport && (
                    <p className="text-red-600 text-sm">{form.formState.errors.hasPassport.message}</p>
                  )}
                  {form.formState.errors.hasPassportPhoto && (
                    <p className="text-red-600 text-sm">{form.formState.errors.hasPassportPhoto.message}</p>
                  )}
                </div>
              )}

              {/* Step 4: Collateral Information */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <Alert className="bg-green-50 border-green-200">
                    <Shield className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Your collateral secures the loan and will be safely stored until repayment.
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label htmlFor="collateralType">Collateral Type *</Label>
                    <Select value={form.watch("collateralType")} onValueChange={(value) => form.setValue("collateralType", value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select collateral type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="electronics">Electronics (Phone, Laptop, etc.)</SelectItem>
                        <SelectItem value="jewelry">Jewelry</SelectItem>
                        <SelectItem value="vehicle">Vehicle/Motorcycle</SelectItem>
                        <SelectItem value="appliances">Home Appliances</SelectItem>
                        <SelectItem value="documents">Important Documents</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.collateralType && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.collateralType.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="collateralDescription">Collateral Description *</Label>
                    <Textarea
                      id="collateralDescription"
                      {...form.register("collateralDescription")}
                      className="mt-2"
                      placeholder="Describe your collateral in detail (brand, model, condition, etc.)"
                      rows={4}
                    />
                    {form.formState.errors.collateralDescription && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.collateralDescription.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="collateralValue">Estimated Collateral Value (Kwacha) *</Label>
                    <div className="relative mt-2">
                      <span className="absolute left-3 top-3 text-slate-500">K</span>
                      <Input
                        id="collateralValue"
                        type="number"
                        {...form.register("collateralValue")}
                        className="pl-8"
                        placeholder="10000"
                        min="1"
                      />
                    </div>
                    {form.formState.errors.collateralValue && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.collateralValue.message}</p>
                    )}
                  </div>

                  <div className="p-4 border rounded-lg bg-gray-50">
                    <div className="flex items-center space-x-3 mb-3">
                      <FileText className="h-5 w-5 text-green-600" />
                      <div className="flex-1">
                        <Label className="font-medium">Proof of Ownership *</Label>
                        <p className="text-sm text-slate-600">Receipt, warranty, or document proving you own the collateral</p>
                      </div>
                    </div>
                    <div className="bg-white border border-gray-300 rounded p-3 mb-3">
                      <p className="text-sm text-gray-700">
                        <strong>Email Required:</strong> Send your collateral ownership documents to bonginkositshuma2002@gmail.com with your application reference number.
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="hasProofOfOwnership"
                        checked={form.watch("hasProofOfOwnership")}
                        onCheckedChange={(checked) => form.setValue("hasProofOfOwnership", !!checked)}
                      />
                      <Label htmlFor="hasProofOfOwnership" className="text-sm">I confirm I have proof of ownership ready to email</Label>
                    </div>
                  </div>
                  {form.formState.errors.hasProofOfOwnership && (
                    <p className="text-red-600 text-sm">{form.formState.errors.hasProofOfOwnership.message}</p>
                  )}

                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox 
                      id="termsAccepted"
                      checked={form.watch("termsAccepted")}
                      onCheckedChange={(checked) => form.setValue("termsAccepted", !!checked)}
                    />
                    <div className="flex-1">
                      <Label htmlFor="termsAccepted" className="font-medium">Terms & Conditions *</Label>
                      <p className="text-sm text-slate-600">I agree to the loan terms and collateral storage conditions</p>
                    </div>
                  </div>
                  {form.formState.errors.termsAccepted && (
                    <p className="text-red-600 text-sm">{form.formState.errors.termsAccepted.message}</p>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="px-8"
                >
                  Previous
                </Button>

                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="px-8 bg-primary hover:bg-blue-700"
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => {
                      const formData = form.getValues();
                      console.log("Submit button clicked");
                      onSubmit(formData);
                    }}
                    disabled={submitMutation.isPending}
                    className="px-8 bg-green-600 hover:bg-green-700"
                  >
                    {submitMutation.isPending ? "Submitting..." : "Submit Application"}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}