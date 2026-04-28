# Promoter System Documentation

## Overview
The Promoter System enables event promoters to generate referral links, track ticket sales, and earn commissions on tickets sold through their referrals.

## Database Models

### Promoter Model
Located in `backend/src/models/Promoter.js`

**Fields:**
- `userId` - Reference to User (promoter)
- `referralCode` - Unique code format: `PROMO-{USER_ID_LAST_8_CHARS}`
- `commissionRate` - Commission percentage (default: 0.1 = 10%)
- `totalEarnings` - Total commission earned
- `totalSales` - Total number of tickets sold via referral
- `eventsAssigned` - Array of event IDs the promoter is assigned to
- `salesDetails` - Array of sale transactions with:
  - `ticketId` - Reference to sold ticket
  - `eventId` - Reference to event
  - `buyerId` - Reference to buyer user
  - `ticketPrice` - Original ticket price
  - `commission` - Calculated commission earned
  - `status` - 'completed', 'pending', or 'cancelled'
  - `createdAt` - Sale timestamp
- `isActive` - Boolean indicating promoter status

### Updated Ticket Model
**New Field:**
- `promoterReferralCode` - Tracks which promoter referred this ticket purchase

## API Endpoints

### 1. Create Promoter Profile
**POST** `/api/promoters/create`
- **Auth Required:** Yes
- **Role Required:** promoter
- **Description:** Creates a new promoter profile for the authenticated user
- **Response:** New promoter object with referral code

### 2. Assign Promoter to Event
**POST** `/api/promoters/assign`
- **Auth Required:** Yes
- **Role Required:** admin
- **Body:**
  ```json
  {
    "promoterEmail": "promoter@email.com",
    "eventId": "event_id",
    "commissionRate": 0.15
  }
  ```
- **Response:** Promoter assignment with referral link

### 3. Get Promoter Dashboard
**GET** `/api/promoters/dashboard`
- **Auth Required:** Yes
- **Role Required:** promoter
- **Description:** Gets complete promoter dashboard with stats and recent sales
- **Response:**
  ```json
  {
    "promoter": {
      "name": "referral_code",
      "commissionRate": 0.1,
      "eventsAssigned": [...],
      "totalSales": 15,
      "totalCommission": 450,
      "pendingCommission": 0,
      "isActive": true
    },
    "recentSales": [...]
  }
  ```

### 4. Track Sale with Promoter
**POST** `/api/promoters/track-sale`
- **Auth Required:** Yes
- **Body:**
  ```json
  {
    "ticketId": "ticket_id",
    "promoterReferralCode": "PROMO-XXXXX"
  }
  ```
- **Description:** Manually track a ticket sale to a promoter
- **Response:** Commission details and updated earnings

### 5. Get Promoter Performance
**GET** `/api/promoters/performance/:eventId`
- **Auth Required:** Yes
- **Role Required:** promoter
- **Description:** Get performance stats for specific event
- **Response:** Sales count, total commission, average ticket price, detailed sales list

### 6. Get My Assignments
**GET** `/api/promoters/my-assignments`
- **Auth Required:** Yes
- **Role Required:** promoter
- **Description:** Get promoter's assigned events and stats
- **Response:** Events assigned and promoter commission details

### 7. Get Promoter Sales
**GET** `/api/promoters/:id/sales`
- **Auth Required:** Yes
- **Description:** Get all sales for a specific promoter
- **Response:** Promoter profile and detailed sales history

## Commission Calculation

**Formula:**
```
Commission = Ticket Price × Commission Rate

Example: ₹1000 ticket with 10% rate = ₹100 commission
```

### Commission States
1. **Pending** - Ticket purchased but not yet confirmed as paid
2. **Completed** - Ticket payment confirmed, commission earned
3. **Cancelled** - Ticket cancelled, commission reversed

## Ticket Purchase Flow with Referral

### Step 1: Generate Referral Link
1. Promoter logs in to dashboard
2. Selects event to promote
3. Sets commission rate
4. Receives referral link: `/events/{eventId}?ref={referralCode}`

### Step 2: Buyer Clicks Referral Link
1. Buyer navigates to event with referral code in URL
2. Frontend captures `ref` query parameter
3. Passes `promoterReferralCode` in ticket purchase request

### Step 3: Purchase with Referral
**POST** `/api/tickets/purchase`
```json
{
  "eventId": "event_id",
  "type": "VIP",
  "price": 1500,
  "quantity": 1,
  "attendeeName": "John Doe",
  "attendeeAge": 25,
  "attendeeMobile": "+91XXXXXXXXXX",
  "promoterReferralCode": "PROMO-XXXXX"
}
```

### Step 4: Commission Tracking
1. Backend validates promoter referral code
2. Creates ticket with `promoterReferralCode` field
3. Calculates commission: `price × promoter.commissionRate`
4. Adds to promoter's `salesDetails` array
5. Updates `totalSales` and `totalEarnings`

## Frontend Integration

### PromoterDashboard Component
Located in `frontend/src/pages/PromoterDashboard.jsx`

**Features:**
- **Overview Tab**
  - Total Earnings card
  - Total Sales count
  - Commission Rate display
  - Active status indicator
  - Referral code display with copy button
  - Events assigned list

- **Referral Links Tab**
  - Event selection dropdown
  - Commission rate input
  - Generate referral link button
  - Available events list

- **Sales Tab**
  - Sales history table
  - Event name, ticket price, commission earned
  - Sale status (completed/pending/cancelled)
  - Sale date

### API Calls
- `fetchPromoterAssignments(token)` - Get dashboard data
- `assignPromoterToEvent(data, token)` - Generate referral link
- `fetchEvents()` - Get available events

## Example Usage

### For Promoters:
1. Sign up and request promoter role
2. Admin assigns you to events
3. Generate referral links for each event
4. Share links on social media/networks
5. Monitor earnings in dashboard

### For Event Organizers:
1. Invite promoters to help sell tickets
2. Set commission rates per promoter
3. Track promoter performance in analytics
4. View sales breakdown by referral source

### For Admins:
1. Create promoter accounts
2. Assign promoters to events
3. Set commission rates
4. Monitor total promoter payouts
5. Generate reports on promoter performance

## Commission Payment
*To be implemented in future phases*
- Monthly/weekly payout schedules
- Payment gateway integration (Razorpay)
- Payout history and receipts
- Tax documentation

## Security Considerations

1. **Referral Code Uniqueness** - Each promoter gets unique code, impossible to forge
2. **Commission Rate Validation** - Only admins can set/modify rates
3. **Sale Tracking** - All sales linked to specific promoter and ticket
4. **Fraud Prevention** - Sales can only be tracked for valid tickets
5. **Role-Based Access** - Only promoters can view their own data
