# INSTO-LENDO Microfinance Website

## Project Overview
Comprehensive microfinance website for INSTO-LENDO micro-finance solutions, a Zambian business offering short-term collateral-based loans. The system serves university students from 8 institutions and working class customers, with over K200,000 in circulation.

## Loan Structure
- 1 week = 20% charge
- 2 weeks = 25% charge  
- 3 weeks = 30% charge
- 4 weeks = 35% charge

## Recent Changes
- **January 9, 2025**: Enhanced file upload system with database integration
- **January 9, 2025**: Created applicationFiles table for storing uploaded documents
- **January 9, 2025**: Added file upload routes and storage functionality
- **January 9, 2025**: Simplified loan application schema (removed checkbox fields)
- **January 9, 2025**: Added file handling capabilities to admin dashboard
- **December 25, 2025**: Fixed navigation selector error for auction link
- **December 25, 2025**: Added comprehensive gadget auction system
- **December 25, 2025**: Implemented auction item creation with detailed forms
- **December 25, 2025**: Created bidding system with real-time updates
- **December 25, 2025**: Added auction countdown timers and status tracking
- **December 25, 2025**: Implemented secure admin authentication system
- **December 25, 2025**: Fixed React hooks rendering issues in admin dashboard
- **December 25, 2025**: Added rejected cases filtering (removed from admin view)
- **December 25, 2025**: Implemented countdown timer for approved loan cases
- **December 25, 2025**: Protected all admin API routes with authentication middleware

## User Preferences
- Contact Information: General documents to bonginkositshuma2022@gmail.com, proof of ownership to bonginkositshuma2002@gmail.com
- Business Hours: Saturday closed, Sunday open 9:00 AM - 2:00 PM EST
- Admin Access: Username "admin", Password "admin123"
- Dashboard Requirements: Remove rejected cases, add countdown for accepted cases

## Project Architecture
- **Frontend**: React with TypeScript, shadcn/ui components, Tailwind CSS
- **Backend**: Express.js with TypeScript  
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based admin authentication with database storage
- **Payment Management**: Integrated payment scheduling and tracking system
- **Security**: Protected admin routes, secure session management

## Key Features
- Direct file upload system for loan applications
- Database storage for uploaded documents (NRC, passport, collateral proof)
- Admin dashboard with file viewing capabilities
- Comprehensive gadget auction system
- Real-time bidding with countdown timers
- Auction item creation and management
- Loan application form with simplified workflow
- Admin dashboard with authentication
- Payment management system
- Contact form and message management
- Loan calculator with real-time calculations
- Countdown timers for approved loans
- Document collection workflow

## Technical Decisions
- Database sessions for secure admin authentication
- Filtered admin views (rejected cases hidden)
- Real-time countdown timers for loan due dates
- Comprehensive error handling for unauthorized access