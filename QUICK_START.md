# 🚀 QUICK START GUIDE - Authentication System

## What's New?

Your JobFlow Dashboard now has a complete authentication system with:
- ✅ Secure login/logout
- ✅ User accounts with different permission levels
- ✅ Master account for full admin control
- ✅ Individual API key management
- ✅ User management interface

---

## 🎯 First Time Setup (Takes 2 minutes)

### Step 1: Run the Application
```bash
npm install
npm run dev
```

### Step 2: Create Master Account
You'll see a setup screen. Fill in:
- **Name**: Your full name
- **Email**: Your email (used for login)
- **Password**: Minimum 6 characters
- **API Key**: (Optional) Add your MailerLite API key now or later

Click "Create Master Account & Get Started"

### Step 3: Login
Use the email and password you just created to login.

**That's it! You're ready to go! 🎉**

---

## 👥 User Roles Explained

### 🟣 Master Account (You)
- Full control of everything
- Can create Admin and User accounts
- Can manage all settings
- Can't be deleted

### 🔵 Admin Account
- Can create and manage regular users
- Full access to leads and features
- Can manage settings
- Good for managers/supervisors

### ⚪ User Account
- Can view and manage leads
- Limited settings access
- Cannot manage other users
- Good for sales staff/employees

---

## 🔧 Common Tasks

### Adding a New Team Member

1. Click ⚙️ Settings (top right)
2. Click "👥 Manage Users"
3. Click "+ Add User"
4. Fill in their info:
   - Name: John Doe
   - Email: john@company.com
   - Password: (they'll use this to login)
   - Role: Choose User (or Admin if they need it)
   - API Key: (optional, for their personal access)
5. Click "Create User"
6. Give them their email and password to login!

### Changing Someone's Password

1. Go to Settings → Manage Users
2. Click "Edit" next to their name
3. Enter a new password
4. Click "Save Changes"
5. Tell them the new password

### Setting Up MailerLite

**Option A: System-Wide (Shared by everyone)**
1. Go to Settings ⚙️
2. Enter "MailerLite API Key"
3. Fill in Group IDs
4. Click "🔌 Test Connection"
5. Click "✓ Save Settings"

**Option B: Per-User (Individual access)**
1. Go to Settings → Manage Users
2. Edit each user
3. Add their individual API key
4. Save

---

## 🔐 Security Tips

✅ **DO:**
- Use strong passwords
- Give users only the access they need
- Keep your master account info private
- Use individual API keys when possible

❌ **DON'T:**
- Share your master account password
- Give everyone admin access
- Leave accounts active for ex-employees
- Use simple passwords like "123456"

---

## 🆘 Help! I Forgot My Password

**If you're a regular user:**
Ask your admin/master account holder to reset your password in User Management.

**If you're the master account:**
Unfortunately, you'll need to reset the application:
1. Press F12 (opens developer console)
2. Type: `localStorage.clear()`
3. Press Enter
4. Refresh the page
5. Go through setup again

⚠️ **Warning**: This deletes ALL data (users, settings, etc.)

---

## 📊 Quick Reference

### Login Screen
- Enter email + password → Access app
- No login? Contact your admin

### Settings Menu (⚙️)
- Shows your account info
- Master/Admin: See "Manage Users" button
- Configure API keys
- Logout button at bottom

### User Management
- View all users
- Add new users
- Edit user details
- Delete users (except yourself)

---

## 💡 Pro Tips

1. **Start Simple**: Create master account → Add 1-2 users → Test everything
2. **Test Login**: After creating a user, logout and test their credentials
3. **Bookmark**: Save the login page URL for easy access
4. **Mobile Friendly**: Everything works great on phones/tablets
5. **Regular Cleanup**: Remove old/inactive user accounts

---

## 🐛 Troubleshooting

**Can't see login screen?**
- Make sure you completed initial setup
- Try refreshing the page

**Login not working?**
- Check caps lock is off
- Verify email is correct
- Try typing password slowly

**Don't see "Manage Users" button?**
- Only Master and Admin accounts can see this
- Check your role in Settings

**Changes not saving?**
- Make sure to click "Save" buttons
- Check for error messages
- Refresh and try again

---

## 📞 Need More Help?

Check out `AUTHENTICATION_README.md` for detailed documentation!

---

**Ready to go? Start by running `npm run dev` and creating your master account!** 🚀
