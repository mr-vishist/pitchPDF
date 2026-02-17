import admin from 'firebase-admin';

if (!admin.apps.length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
        } catch (error) {
            console.error('Firebase Admin initialization error', error);
            // Fallback to default credentials
            admin.initializeApp();
        }
    } else {
        admin.initializeApp();
    }
}

export const db = admin.firestore();
export const auth = admin.auth();
