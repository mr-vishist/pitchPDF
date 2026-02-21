import admin from 'firebase-admin';

// Check if admin is imported correctly
// In some ESM interop scenarios, admin might be the default export
const firebaseAdmin = admin.default || admin;

if (!firebaseAdmin.apps.length) {
    try {
        if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
            firebaseAdmin.initializeApp({
                credential: firebaseAdmin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY))
            });
        } else {
            firebaseAdmin.initializeApp();
        }
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
    }
}

export const db = firebaseAdmin.firestore();
export const auth = firebaseAdmin.auth();
export { firebaseAdmin as admin };
