import { db } from '../firebase/firebase';
import { doc, getDoc, updateDoc, setDoc, increment } from 'firebase/firestore';

const PLAN_DETAILS = {
    pro: {
        name: 'Unlimited Pro',
        amount: 299,
        currency: 'INR',
        interval: 'Monthly'
    },
    free: {
        name: 'Free Plan',
        amount: 0,
        currency: 'INR',
        interval: 'Monthly'
    }
};

/**
 * Checks if a user has access to generate a PDF.
 * @param {string} uid - The user's ID.
 * @returns {Promise<{allowed: boolean, reason: 'subscription' | 'credits' | 'none', credits?: number}>}
 */
export async function getUserEntitlement(uid) {
    if (!uid) return { allowed: false, reason: 'none' };

    try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            return { allowed: false, reason: 'none' };
        }

        const data = userSnap.data();

        // 1. Check Subscription
        if (data.subscriptionStatus === 'active') {
            return { allowed: true, reason: 'subscription' };
        }

        // 2. Check Credits
        if (data.credits > 0) {
            return { allowed: true, reason: 'credits', credits: data.credits };
        }

        return { allowed: false, reason: 'none' };
    } catch (error) {
        console.error('Error checking entitlement:', error);
        return { allowed: false, reason: 'error' };
    }
}

/**
 * Consumes one credit for a user.
 * Should be called ONLY after successful PDF generation initiated.
 * @param {string} uid 
 */
export async function consumeCredit(uid) {
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            credits: increment(-1)
        });
        return true;
    } catch (error) {
        console.error('Error consuming credit:', error);
        return false;
    }
}

/**
 * Adds credits to a user (e.g., after one-time purchase).
 * @param {string} uid 
 * @param {number} amount 
 */
export async function addCredits(uid, amount) {
    const userRef = doc(db, 'users', uid);
    // Use setDoc with merge to ensure document exists
    await setDoc(userRef, {
        credits: increment(amount)
    }, { merge: true });
}

/**
 * Updates subscription status.
 * @param {string} uid 
 * @param {string} status 'active' | 'inactive' | 'past_due'
 */
export async function setSubscriptionStatus(uid, status, subscriptionId = null) {
    const userRef = doc(db, 'users', uid);
    const updateData = {
        subscriptionStatus: status,
        subscriptionPlan: status === 'active' ? 'pro' : 'free'
    };

    if (subscriptionId) {
        updateData.razorpaySubscriptionId = subscriptionId;
    }

    await setDoc(userRef, updateData, { merge: true });
}

/**
 * Retrieves comprehensive billing details for a user.
 * @param {string} uid - The user's ID.
 * @returns {Promise<{
 *   status: 'active' | 'inactive' | 'past_due',
 *   plan: string,
 *   credits: number,
 *   subscriptionId: string | null,
 *   billingCycle: string,
 *   amount: number,
 *   currency: string
 * }>}
 */
export async function getUserBillingDetails(uid) {
    if (!uid) return null;

    try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        const defaultData = {
            status: 'inactive',
            plan: PLAN_DETAILS.free.name,
            credits: 0,
            subscriptionId: null,
            billingCycle: PLAN_DETAILS.free.interval,
            amount: PLAN_DETAILS.free.amount,
            currency: PLAN_DETAILS.free.currency
        };

        if (!userSnap.exists()) {
            return defaultData;
        }

        const data = userSnap.data();
        const planKey = (data.subscriptionStatus === 'active' ? 'pro' : 'free');
        const plan = PLAN_DETAILS[planKey] || PLAN_DETAILS.free;

        return {
            status: data.subscriptionStatus || 'inactive',
            plan: plan.name,
            credits: data.credits || 0,
            subscriptionId: data.razorpaySubscriptionId || null,
            billingCycle: plan.interval,
            amount: plan.amount,
            currency: plan.currency
        };
    } catch (error) {
        console.error('Error fetching billing details:', error);
        throw error;
    }
}
