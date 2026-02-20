import { db } from '../firebase/firebase.js';
import { doc, getDoc, updateDoc, setDoc, increment, runTransaction, serverTimestamp } from 'firebase/firestore';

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
 * Adds credits to a user with idempotency check.
 * @param {string} uid
 * @param {number} amount
 * @param {string} paymentId
 */
export async function addCreditsWithIdempotency(uid, amount, paymentId) {
    if (!paymentId) {
        console.warn('No paymentId provided for addCreditsWithIdempotency, falling back to addCredits');
        await addCredits(uid, amount);
        return { success: true, processed: false, fallback: true };
    }

    try {
        const result = await runTransaction(db, async (transaction) => {
            const paymentRef = doc(db, 'processed_payments', paymentId);
            const paymentDoc = await transaction.get(paymentRef);

            if (paymentDoc.exists()) {
                return { success: true, processed: true };
            }

            const userRef = doc(db, 'users', uid);

            // Record payment
            transaction.set(paymentRef, {
                uid,
                amount,
                processedAt: serverTimestamp(),
                method: 'addCreditsWithIdempotency'
            });

            // Add credits
            transaction.set(userRef, {
                credits: increment(amount)
            }, { merge: true });

            return { success: true, processed: false };
        });

        return result;
    } catch (error) {
        console.error('Error in addCreditsWithIdempotency:', error);
        throw error;
    }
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
