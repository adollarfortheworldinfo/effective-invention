// Load configuration
let CONFIG = {};
let STRIPE_PUBLISHABLE_KEY = '';

// Load config from external file or use defaults
async function loadConfig() {
    try {
        const response = await fetch('./config.js');
        const configText = await response.text();
        // Extract CONFIG object from the loaded script
        const configMatch = configText.match(/const CONFIG = ({[\s\S]*?});/);
        if (configMatch) {
            CONFIG = eval('(' + configMatch[1] + ')');
        }
    } catch (error) {
        console.warn('Could not load config.js, using defaults');
        // Fallback configuration
        CONFIG = {
            statistics: {
                totalRaised: 0,
                totalDonors: 0,
                totalCharities: 6,
                mealsProvided: 0,
                childrenEducated: 0,
                livesSaved: 0,
                treesPlanted: 0
            },
            stripe: {
                testPublishableKey: 'pk_test_51234567890abcdefghijklmnopqrstuvwxyz',
                environment: 'test'
            }
        };
    }
    
    // Set Stripe key based on environment
    STRIPE_PUBLISHABLE_KEY = CONFIG.stripe.environment === 'live' 
        ? CONFIG.stripe.livePublishableKey 
        : CONFIG.stripe.testPublishableKey;
}

// Initialize Stripe after config is loaded
let stripe;
let elements;

loadConfig().then(() => {
    stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
    elements = stripe.elements();
    initializeStripeElements();
});

function initializeStripeElements() {
    if (!stripe || !elements) return;

    // Create card element
    const cardElement = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
            invalid: {
                color: '#9e2146',
            },
        },
    });

    // Mount the card element
    cardElement.mount('#card-element');

    // Handle real-time validation errors from the card Element
    cardElement.on('change', ({error}) => {
        const displayError = document.getElementById('card-errors');
        if (error) {
            displayError.textContent = error.message;
        } else {
            displayError.textContent = '';
        }
    });
}

// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}));

// Smooth scrolling for navigation links with proper offset
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navbarHeight = 100; // Height of fixed navbar + extra spacing
            let targetPosition = target.offsetTop - navbarHeight;
            
            // Special handling for story section to get past the transition
            if (target.id === 'story') {
                targetPosition = target.offsetTop - navbarHeight + 120; // Minimal offset to just clear transition
            }
            
            // Special handling for charities section to get past the transition
            if (target.id === 'charities') {
                targetPosition = target.offsetTop - navbarHeight + 100; // Extra offset to get past transition
            }
            
            // Special handling for donate section to get past the transition
            if (target.id === 'donate') {
                targetPosition = target.offsetTop - navbarHeight + 100; // Extra offset to get past transition
            }
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Scroll to donate section
function scrollToDonate() {
    const target = document.getElementById('donate');
    const navbarHeight = 100; // Height of fixed navbar + extra spacing
    const targetPosition = target.offsetTop - navbarHeight + 100; // Extra offset to get past transition
    
    window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
    });
}

// Charity selection highlighting
const charityCards = document.querySelectorAll('.charity-card');
const charitySelect = document.getElementById('charitySelect');

charityCards.forEach(card => {
    card.addEventListener('click', () => {
        const category = card.getAttribute('data-category');
        const option = charitySelect.querySelector(`option[value="${category}"]`);
        if (option) {
            charitySelect.value = category;
            highlightSelectedCharity(category);
        }
    });
});

charitySelect.addEventListener('change', () => {
    const selectedCategory = charitySelect.value;
    highlightSelectedCharity(selectedCategory);
});

function highlightSelectedCharity(category) {
    charityCards.forEach(card => {
        card.classList.remove('selected');
        if (card.getAttribute('data-category') === category) {
            card.classList.add('selected');
        }
    });
}

// Add selected class styles
const style = document.createElement('style');
style.textContent = `
    .charity-card.selected {
        border-color: #10b981 !important;
        background: linear-gradient(135deg, #f0fdf4, #dcfce7);
        transform: translateY(-5px);
    }
`;
document.head.appendChild(style);

// Real donation form handling with Stripe
const donationForm = document.getElementById('donationForm');
const receiptModal = document.getElementById('receiptModal');
const submitButton = document.getElementById('submit-button');
const buttonText = document.querySelector('.button-text');
const spinner = document.getElementById('spinner');

donationForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const formData = new FormData(this);
    const donationData = {
        name: formData.get('name'),
        email: formData.get('email'),
        charity: formData.get('charity'),
        amount: 100 // $1.00 in cents
    };
    
    // Disable the submit button and show loading state
    setLoading(true);
    
    try {
        // Create payment intent on your server
        const {clientSecret} = await createPaymentIntent(donationData);
        
        // Confirm the payment with Stripe
        const {error, paymentIntent} = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
                billing_details: {
                    name: donationData.name,
                    email: donationData.email,
                },
            }
        });
        
        if (error) {
            // Show error to customer
            showError(error.message);
            setLoading(false);
        } else {
            // Payment succeeded
            await handleSuccessfulPayment(paymentIntent, donationData);
        }
    } catch (err) {
        console.error('Payment error:', err);
        showError('An error occurred while processing your payment. Please try again.');
        setLoading(false);
    }
});

// Function to create payment intent
async function createPaymentIntent(donationData) {
    try {
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(donationData),
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create payment intent');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error creating payment intent:', error);
        throw error;
    }
}

async function handleSuccessfulPayment(paymentIntent, donationData) {
    // Update donation data with payment information
    const completeDonationData = {
        ...donationData,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        date: new Date().toISOString(),
        id: generateDonationId()
    };
    
    // Store donation data
    localStorage.setItem('lastDonation', JSON.stringify(completeDonationData));
    
    // Show receipt
    showReceipt(completeDonationData);
    
    // Update stats
    updateStats();
    
    // Show success message
    showSuccessMessage();
    
    // Reset form
    donationForm.reset();
    charityCards.forEach(card => card.classList.remove('selected'));
    
    setLoading(false);
}

function setLoading(loading) {
    submitButton.disabled = loading;
    if (loading) {
        buttonText.textContent = 'Processing...';
        spinner.classList.remove('hidden');
    } else {
        buttonText.textContent = 'Donate $1.00';
        spinner.classList.add('hidden');
    }
}

function generateDonationId() {
    return 'DFW-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

function showReceipt(donationData) {
    const charityNames = {
        'hunger': 'End Hunger - Food Banks Worldwide',
        'education': 'Education for All - School Supplies',
        'healthcare': 'Healthcare Access - Medical Supplies',
        'environment': 'Protect Earth - Environmental Conservation',
        'water': 'Clean Water - Water Access Programs',
        'shelter': 'Safe Shelter - Housing Programs'
    };
    
    document.getElementById('receiptId').textContent = donationData.id;
    document.getElementById('receiptDate').textContent = new Date(donationData.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('receiptName').textContent = donationData.name;
    document.getElementById('receiptCharity').textContent = charityNames[donationData.charity] || donationData.charity;
    
    receiptModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeReceipt() {
    receiptModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function printReceipt() {
    const receiptContent = document.querySelector('.receipt-content');
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <html>
            <head>
                <title>Donation Receipt - A Dollar for the World</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .receipt-header { background: #10b981; color: white; padding: 20px; text-align: center; margin-bottom: 20px; }
                    .receipt-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                    .receipt-footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; }
                </style>
            </head>
            <body>
                <div class="receipt-header">
                    <h1>A Dollar for the World</h1>
                    <h2>Donation Receipt</h2>
                </div>
                ${receiptContent.innerHTML}
                <div class="receipt-footer">
                    <p>Thank you for making a difference!</p>
                    <p>Visit us at www.dollarfortheworld.org</p>
                </div>
            </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

function updateStats() {
    // Animate the stats numbers
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const currentValue = parseInt(stat.textContent.replace(/[^0-9]/g, ''));
        const newValue = currentValue + 1;
        
        // Animate the number change
        animateNumber(stat, currentValue, newValue);
    });
}

function animateNumber(element, start, end, isCurrency = false) {
    const duration = 1000;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        const formatted = formatNumber(current, isCurrency);
        
        element.textContent = formatted;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

function formatNumber(num, isCurrency = false) {
    const prefix = isCurrency ? '$' : '';
    
    if (num >= 1000000) {
        return prefix + (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return prefix + (num / 1000).toFixed(1) + 'K';
    }
    return prefix + num.toLocaleString();
}

function showSuccessMessage() {
    // Create success notification
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>Thank you! Your $1 donation has been processed successfully.</span>
        </div>
    `;
    
    // Add notification styles
    const notificationStyle = document.createElement('style');
    notificationStyle.textContent = `
        .success-notification {
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
            z-index: 3000;
            animation: slideInRight 0.5s ease;
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        
        .notification-content i {
            font-size: 1.5rem;
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(notificationStyle);
    
    document.body.appendChild(notification);
    
    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.5s ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(notificationStyle);
        }, 500);
    }, 5000);
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    if (event.target === receiptModal) {
        closeReceipt();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && receiptModal.style.display === 'block') {
        closeReceipt();
    }
});

// Form validation
function validateForm() {
    const name = document.getElementById('donorName').value.trim();
    const email = document.getElementById('donorEmail').value.trim();
    const charity = document.getElementById('charitySelect').value;
    
    if (!name) {
        showError('Please enter your name');
        return false;
    }
    
    if (!email || !isValidEmail(email)) {
        showError('Please enter a valid email address');
        return false;
    }
    
    if (!charity) {
        showError('Please select a charity');
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(message) {
    // Remove existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    
    const errorStyle = document.createElement('style');
    errorStyle.textContent = `
        .error-message {
            background: #fef2f2;
            color: #dc2626;
            padding: 1rem;
            border-radius: 10px;
            border-left: 4px solid #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        
        .error-message i {
            font-size: 1.2rem;
        }
    `;
    document.head.appendChild(errorStyle);
    
    const form = document.getElementById('donationForm');
    form.insertBefore(errorDiv, form.firstChild);
    
    // Remove error after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
            document.head.removeChild(errorStyle);
        }
    }, 5000);
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Statistics will be loaded from CONFIG object

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth transitions to all elements
    const allElements = document.querySelectorAll('*');
    allElements.forEach(el => {
        el.style.transition = 'all 0.3s ease';
    });
    
    // Initialize stats animation with real data
    initializeStats();
    
    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.charity-card, .impact-card, .highlight');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

function initializeStats() {
    // Wait for CONFIG to be loaded
    if (!CONFIG.statistics) {
        setTimeout(initializeStats, 100);
        return;
    }
    
    // Update hero stats
    const heroStats = document.querySelectorAll('.hero .stat-number');
    const heroValues = [
        CONFIG.statistics.totalRaised, 
        CONFIG.statistics.totalDonors, 
        CONFIG.statistics.totalCharities
    ];
    
    heroStats.forEach((stat, index) => {
        const value = heroValues[index];
        stat.setAttribute('data-end', value);
        stat.textContent = index === 0 ? '$0' : '0';
        
        setTimeout(() => {
            animateNumber(stat, 0, value, index === 0);
        }, 1000 + (index * 200));
    });
    
    // Update impact stats
    const impactStats = document.querySelectorAll('.impact-section .impact-number');
    const impactValues = [
        CONFIG.statistics.mealsProvided,
        CONFIG.statistics.childrenEducated,
        CONFIG.statistics.livesSaved,
        CONFIG.statistics.treesPlanted
    ];
    
    impactStats.forEach((stat, index) => {
        const value = impactValues[index];
        stat.setAttribute('data-end', value);
        stat.textContent = '0';
        
        setTimeout(() => {
            animateNumber(stat, 0, value);
        }, 2000 + (index * 300));
    });
}

// Add hover effects to charity cards
charityCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', () => {
        if (!card.classList.contains('selected')) {
            card.style.transform = 'translateY(0) scale(1)';
        }
    });
});

// Add loading state to CTA button
document.querySelector('.cta-button').addEventListener('click', function() {
    const originalText = this.innerHTML;
    this.innerHTML = '<div class="loading"></div> Redirecting...';
    this.disabled = true;
    
    setTimeout(() => {
        this.innerHTML = originalText;
        this.disabled = false;
        scrollToDonate();
    }, 1000);
});

// Clean motion effects without gradient
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const storySection = document.querySelector('.story-section');
    const heroHeight = hero ? hero.offsetHeight : 0;
    
    // Calculate scroll progress through hero section
    const scrollProgress = Math.min(scrolled / heroHeight, 1);
    
    // Subtle parallax motion for hero section
    if (hero) {
        const parallaxOffset = scrolled * 0.3;
        const opacity = Math.max(0.3, 1 - scrollProgress * 0.7);
        
        // Apply motion to the hero section
        hero.style.transform = `translateY(${parallaxOffset * 0.1}px)`;
        hero.style.opacity = opacity;
    }
    
    // Story section entrance effect
    if (storySection && scrolled > heroHeight * 0.7) {
        const storyProgress = Math.min((scrolled - heroHeight * 0.7) / (heroHeight * 0.3), 1);
        storySection.style.transform = `translateY(${(1 - storyProgress) * 30}px)`;
        storySection.style.opacity = Math.max(0.7, storyProgress);
    }
});
