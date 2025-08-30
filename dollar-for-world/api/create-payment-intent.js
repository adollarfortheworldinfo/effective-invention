const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { name, email, charity, amount } = req.body;
        
        // Validate required fields
        if (!name || !email || !charity || !amount) {
            return res.status(400).json({ 
                error: 'Missing required fields: name, email, charity, amount' 
            });
        }
        
        // Validate amount (should be $1.00 = 100 cents)
        if (amount !== 100) {
            return res.status(400).json({ 
                error: 'Invalid amount. Only $1.00 donations are accepted.' 
            });
        }
        
        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount,
            currency: 'usd',
            metadata: {
                donor_name: name,
                donor_email: email,
                charity: charity,
                donation_type: 'dollar_for_world'
            },
            description: `$1 donation to ${charity} via A Dollar for the World`,
            automatic_payment_methods: {
                enabled: true,
            },
        });
        
        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
        
    } catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).json({ 
            error: 'Failed to create payment intent',
            details: error.message 
        });
    }
}
