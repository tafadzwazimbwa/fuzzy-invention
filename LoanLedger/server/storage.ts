import { 
  users, 
  loanApplications, 
  contactMessages, 
  loanCalculations,
  paymentSchedules,
  paymentTransactions,
  type User, 
  type InsertUser,
  type UpsertUser,
  type LoanApplication,
  type InsertLoanApplication,
  type ContactMessage,
  type InsertContactMessage,
  type LoanCalculation,
  type InsertLoanCalculation,
  type PaymentSchedule,
  type InsertPaymentSchedule,
  type PaymentTransaction,
  type InsertPaymentTransaction,
  auctionItems,
  type AuctionItem,
  type InsertAuctionItem,
  auctionBids,
  type AuctionBid,
  type InsertAuctionBid,
  applicationFiles,
  type ApplicationFile,
  type InsertApplicationFile
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  createLoanApplication(application: InsertLoanApplication): Promise<LoanApplication>;
  getLoanApplication(id: number): Promise<LoanApplication | undefined>;
  getLoanApplications(): Promise<LoanApplication[]>;
  updateLoanApplicationStatus(id: number, status: string): Promise<LoanApplication | undefined>;
  
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  createLoanCalculation(calculation: InsertLoanCalculation): Promise<LoanCalculation>;
  getLoanCalculations(): Promise<LoanCalculation[]>;
  
  // Payment Scheduling
  createPaymentSchedule(schedule: InsertPaymentSchedule): Promise<PaymentSchedule>;
  getPaymentSchedulesByLoan(loanApplicationId: number): Promise<PaymentSchedule[]>;
  getPaymentSchedule(id: number): Promise<PaymentSchedule | undefined>;
  updatePaymentScheduleStatus(id: number, status: string, paidAmount?: number, paidDate?: Date): Promise<PaymentSchedule | undefined>;
  getOverduePayments(): Promise<PaymentSchedule[]>;
  
  // Payment Transactions
  createPaymentTransaction(transaction: InsertPaymentTransaction): Promise<PaymentTransaction>;
  getPaymentTransactionsBySchedule(scheduleId: number): Promise<PaymentTransaction[]>;
  getAllPaymentTransactions(): Promise<PaymentTransaction[]>;
  
  // Auction Items
  createAuctionItem(item: InsertAuctionItem): Promise<AuctionItem>;
  getAuctionItems(): Promise<AuctionItem[]>;
  getAuctionItem(id: number): Promise<AuctionItem | undefined>;
  updateAuctionItemBid(id: number, bidAmount: number): Promise<AuctionItem | undefined>;
  
  // Auction Bids
  createAuctionBid(bid: InsertAuctionBid): Promise<AuctionBid>;
  getAuctionBids(auctionItemId: number): Promise<AuctionBid[]>;
  
  // Application Files
  createApplicationFile(file: InsertApplicationFile): Promise<ApplicationFile>;
  getApplicationFiles(loanApplicationId: number): Promise<ApplicationFile[]>;
  deleteApplicationFile(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createLoanApplication(insertApplication: InsertLoanApplication): Promise<LoanApplication> {
    const [application] = await db
      .insert(loanApplications)
      .values(insertApplication)
      .returning();
    return application;
  }

  async getLoanApplication(id: number): Promise<LoanApplication | undefined> {
    const [application] = await db.select().from(loanApplications).where(eq(loanApplications.id, id));
    return application || undefined;
  }

  async getLoanApplications(): Promise<LoanApplication[]> {
    return await db.select().from(loanApplications);
  }

  async updateLoanApplicationStatus(id: number, status: string): Promise<LoanApplication | undefined> {
    const [application] = await db
      .update(loanApplications)
      .set({ status })
      .where(eq(loanApplications.id, id))
      .returning();
    return application || undefined;
  }

  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const [message] = await db
      .insert(contactMessages)
      .values({
        ...insertMessage,
        phone: insertMessage.phone || null,
        loanType: insertMessage.loanType || null,
      })
      .returning();
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return await db.select().from(contactMessages);
  }

  async createLoanCalculation(insertCalculation: InsertLoanCalculation): Promise<LoanCalculation> {
    const [calculation] = await db
      .insert(loanCalculations)
      .values(insertCalculation)
      .returning();
    return calculation;
  }

  async getLoanCalculations(): Promise<LoanCalculation[]> {
    return await db.select().from(loanCalculations);
  }

  // Payment Scheduling Methods
  async createPaymentSchedule(insertSchedule: InsertPaymentSchedule): Promise<PaymentSchedule> {
    const [schedule] = await db
      .insert(paymentSchedules)
      .values(insertSchedule)
      .returning();
    return schedule;
  }

  async getPaymentSchedulesByLoan(loanApplicationId: number): Promise<PaymentSchedule[]> {
    const schedules = await db
      .select()
      .from(paymentSchedules)
      .where(eq(paymentSchedules.loanApplicationId, loanApplicationId))
      .orderBy(paymentSchedules.dueDate);
    return schedules;
  }

  async getPaymentSchedule(id: number): Promise<PaymentSchedule | undefined> {
    const [schedule] = await db
      .select()
      .from(paymentSchedules)
      .where(eq(paymentSchedules.id, id));
    return schedule || undefined;
  }

  async updatePaymentScheduleStatus(id: number, status: string, paidAmount?: number, paidDate?: Date): Promise<PaymentSchedule | undefined> {
    const updateData: any = { status };
    if (paidAmount !== undefined) updateData.paidAmount = paidAmount;
    if (paidDate) updateData.paidDate = paidDate;

    const [schedule] = await db
      .update(paymentSchedules)
      .set(updateData)
      .where(eq(paymentSchedules.id, id))
      .returning();
    return schedule || undefined;
  }

  async getOverduePayments(): Promise<PaymentSchedule[]> {
    const now = new Date();
    const schedules = await db
      .select()
      .from(paymentSchedules)
      .where(eq(paymentSchedules.status, "pending"))
      .orderBy(paymentSchedules.dueDate);
    
    // Filter overdue payments in JavaScript since date comparison in SQL can be complex
    return schedules.filter(schedule => new Date(schedule.dueDate) < now);
  }

  // Payment Transaction Methods
  async createPaymentTransaction(insertTransaction: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const [transaction] = await db
      .insert(paymentTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getPaymentTransactionsBySchedule(scheduleId: number): Promise<PaymentTransaction[]> {
    const transactions = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.scheduleId, scheduleId))
      .orderBy(paymentTransactions.createdAt);
    return transactions;
  }

  async getAllPaymentTransactions(): Promise<PaymentTransaction[]> {
    const transactions = await db
      .select()
      .from(paymentTransactions)
      .orderBy(paymentTransactions.createdAt);
    return transactions;
  }

  // Auction Items
  async createAuctionItem(insertItem: InsertAuctionItem): Promise<AuctionItem> {
    const [item] = await db
      .insert(auctionItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async getAuctionItems(): Promise<AuctionItem[]> {
    const items = await db.select().from(auctionItems).orderBy(desc(auctionItems.createdAt));
    return items;
  }

  async getAuctionItem(id: number): Promise<AuctionItem | undefined> {
    const [item] = await db.select().from(auctionItems).where(eq(auctionItems.id, id));
    return item;
  }

  async updateAuctionItemBid(id: number, bidAmount: number): Promise<AuctionItem | undefined> {
    const [item] = await db
      .update(auctionItems)
      .set({ 
        currentBid: bidAmount.toString(),
        totalBids: sql`${auctionItems.totalBids} + 1`
      })
      .where(eq(auctionItems.id, id))
      .returning();
    return item;
  }

  // Auction Bids
  async createAuctionBid(insertBid: InsertAuctionBid): Promise<AuctionBid> {
    const [bid] = await db
      .insert(auctionBids)
      .values(insertBid)
      .returning();
    return bid;
  }

  async getAuctionBids(auctionItemId: number): Promise<AuctionBid[]> {
    const bids = await db
      .select()
      .from(auctionBids)
      .where(eq(auctionBids.auctionItemId, auctionItemId))
      .orderBy(desc(auctionBids.bidTime));
    return bids;
  }

  // Application Files
  async createApplicationFile(insertFile: InsertApplicationFile): Promise<ApplicationFile> {
    const [file] = await db
      .insert(applicationFiles)
      .values(insertFile)
      .returning();
    return file;
  }

  async getApplicationFiles(loanApplicationId: number): Promise<ApplicationFile[]> {
    const files = await db
      .select()
      .from(applicationFiles)
      .where(eq(applicationFiles.loanApplicationId, loanApplicationId))
      .orderBy(applicationFiles.uploadedAt);
    return files;
  }

  async deleteApplicationFile(id: number): Promise<void> {
    await db.delete(applicationFiles).where(eq(applicationFiles.id, id));
  }
}

export const storage = new DatabaseStorage();
