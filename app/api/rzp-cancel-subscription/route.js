import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { setSubscriptionStatus, getUserSubscriptionId } from '@/services/userService';

export async function POST(request) {
    try {
        const { uid } = await request.json();

        if (!uid) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return NextResponse.json({ error: 'Server config error' }, { status: 500 });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        // 1. Get User's Subscription ID
        const subscriptionId = await getUserSubscriptionId(uid);

        if (!subscriptionId) {
            return NextResponse.json({ error: 'No active subscription found' }, { status: 400 });
        }

        // 2. Cancel on Razorpay
        // cancel(subscriptionId, cancelAtCycleEnd)
        // If cancelAtCycleEnd is true, it cancels at end of cycle. If false, immediate.
        // Let's do immediate for now or verify API.

        await razorpay.subscriptions.cancel(subscriptionId);

        // 3. Update Firestore
        await setSubscriptionStatus(uid, 'inactive');

        return NextResponse.json({ success: true, message: 'Subscription cancelled' });

    } catch (error) {
        console.error('Cancellation Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
