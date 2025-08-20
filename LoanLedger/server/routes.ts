import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { uploadFields } from "./upload";
import path from "path";
import { insertLoanApplicationSchema, insertContactMessageSchema, insertLoanCalculationSchema, insertPaymentScheduleSchema, insertPaymentTransactionSchema } from "@shared/schema";
import { z } from "zod";

const calculateLoanPaymentSchema = z.object({
  amount: z.number().min(1000).max(10000000),
  rate: z.number().min(0.1).max(50),
  termMonths: z.number().min(6).max(360),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Loan application routes
  app.post("/api/loan-applications", async (req, res) => {
    try {
      const applicationData = insertLoanApplicationSchema.parse(req.body);
      const application = await storage.createLoanApplication(applicationData);
      res.json({ success: true, application });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Invalid application data" 
      });
    }
  });

  // File upload route
  app.post("/api/loan-applications/:id/files", uploadFields, async (req, res) => {
    try {
      const loanApplicationId = parseInt(req.params.id);
      const files = req.files as any;
      const uploadedFiles = [];

      for (const fieldName in files) {
        const fileArray = files[fieldName];
        for (const file of fileArray) {
          const fileData = {
            loanApplicationId,
            fileType: fieldName,
            originalFilename: file.originalname,
            storedFilename: file.filename,
            filePath: file.path,
            fileSize: file.size,
            mimeType: file.mimetype,
          };
          
          const savedFile = await storage.createApplicationFile(fileData);
          uploadedFiles.push(savedFile);
        }
      }

      res.json({ success: true, files: uploadedFiles });
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ message: "Failed to upload files" });
    }
  });

  // Get files for a loan application
  app.get("/api/loan-applications/:id/files", async (req, res) => {
    try {
      const loanApplicationId = parseInt(req.params.id);
      const files = await storage.getApplicationFiles(loanApplicationId);
      res.json({ success: true, files });
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  // Serve uploaded files (for admin viewing)
  app.get("/api/files/:filename", async (req, res) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join(process.cwd(), 'uploads', filename);
      res.sendFile(filePath);
    } catch (error) {
      console.error("Error serving file:", error);
      res.status(404).json({ message: "File not found" });
    }
  });

  app.get("/api/loan-applications", isAuthenticated, async (req, res) => {
    try {
      const applications = await storage.getLoanApplications();
      res.json({ success: true, applications });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch applications" 
      });
    }
  });

  app.patch("/api/loan-applications/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ 
          success: false, 
          error: "Status is required" 
        });
      }

      const updatedApplication = await storage.updateLoanApplicationStatus(id, status);
      
      if (!updatedApplication) {
        return res.status(404).json({ 
          success: false, 
          error: "Application not found" 
        });
      }

      res.json({ success: true, application: updatedApplication });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to update application status" 
      });
    }
  });

  app.get("/api/loan-applications/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.getLoanApplication(id);
      if (!application) {
        return res.status(404).json({ 
          success: false, 
          error: "Application not found" 
        });
      }
      res.json({ success: true, application });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch application" 
      });
    }
  });

  // Contact message routes
  app.post("/api/contact", async (req, res) => {
    try {
      const messageData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(messageData);
      res.json({ success: true, message });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Invalid message data" 
      });
    }
  });

  app.get("/api/contact", isAuthenticated, async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json({ success: true, messages });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch messages" 
      });
    }
  });

  // Loan calculator routes
  app.post("/api/calculate-loan", async (req, res) => {
    try {
      const { amount, termDays } = z.object({
        amount: z.number().min(500),
        termDays: z.number().min(7).max(28)
      }).parse(req.body);
      
      // INSTO-LENDO collateral loan charges
      let chargeRate: number;
      if (termDays <= 7) {
        chargeRate = 20; // 1 week = 20%
      } else if (termDays <= 14) {
        chargeRate = 25; // 2 weeks = 25%
      } else if (termDays <= 21) {
        chargeRate = 30; // 3 weeks = 30%
      } else {
        chargeRate = 35; // 4 weeks = 35%
      }
      
      const charges = Math.round(amount * (chargeRate / 100));
      const totalPayment = amount + charges;

      // Store calculation
      const calculationData = {
        amount,
        termDays,
        chargeRate,
        totalPayment,
        totalCharges: charges,
      };

      const calculation = await storage.createLoanCalculation(calculationData);

      res.json({
        success: true,
        calculation: {
          monthlyPayment: totalPayment, // Single payment
          totalAmount: totalPayment,
          totalInterest: charges,
          id: calculation.id
        }
      });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Invalid calculation data" 
      });
    }
  });

  app.get("/api/calculations", isAuthenticated, async (req, res) => {
    try {
      const calculations = await storage.getLoanCalculations();
      res.json({ success: true, calculations });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch calculations" 
      });
    }
  });

  // Payment Schedule Routes
  app.post("/api/payment-schedules", async (req, res) => {
    try {
      const scheduleData = insertPaymentScheduleSchema.parse(req.body);
      const schedule = await storage.createPaymentSchedule(scheduleData);
      res.json({ success: true, schedule });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Invalid schedule data" 
      });
    }
  });

  app.get("/api/payment-schedules/:loanId", isAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.params.loanId);
      const schedules = await storage.getPaymentSchedulesByLoan(loanId);
      res.json({ success: true, schedules });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch payment schedules" 
      });
    }
  });

  app.patch("/api/payment-schedules/:id", isAuthenticated, async (req, res) => {
    try {
      const scheduleId = parseInt(req.params.id);
      const { status, paidAmount, paidDate } = req.body;
      const schedule = await storage.updatePaymentScheduleStatus(
        scheduleId, 
        status, 
        paidAmount, 
        paidDate ? new Date(paidDate) : undefined
      );
      res.json({ success: true, schedule });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to update schedule" 
      });
    }
  });

  app.get("/api/overdue-payments", isAuthenticated, async (req, res) => {
    try {
      const overduePayments = await storage.getOverduePayments();
      res.json({ success: true, overduePayments });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch overdue payments" 
      });
    }
  });

  // Payment Transaction Routes
  app.post("/api/payment-transactions", isAuthenticated, async (req, res) => {
    try {
      const transactionData = insertPaymentTransactionSchema.parse(req.body);
      const transaction = await storage.createPaymentTransaction(transactionData);
      res.json({ success: true, transaction });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Invalid transaction data" 
      });
    }
  });

  app.get("/api/payment-transactions", isAuthenticated, async (req, res) => {
    try {
      const transactions = await storage.getAllPaymentTransactions();
      res.json({ success: true, transactions });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch transactions" 
      });
    }
  });

  app.get("/api/payment-transactions/:scheduleId", isAuthenticated, async (req, res) => {
    try {
      const scheduleId = parseInt(req.params.scheduleId);
      const transactions = await storage.getPaymentTransactionsBySchedule(scheduleId);
      res.json({ success: true, transactions });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch schedule transactions" 
      });
    }
  });

  // Create Payment Schedule when loan is approved
  app.post("/api/create-payment-schedule/:loanId", async (req, res) => {
    try {
      const loanId = parseInt(req.params.loanId);
      const loan = await storage.getLoanApplication(loanId);
      
      if (!loan) {
        return res.status(404).json({ success: false, error: "Loan not found" });
      }

      // Calculate payment schedule based on loan terms
      const termDays = parseInt(loan.loanTerm);
      let chargeRate = 0;
      
      switch (termDays) {
        case 7: chargeRate = 20; break;
        case 14: chargeRate = 25; break;
        case 21: chargeRate = 30; break;
        case 28: chargeRate = 35; break;
        default: chargeRate = 20;
      }

      const chargeAmount = Math.round(loan.loanAmount * (chargeRate / 100));
      const totalAmount = loan.loanAmount + chargeAmount;
      
      // Due date is loan term days from now
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + termDays);

      const scheduleData = {
        loanApplicationId: loanId,
        principalAmount: loan.loanAmount,
        chargeAmount,
        totalAmount,
        dueDate
      };

      const schedule = await storage.createPaymentSchedule(scheduleData);
      res.json({ success: true, schedule });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to create payment schedule" 
      });
    }
  });

  // Upcoming payments route (due in next 3 days)
  app.get("/api/upcoming-payments", isAuthenticated, async (req, res) => {
    try {
      const now = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(now.getDate() + 3);

      const allSchedules = await storage.getPaymentSchedulesByLoan(0); // Get all schedules
      const upcomingPayments = allSchedules.filter(schedule => {
        const dueDate = new Date(schedule.dueDate);
        return dueDate >= now && dueDate <= threeDaysFromNow && schedule.status === "pending";
      });

      res.json({ success: true, upcomingPayments });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch upcoming payments" 
      });
    }
  });

  // Send reminders route
  app.post("/api/send-reminders", isAuthenticated, async (req, res) => {
    try {
      const { scheduleIds, method } = req.body;
      
      // Update reminder count for each schedule
      const reminders = [];
      for (const scheduleId of scheduleIds) {
        const schedule = await storage.getPaymentSchedule(scheduleId);
        if (schedule) {
          // Increment reminder count and update last reminder date
          await storage.updatePaymentScheduleStatus(
            scheduleId, 
            schedule.status, 
            schedule.paidAmount, 
            schedule.paidDate ? new Date(schedule.paidDate) : undefined
          );
          
          // Here you would integrate with SMS service (Twilio, etc.)
          // For now, we'll just log the reminder
          const loan = await storage.getLoanApplication(schedule.loanApplicationId);
          if (loan) {
            reminders.push({
              customer: `${loan.firstName} ${loan.lastName}`,
              phone: loan.phoneNumber,
              amount: schedule.totalAmount - schedule.paidAmount,
              method: method
            });
          }
        }
      }

      res.json({ success: true, reminders });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to send reminders" 
      });
    }
  });

  // Auction routes
  app.post("/api/auction-items", async (req, res) => {
    try {
      const itemData = {
        ...req.body,
        auctionEndDate: new Date(req.body.auctionEndDate),
      };
      const item = await storage.createAuctionItem(itemData);
      res.json({ success: true, item });
    } catch (error) {
      console.error("Error creating auction item:", error);
      res.status(500).json({ message: "Failed to create auction item" });
    }
  });

  app.get("/api/auction-items", async (req, res) => {
    try {
      const items = await storage.getAuctionItems();
      res.json({ success: true, items });
    } catch (error) {
      console.error("Error fetching auction items:", error);
      res.status(500).json({ message: "Failed to fetch auction items" });
    }
  });

  app.get("/api/auction-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getAuctionItem(id);
      if (!item) {
        return res.status(404).json({ message: "Auction item not found" });
      }
      res.json({ success: true, item });
    } catch (error) {
      console.error("Error fetching auction item:", error);
      res.status(500).json({ message: "Failed to fetch auction item" });
    }
  });

  app.post("/api/auction-items/:id/bid", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { bidderName, bidderPhone, bidderEmail, bidAmount } = req.body;
      
      const bid = await storage.createAuctionBid({
        auctionItemId: id,
        bidderName,
        bidderPhone,
        bidderEmail,
        bidAmount: bidAmount.toString(),
      });
      
      await storage.updateAuctionItemBid(id, bidAmount);
      
      res.json({ success: true, bid });
    } catch (error) {
      console.error("Error placing bid:", error);
      res.status(500).json({ message: "Failed to place bid" });
    }
  });

  app.get("/api/auction-items/:id/bids", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const bids = await storage.getAuctionBids(id);
      res.json({ success: true, bids });
    } catch (error) {
      console.error("Error fetching bids:", error);
      res.status(500).json({ message: "Failed to fetch bids" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
