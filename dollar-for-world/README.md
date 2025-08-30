# A Dollar for the World

A beautiful, modern charity donation website where people can make a $1 donation to various causes. Built with real Stripe payment processing and a clean, responsive design.

## 🌟 Features

- **Real Payment Processing**: Integrated with Stripe for secure donations
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Multiple Charities**: Support 6 different causes (hunger, education, healthcare, environment, water, shelter)
- **Instant Receipts**: Donors receive immediate confirmation and printable receipts
- **Live Statistics**: Real-time updates of donation impact
- **Smooth Animations**: Beautiful transitions and hover effects
- **Mobile-First**: Optimized for all screen sizes

## 🚀 Quick Start

1. **Clone or download** this project
2. **Install dependencies**:
   ```bash
   cd dollar-for-world
   npm install
   ```
3. **Set up environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your Stripe keys
   ```
4. **Start the server**:
   ```bash
   npm start
   ```
5. **Open your browser** to `http://localhost:3000`

## 💳 Stripe Setup

1. Create a [Stripe account](https://stripe.com)
2. Get your API keys from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
3. Add them to your `.env` file:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```

## 📁 Project Structure

```
dollar-for-world/
├── index.html          # Main website
├── styles.css          # All styling and animations
├── script.js           # Frontend JavaScript and Stripe integration
├── server.js           # Backend server with payment processing
├── config.js           # Site configuration and settings
├── package.json        # Dependencies
├── env.example         # Environment variables template
├── README.md           # This file
├── SETUP.md            # Detailed setup instructions
└── GOING_LIVE.md       # Guide for deploying live
```

## 🎨 Customization

Edit `config.js` to customize:
- Site information and branding
- Statistics and impact numbers
- Charity information
- Social media links
- Stripe configuration

## 🔧 Development

- **Frontend**: Pure HTML, CSS, and JavaScript
- **Backend**: Node.js with Express
- **Payments**: Stripe.js for secure processing
- **Styling**: Custom CSS with modern design principles
- **Icons**: Font Awesome (free license)

## 📱 Mobile Support

The website is fully responsive and includes:
- Mobile navigation menu
- Touch-friendly buttons
- Optimized layouts for all screen sizes
- Fast loading on mobile networks

## 🛡️ Security

- All payments processed securely through Stripe
- No sensitive data stored locally
- HTTPS ready for production
- Input validation and error handling

## 📊 Analytics Ready

The site is prepared for analytics integration:
- Google Analytics ready
- Conversion tracking setup
- Donation funnel optimization

## 🌍 Going Live

See `GOING_LIVE.md` for a complete guide on:
- Setting up live Stripe keys
- Choosing a hosting platform
- Domain setup
- SSL certificates
- Performance optimization

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## 📞 Support

For support or questions:
- Email: adollarfortheworld.info@gmail.com
- Phone: 1-800-DOLLAR-1

---

**Made with ❤️ for making the world a better place, one dollar at a time.**
