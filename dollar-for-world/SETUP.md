# Setup Guide - A Dollar for the World

This guide will help you set up the "A Dollar for the World" website on your local machine for development and testing.

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **A code editor** (VS Code, Sublime Text, etc.)
- **A Stripe account** (free) - [Sign up here](https://stripe.com)

## 🚀 Step-by-Step Setup

### 1. Download the Project

If you haven't already, download or clone the project files to your computer.

### 2. Open Terminal/Command Prompt

Navigate to the project folder:
```bash
cd /path/to/dollar-for-world
```

### 3. Install Dependencies

Install all required packages:
```bash
npm install
```

This will install:
- Express.js (web server)
- Stripe (payment processing)
- CORS (cross-origin requests)
- dotenv (environment variables)

### 4. Set Up Environment Variables

Copy the example environment file:
```bash
cp env.example .env
```

Open the `.env` file in your code editor and add your Stripe keys:

```env
# Get these from https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_your_test_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key_here

PORT=3000
NODE_ENV=development
```

### 5. Get Your Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign in or create a free account
3. Go to **Developers** → **API Keys**
4. Copy your **Publishable key** and **Secret key** (test mode)
5. Paste them into your `.env` file

### 6. Start the Server

Run the development server:
```bash
npm start
```

You should see:
```
🚀 A Dollar for the World server running on port 3000
📱 Local: http://localhost:3000
🌍 Environment: development
💳 Stripe Mode: Configured
```

### 7. Open Your Website

Open your web browser and go to:
```
http://localhost:3000
```

## 🧪 Testing Payments

### Test Card Numbers

Use these Stripe test card numbers to test payments:

- **Successful payment**: `4242 4242 4242 4242`
- **Declined payment**: `4000 0000 0000 0002`
- **Requires authentication**: `4000 0025 0000 3155`

Use any future expiry date and any 3-digit CVC.

### Test the Full Flow

1. Fill out the donation form
2. Select a charity
3. Enter test card details
4. Click "Donate $1.00"
5. Check that you receive a receipt

## 🔧 Development Tips

### Auto-Restart (Optional)

For development, you can use nodemon to automatically restart the server when you make changes:

```bash
npm install -g nodemon
npm run dev
```

### File Structure

```
dollar-for-world/
├── index.html          # Main website
├── styles.css          # Styling and animations
├── script.js           # Frontend JavaScript
├── server.js           # Backend server
├── config.js           # Site configuration
├── package.json        # Dependencies
├── .env               # Your environment variables (create this)
└── env.example        # Template for .env
```

### Making Changes

- **HTML**: Edit `index.html` for structure
- **Styling**: Edit `styles.css` for appearance
- **Functionality**: Edit `script.js` for behavior
- **Backend**: Edit `server.js` for server logic
- **Configuration**: Edit `config.js` for site settings

## 🐛 Troubleshooting

### Common Issues

**"Cannot find module" errors:**
```bash
npm install
```

**"Stripe key not configured" error:**
- Check your `.env` file exists
- Verify your Stripe keys are correct
- Make sure there are no extra spaces

**Port already in use:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Website not loading:**
- Check the terminal for error messages
- Make sure you're going to `http://localhost:3000`
- Try refreshing the page

### Getting Help

If you're stuck:
1. Check the terminal for error messages
2. Verify all files are in the correct location
3. Make sure Node.js is installed correctly
4. Check that your Stripe keys are valid

## 📱 Mobile Testing

Test on mobile devices:
1. Find your computer's IP address
2. Use `http://YOUR_IP:3000` on your phone
3. Make sure your phone is on the same WiFi network

## 🔄 Next Steps

Once everything is working:

1. **Customize the site** by editing `config.js`
2. **Test all features** thoroughly
3. **Read GOING_LIVE.md** when ready to deploy
4. **Set up live Stripe keys** for production

## 📞 Support

If you need help:
- Check the error messages in your terminal
- Verify your Stripe dashboard shows test transactions
- Make sure all files are properly saved

---

**You're all set! Your local development environment is ready. 🎉**
