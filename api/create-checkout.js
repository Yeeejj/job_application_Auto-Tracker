import Stripe from 'stripe'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY
  if (!stripeKey) {
    return res.status(500).json({ error: 'Stripe not configured' })
  }

  const stripe = new Stripe(stripeKey)

  try {
    const { userId, email } = req.body

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer_email: email,
      metadata: { userId },
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'JobPilot Pro',
              description: 'Unlimited tracking, AI tailoring, O*NET intelligence',
            },
            unit_amount: 800,
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      success_url: `${req.headers.origin}/settings?upgraded=1`,
      cancel_url: `${req.headers.origin}/settings`,
    })

    return res.status(200).json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return res.status(500).json({ error: 'Failed to create checkout session' })
  }
}
