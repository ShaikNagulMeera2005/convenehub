# Promoter System - Quick Start Guide

## Overview
The ConveneHub Promoter System allows you to earn commissions by promoting events and sharing referral links.

## How It Works

### 1️⃣ Get Promoter Access
- Sign up on ConveneHub
- Request promoter role (or contact admin)
- Admin approves and assigns you to events

### 2️⃣ Generate Referral Links
1. Login to your account
2. Navigate to **Promoter Dashboard**
3. Go to **Referral Links** tab
4. Select an event
5. Set commission rate (10-20% recommended)
6. Click **Generate Referral Link**
7. Copy and share the link: `http://localhost:3001/events/{eventId}?ref={referralCode}`

### 3️⃣ Track Sales & Earnings
- Monitor sales in **Sales** tab
- View earnings in real-time
- Track commission status (pending/completed)

## System Features

### Commission Calculation
```
Commission = Ticket Price × Commission Rate

Example:
- Ticket: ₹1000
- Commission Rate: 10%
- Your Earning: ₹100
```

### Referral Code Format
Your unique referral code looks like: `PROMO-ABCD1234`
- Unique to you
- Tracks all your sales
- Cannot be forged

### Sale Status
- **Pending**: Ticket just purchased, commission not yet confirmed
- **Completed**: Ticket payment confirmed, commission credited to your earnings
- **Cancelled**: Ticket cancelled, commission refunded

## API Reference

### Promoter Endpoints

#### Create Promoter Profile
```bash
POST /api/promoters/create
Headers: { Authorization: Bearer {token} }
```

#### Get Dashboard
```bash
GET /api/promoters/dashboard
Headers: { Authorization: Bearer {token} }

Response:
{
  "promoter": {
    "commissionRate": 0.1,
    "referralCode": "PROMO-XXXXX",
    "totalEarnings": 2500,
    "totalSales": 25,
    "isActive": true
  },
  "recentSales": [...]
}
```

#### Get Event Performance
```bash
GET /api/promoters/performance/{eventId}
Headers: { Authorization: Bearer {token} }

Response:
{
  "eventId": "event_id",
  "totalSales": 10,
  "completedSales": 8,
  "totalCommission": 1200,
  "pendingCommission": 200,
  "averageTicketPrice": 1000,
  "salesDetails": [...]
}
```

#### Assign Promoter to Event (Admin Only)
```bash
POST /api/promoters/assign
Headers: { Authorization: Bearer {token}, Role: admin }

Body:
{
  "promoterEmail": "promoter@email.com",
  "eventId": "event_id",
  "commissionRate": 0.15
}
```

#### Track Sale
```bash
POST /api/promoters/track-sale
Headers: { Authorization: Bearer {token} }

Body:
{
  "ticketId": "ticket_id",
  "promoterReferralCode": "PROMO-XXXXX"
}
```

## Frontend Referral Flow

### For Buyers (Using Referral Link)
1. Promoter shares referral link: `http://localhost:3001/events/123?ref=PROMO-ABC`
2. Buyer clicks link and lands on event page
3. URL contains `ref` parameter with promoter code
4. Buyer purchases ticket
5. **Automatically** earns commission for promoter

### For Promoters (Creating Links)
1. Go to Promoter Dashboard → Referral Links tab
2. Select event to promote
3. Set commission rate
4. Click Generate button
5. Copy the generated link
6. Share on social media/WhatsApp/Email

## Example Scenario

### Scenario: Music Festival Promotion
```
Event: Summer Music Fest 2025
Base Ticket Price: ₹2000
Your Commission Rate: 15%

If you get 20 people to buy:
- Total Ticket Sales: 20 × ₹2000 = ₹40,000
- Your Commission: 20 × ₹2000 × 15% = ₹6,000
- Commission Status: Track in Sales tab
```

## Dashboard Tabs Explained

### 📊 Overview Tab
**Shows:**
- Total Earnings (cumulative commission)
- Total Sales (number of tickets)
- Commission Rate (%)
- Active Status
- Referral Code
- Events you're promoting

**Use for:** Quick summary of your performance

### 🔗 Referral Links Tab
**Shows:**
- Event selection dropdown
- Commission rate input
- Generate button
- Available events list

**Use for:** Create new referral links

### 📈 Sales Tab
**Shows:**
- Event name
- Ticket price paid
- Commission earned
- Sale status (pending/completed)
- Date of sale

**Use for:** Track detailed sales history

## Tips for Success

### 1. Choose Popular Events
- Select events with high demand
- Higher traffic = more potential sales

### 2. Set Competitive Rates
- 10-15% is standard
- Higher rates attract more promoters
- Balance between commission and sales volume

### 3. Share Strategically
- Share on relevant social media
- Email to interested groups
- Use WhatsApp/Telegram groups
- Target college communities

### 4. Monitor Performance
- Check Sales tab daily
- Track which events perform best
- Adjust strategy based on data

### 5. Build Relationships
- Create genuine interest in events
- Recommend events you truly like
- Build trust with audience

## Commission Payment (Future Feature)

*Coming Soon:*
- Monthly/weekly automated payouts
- Multiple payment methods (Bank Transfer, UPI, Wallet)
- Tax documentation
- Invoice generation

## FAQ

**Q: Can I change my commission rate?**
A: Yes! Contact admin to update it for new assignments.

**Q: When do I get paid?**
A: Commissions are credited when tickets are marked as paid/completed.

**Q: Can I promote multiple events?**
A: Yes! You can be assigned to multiple events and generate links for each.

**Q: What if a ticket is cancelled?**
A: Commission for cancelled tickets is automatically refunded/reversed.

**Q: Can I share the same link multiple times?**
A: Yes! Share as much as you want. Each ticket purchase through your code earns you commission.

**Q: How do I track sales from a specific event?**
A: Go to Sales tab → Filter by event name (see date column for reference).

**Q: Is there a limit on earnings?**
A: No! Unlimited earning potential based on ticket sales.

**Q: Can I promote without being assigned?**
A: No, you must be assigned to an event by admin first.

## Contact & Support

- **Questions?** Contact admin@convenehub.com
- **Want to be a promoter?** Fill out promoter request form
- **Technical issues?** Check browser console for error details

---

**Start Promoting Today! 🚀**
Share your referral link and start earning commissions!
