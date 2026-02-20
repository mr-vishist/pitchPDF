import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(request) {
    try {
        const { uid } = await request.json();

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return NextResponse.json({ error: 'Razorpay keys not configured' }, { status: 500 });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        // In a real app, you would define this ID in your environment variables
        // and create it once via the Razorpay Dashboard or a script.
        // For this implementation, we'll try to use a fixed Plan ID from env, or create one if missing.
        let planId = process.env.RAZORPAY_PLAN_ID;

        if (!planId) {
            return NextResponse.json({ error: 'Razorpay Plan ID not configured' }, { status: 500 });
        }

        // Create Subscription
        const subscription = await razorpay.subscriptions.create({
            plan_id: planId,
            customer_notify: 1,
            total_count: 120, // 10 years roughly
            notes: {
                userId: uid
            }
        });

        return NextResponse.json({
            success: true,
            subscriptionId: subscription.id,
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error('Razorpay Subscription API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
