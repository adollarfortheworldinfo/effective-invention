// Configuration file for A Dollar for the World
// Update these values to customize your site

const CONFIG = {
    // Site Information
    site: {
        name: "A Dollar for the World",
        tagline: "One Dollar. Infinite Impact.",
        description: "Join thousands of people making a difference with just $1. Your dollar goes directly to verified charities making real change in the world.",
        url: "https://dollar-for-world.vercel.app", // Will be updated after deployment
        email: "adollarfortheworld.info@gmail.com",
        phone: "1-800-DOLLAR-1",
        address: "New York, NY"
    },

    // Statistics (update with real data when going live)
    statistics: {
        totalRaised: 127543,        // Total amount raised in dollars
        totalDonors: 12754,         // Total number of donors
        totalCharities: 47,         // Number of partner charities
        mealsProvided: 2300000,     // Meals provided through hunger relief
        childrenEducated: 45000,    // Children educated with supplies
        livesSaved: 78000,          // Lives saved through healthcare
        treesPlanted: 156000        // Trees planted for environment
    },

    // Stripe Configuration
    stripe: {
        // Test keys (for development)
        testPublishableKey: 'pk_test_51234567890abcdefghijklmnopqrstuvwxyz',
        testSecretKey: 'sk_test_51234567890abcdefghijklmnopqrstuvwxyz',
        
        // Live keys (for production - loaded from environment variables)
        livePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_live_PLACEHOLDER',
        liveSecretKey: process.env.STRIPE_SECRET_KEY || 'sk_live_PLACEHOLDER',
        
        // Environment setting
        environment: 'live' // Changed to 'live' for production
    },

    // Charity Information
    charities: {
        hunger: {
            name: "End Hunger - Food Banks Worldwide",
            description: "Support food banks and nutrition programs worldwide",
            impact: "$1 = 3 meals",
            icon: "fas fa-utensils"
        },
        education: {
            name: "Education for All - School Supplies",
            description: "Provide school supplies and educational resources",
            impact: "$1 = 1 week of school",
            icon: "fas fa-graduation-cap"
        },
        healthcare: {
            name: "Healthcare Access - Medical Supplies",
            description: "Fund medical supplies and healthcare services",
            impact: "$1 = 1 vaccination",
            icon: "fas fa-heartbeat"
        },
        environment: {
            name: "Protect Earth - Environmental Conservation",
            description: "Support environmental conservation and climate action",
            impact: "$1 = 5 trees planted",
            icon: "fas fa-leaf"
        },
        water: {
            name: "Clean Water - Water Access Programs",
            description: "Provide access to clean drinking water",
            impact: "$1 = 1 week of water",
            icon: "fas fa-tint"
        },
        shelter: {
            name: "Safe Shelter - Housing Programs",
            description: "Support housing and emergency shelter programs",
            impact: "$1 = 1 night of shelter",
            icon: "fas fa-home"
        }
    },

    // Social Media Links
    social: {
        facebook: "https://facebook.com/dollarfortheworld",
        twitter: "https://twitter.com/dollarfortheworld",
        instagram: "https://instagram.com/dollarfortheworld",
        linkedin: "https://linkedin.com/company/dollarfortheworld"
    },

    // Legal Information
    legal: {
        privacyPolicy: "https://dollarfortheworld.org/privacy",
        termsOfService: "https://dollarfortheworld.org/terms",
        refundPolicy: "https://dollarfortheworld.org/refunds"
    },

    // Development Settings
    development: {
        debugMode: false,        // Disabled for production
        showTestData: false,     // Disabled for production
        enableAnalytics: true    // Enabled for production
    }
};

// Make CONFIG available globally
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
