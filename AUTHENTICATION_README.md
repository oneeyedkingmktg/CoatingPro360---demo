# JobFlow Dashboard - Authentication System

## 🔐 Authentication & User Management

This application now includes a comprehensive authentication system with user accounts, role-based access control, and secure API key management.

## 📋 Features

### Authentication
- ✅ Secure login/logout system
- ✅ Password-protected accounts
- ✅ Session management with localStorage
- ✅ Initial setup wizard for first-time use

### User Roles
1. **Master Account** - Full administrative access
   - Create/edit/delete all users
   - Manage all settings
   - Full application access
   
2. **Admin Account** - Administrative privileges
   - Create/edit/delete regular users
   - Manage settings
   - Full application access
   
3. **User Account** - Standard access
   - View and manage leads
   - Limited settings access
   - Cannot manage other users

### Security Features
- 🔒 Password-protected accounts
- 🔑 Secure API key storage per user
- 👥 Role-based access control
- 🚪 Session management with logout
- 🛡️ Email validation and duplicate prevention

## 🚀 Getting Started

### First Time Setup

1. **Launch the Application**
   ```bash
   npm run dev
   ```

2. **Initial Setup Screen**
   - On first launch, you'll see the Initial Setup screen
   - Create your Master Account:
     - Enter your full name
     - Provide an email address
     - Set a secure password (minimum 6 characters)
     - Optionally add your MailerLite API key
   - Click "Create Master Account & Get Started"

3. **Login**
   - After setup, you'll be directed to the login screen
   - Use your master account credentials to login

### Managing Users (Master/Admin Only)

1. **Access User Management**
   - Click the ⚙️ Settings icon in the top right
   - Click "👥 Manage Users" button

2. **Add New Users**
   - Click "+ Add User"
   - Fill in user details:
     - Name (required)
     - Email (required)
     - Password (required)
     - Role (user/admin/master)
     - MailerLite API Key (optional)
   - Click "Create User"

3. **Edit Users**
   - Click "Edit" next to any user
   - Update their information
   - Change password (leave blank to keep current)
   - Update role (Master accounts only)
   - Save changes

4. **Delete Users**
   - Click "Delete" next to any user
   - Confirm deletion
   - Note: You cannot delete yourself

### API Key Management

#### Option 1: User-Level API Keys
- Each user can have their own MailerLite API key
- Set during user creation or in user edit modal
- Provides individual access control

#### Option 2: System-Wide API Key
- Configure in Settings → MailerLite API Key
- Shared across all users
- Easier for small teams

## 🔧 Settings Access

### All Users
- View their profile information
- Configure MailerLite API key
- Configure Group IDs
- Test API connection
- Logout

### Admin/Master Only
- Access User Management
- Create/edit/delete users
- Manage roles and permissions

## 🗂️ Data Storage

All data is stored locally in browser localStorage:
- `users` - User account information
- `currentUser` - Active session data
- `setupComplete` - Initial setup flag
- `ml_apiKey` - MailerLite API key
- `ml_groups` - MailerLite group IDs

## 🔄 Login Flow

```
┌─────────────────────────┐
│   Application Start     │
└──────────┬──────────────┘
           │
           ▼
    ┌──────────────┐
    │  Setup Done? │
    └──────┬───────┘
           │
     ┌─────┴─────┐
     │           │
     No         Yes
     │           │
     ▼           ▼
┌────────────┐  ┌──────────┐
│   Setup    │  │  Login   │
│  Wizard    │  │  Screen  │
└─────┬──────┘  └────┬─────┘
      │              │
      └──────┬───────┘
             │
             ▼
      ┌──────────────┐
      │ Authenticated?│
      └──────┬───────┘
             │
             Yes
             │
             ▼
      ┌──────────────┐
      │ Main App     │
      │ (LeadsHome)  │
      └──────────────┘
```

## 🎯 Best Practices

1. **Master Account**
   - Create only ONE master account initially
   - Keep credentials secure
   - Use for administrative tasks only

2. **API Keys**
   - Store securely in password field
   - Test connection after setup
   - Consider user-level keys for better security

3. **User Management**
   - Assign appropriate roles
   - Regular users don't need admin access
   - Remove inactive users regularly

4. **Passwords**
   - Use strong passwords (6+ characters minimum)
   - Don't share passwords
   - Change passwords periodically

## 🔓 Reset Instructions

To completely reset the application (⚠️ WARNING: Deletes all data):

1. Open browser developer console (F12)
2. Run:
   ```javascript
   localStorage.clear()
   ```
3. Refresh the page
4. You'll see the Initial Setup screen again

## 📱 Mobile-First Design

All authentication screens are optimized for mobile:
- Touch-friendly buttons (44px minimum)
- Responsive layouts
- Clear error messages
- Easy navigation

## 🆘 Troubleshooting

### Can't Login
- Verify email and password are correct
- Check for typos
- Ensure caps lock is off

### Forgot Password
- Currently no password reset feature
- Master account can edit user passwords in User Management
- Or clear localStorage to reset (loses all data)

### Lost Master Account
- If you lose master account access, you'll need to reset the application
- Clear localStorage and start fresh with Initial Setup

## 🔮 Future Enhancements

Potential additions:
- Password reset via email
- Two-factor authentication (2FA)
- Password strength requirements
- Session timeout
- Activity logging
- Email notifications
- Cloud-based backend storage

## 📄 License

MIT License - See LICENSE file for details
