import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, index, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const loanApplications = pgTable("loan_applications", {
  id: serial("id").primaryKey(),
  // Personal Information
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  nrcNumber: text("nrc_number").notNull(),
  phoneNumber: text("phone_number").notNull(),
  address: text("address").notNull(),
  
  // Customer Type
  customerType: text("customer_type").notNull(), // "student" or "working"
  university: text("university"), // for students
  workplace: text("workplace"), // for working professionals
  
  // Loan Details
  loanAmount: integer("loan_amount").notNull(),
  loanTerm: text("loan_term").notNull(), // "7", "14", "21", "28" days
  loanPurpose: text("loan_purpose").notNull(),
  
  // Collateral Information
  collateralType: text("collateral_type").notNull(),
  collateralDescription: text("collateral_description").notNull(),
  collateralValue: integer("collateral_value").notNull(),
  
  termsAccepted: boolean("terms_accepted").notNull(),
  status: text("status").notNull().default("submitted"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// New table for file uploads
export const applicationFiles = pgTable("application_files", {
  id: serial("id").primaryKey(),
  loanApplicationId: integer("loan_application_id").references(() => loanApplications.id).notNull(),
  fileType: text("file_type").notNull(), // "nrc_photo", "passport", "passport_photo", "employment_proof", "collateral_proof"
  originalFilename: text("original_filename").notNull(),
  storedFilename: text("stored_filename").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  loanType: text("loan_type"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loanCalculations = pgTable("loan_calculations", {
  id: serial("id").primaryKey(),
  amount: integer("amount").notNull(),
  termDays: integer("term_days").notNull(), // 7, 14, 21, or 28 days
  chargeRate: integer("charge_rate").notNull(), // stored as percentage (20, 25, 30, 35)
  totalPayment: integer("total_payment").notNull(), // stored in kwacha
  totalCharges: integer("total_charges").notNull(), // stored in kwacha
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const paymentSchedules = pgTable("payment_schedules", {
  id: serial("id").primaryKey(),
  loanApplicationId: integer("loan_application_id").references(() => loanApplications.id).notNull(),
  principalAmount: integer("principal_amount").notNull(),
  chargeAmount: integer("charge_amount").notNull(),
  totalAmount: integer("total_amount").notNull(),
  dueDate: timestamp("due_date").notNull(),
  status: text("status").notNull().default("pending"), // pending, paid, overdue, partial
  paidAmount: integer("paid_amount").default(0),
  paidDate: timestamp("paid_date"),
  remindersSent: integer("reminders_sent").default(0),
  lastReminderDate: timestamp("last_reminder_date"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  scheduleId: integer("schedule_id").references(() => paymentSchedules.id).notNull(),
  amount: integer("amount").notNull(),
  paymentMethod: text("payment_method").notNull(), // cash, mobile_money, bank_transfer
  reference: text("reference"), // transaction reference number
  receivedBy: text("received_by").notNull(), // staff member who received payment
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertLoanApplicationSchema = createInsertSchema(loanApplications).omit({
  id: true,
  status: true,
  createdAt: true,
});

export const insertApplicationFileSchema = createInsertSchema(applicationFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
});

export const insertLoanCalculationSchema = createInsertSchema(loanCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentScheduleSchema = createInsertSchema(paymentSchedules).omit({
  id: true,
  status: true,
  paidAmount: true,
  paidDate: true,
  remindersSent: true,
  lastReminderDate: true,
  createdAt: true,
});

export const auctionItems = pgTable("auction_items", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  condition: varchar("condition", { length: 50 }).notNull(),
  startingPrice: decimal("starting_price", { precision: 10, scale: 2 }).notNull(),
  reservePrice: decimal("reserve_price", { precision: 10, scale: 2 }),
  currentBid: decimal("current_bid", { precision: 10, scale: 2 }).default("0"),
  buyNowPrice: decimal("buy_now_price", { precision: 10, scale: 2 }),
  auctionEndDate: timestamp("auction_end_date").notNull(),
  sellerName: varchar("seller_name", { length: 100 }).notNull(),
  sellerPhone: varchar("seller_phone", { length: 20 }).notNull(),
  sellerEmail: varchar("seller_email", { length: 100 }),
  location: varchar("location", { length: 100 }).notNull(),
  images: text("images").array(),
  status: varchar("status", { length: 20 }).default("active"),
  totalBids: integer("total_bids").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auctionBids = pgTable("auction_bids", {
  id: serial("id").primaryKey(),
  auctionItemId: integer("auction_item_id").notNull().references(() => auctionItems.id),
  bidderName: varchar("bidder_name", { length: 100 }).notNull(),
  bidderPhone: varchar("bidder_phone", { length: 20 }).notNull(),
  bidderEmail: varchar("bidder_email", { length: 100 }),
  bidAmount: decimal("bid_amount", { precision: 10, scale: 2 }).notNull(),
  bidTime: timestamp("bid_time").defaultNow(),
  isWinning: boolean("is_winning").default(false),
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertAuctionItemSchema = createInsertSchema(auctionItems).omit({
  id: true,
  currentBid: true,
  totalBids: true,
  createdAt: true,
});

export const insertAuctionBidSchema = createInsertSchema(auctionBids).omit({
  id: true,
  bidTime: true,
  isWinning: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertLoanApplication = z.infer<typeof insertLoanApplicationSchema>;
export type LoanApplication = typeof loanApplications.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertLoanCalculation = z.infer<typeof insertLoanCalculationSchema>;
export type LoanCalculation = typeof loanCalculations.$inferSelect;
export type InsertPaymentSchedule = z.infer<typeof insertPaymentScheduleSchema>;
export type PaymentSchedule = typeof paymentSchedules.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertApplicationFile = z.infer<typeof insertApplicationFileSchema>;
export type ApplicationFile = typeof applicationFiles.$inferSelect;

export type InsertAuctionItem = z.infer<typeof insertAuctionItemSchema>;
export type AuctionItem = typeof auctionItems.$inferSelect;

export type InsertAuctionBid = z.infer<typeof insertAuctionBidSchema>;
export type AuctionBid = typeof auctionBids.$inferSelect;
