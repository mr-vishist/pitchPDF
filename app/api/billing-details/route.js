import { NextResponse } from 'next/server';
import { getUserBillingDetails } from '@/services/userService';

export async function POST(request) {
    try {
        // TODO: Implement proper server-side authentication (e.g., verify ID token)
        // Currently relies on client-side UID, similar to existing endpoints.
        const { uid } = await request.json();

        if (!uid) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const billingDetails = await getUserBillingDetails(uid);

        return NextResponse.json(billingDetails);
    } catch (error) {
        console.error('Billing details fetch failed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
