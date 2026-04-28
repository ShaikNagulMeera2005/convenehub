# ConveneHub Admin Flow

## 🔐 Admin Features

### 1. Platform Monitoring
- **User Analytics**: Total users, breakdown by role
- **Event Analytics**: Total events, tickets, and revenue
- **Attendance Metrics**: Check-in rates and attendance
- **Revenue Tracking**: Total platform revenue

### 2. User Management
- **View All Users**: See all registered users with their roles
- **Update User Roles**: Change user roles between attendee, organizer, promoter, and admin
- **User Details**: Email, campus, and join date
- **User Status**: Monitor user status (active, inactive, deleted)

### 3. Tenant Management
- **Create Tenants**: Set up new campus/tenant organizations
- **Monitor Tenants**: Track events, users, and revenue per tenant
- **Manage Admins**: Add/remove admins for each tenant
- **Tenant Status**: Active, inactive, or suspended

### 4. Event Oversight
- **View All Events**: See all events on the platform
- **Event Details**: Organizer info and ticket tiers
- **Event Analytics**: Revenue and attendance per event

---

## 🚀 Setting Up Admin Access

### Step 1: Create Admin User

Run the admin setup script:

```bash
cd backend
node scripts/createAdmin.js
```

**Output:**
```
✓ Admin user created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Email: admin@convenehub.com
Password: Admin@123456
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 2: Custom Admin Setup (Optional)

Set environment variables in `.env`:

```bash
ADMIN_EMAIL=youradmin@example.com
ADMIN_PASSWORD=YourSecurePassword123
ADMIN_NAME=Your Admin Name
```

Then run the script again:

```bash
node scripts/createAdmin.js
```

### Step 3: Login to Admin Dashboard

1. Go to frontend homepage
2. Click "Login"
3. Enter admin credentials
4. Click "Admin Panel" in navbar
5. Access the admin dashboard

---

## 📊 Admin Dashboard Views

### Overview Tab
- **Key Metrics**: Users, Events, Tickets, Revenue, Attendance Rate
- **User Distribution**: Breakdown by role (attendee, organizer, promoter, admin)

### Users Tab
- **User Table**: Name, Email, Role, Campus, Join Date
- **Edit Roles**: Change user roles directly from the table
- **User Search**: Filter and find specific users

### Tenants Tab
- **Create Tenant**: Add new campus/organization
- **Tenant Cards**: View metrics for each tenant
  - Number of events
  - Number of users
  - Total revenue
  - Number of admins
- **Tenant Status**: Active, Inactive, or Suspended
- **Admin Assignment**: Manage who administers each tenant

---

## 🔧 Admin API Endpoints

### Platform Analytics
```
GET /api/admin/platform/analytics
Headers: Authorization: Bearer <admin_token>
```

Response:
```json
{
  "totalUsers": 150,
  "totalEvents": 25,
  "totalTickets": 500,
  "totalRevenue": 50000,
  "usersByRole": [
    { "_id": "attendee", "count": 120 },
    { "_id": "organizer", "count": 20 },
    { "_id": "promoter", "count": 10 }
  ],
  "attendanceRate": "85.5",
  "checkedInCount": 427
}
```

### User Management
```
GET /api/admin/users                    # Get all users
GET /api/admin/users/:id                # Get user by ID
PUT /api/admin/users/:id                # Update user role/status
DELETE /api/admin/users/:id             # Soft delete user
```

### Tenant Management
```
POST /api/admin/tenants                 # Create new tenant
GET /api/admin/tenants                  # Get all tenants
GET /api/admin/tenants/:id              # Get tenant by ID
PUT /api/admin/tenants/:id              # Update tenant status
POST /api/admin/tenants/:id/admins      # Add admin to tenant
DELETE /api/admin/tenants/:id/admins/:adminId  # Remove admin
GET /api/admin/tenants/:id/analytics    # Get tenant analytics
```

### Event Management
```
GET /api/admin/events                   # Get all events with organizer info
```

---

## 🎯 Common Admin Tasks

### Create a New Tenant
1. Go to Admin Panel
2. Switch to "Tenants" tab
3. Fill in tenant details (Name, Campus, Description)
4. Click "Create Tenant"
5. Tenant appears in the list

### Change User Role
1. Go to Admin Panel
2. Switch to "Users" tab
3. Click "Edit" on the user row
4. Select new role from dropdown
5. Click "Done"

### Promote User to Admin
1. Go to Admin Panel → Users tab
2. Click "Edit" on user
3. Change role to "Admin"
4. User now has access to admin panel

### Monitor Platform Health
1. Go to Admin Panel → Overview tab
2. View real-time metrics
3. Monitor user breakdown by role
4. Track revenue and attendance

---

## 🔒 Security Notes

1. **Change Default Admin Password**: After first login, change the default password
2. **Restrict Admin Access**: Only trusted users should have admin role
3. **Tenant Admins**: Each tenant can have multiple admins for delegation
4. **Audit Trail**: All admin actions should be logged (enhancement for future)
5. **Environment Variables**: Never commit `.env` file with sensitive data

---

## 📈 Admin Workflow

```
Admin Login
    ↓
View Platform Overview (Metrics & Analytics)
    ↓
Manage Users (View, Update Roles, Monitor)
    ↓
Manage Tenants (Create, Monitor, Assign Admins)
    ↓
View Events & Performance
```

---

## ✅ Admin Flow Checklist

- [x] Admin user creation script
- [x] Platform analytics dashboard
- [x] User management interface
- [x] Tenant/campus management
- [x] Role-based access control
- [x] Real-time metrics and analytics
- [ ] Admin audit logs (future)
- [ ] Advanced reporting (future)
- [ ] Bulk user operations (future)
- [ ] Event approval workflow (future)
