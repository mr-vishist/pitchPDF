import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (getApps().length === 0) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
        } catch (error) {
            console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', error);
            // Fallback to default credentials or throw?
            // For now, let's just initialize default, it might fail if no creds, but better than nothing.
            admin.initializeApp();
        }
    } else {
        admin.initializeApp();
    }
}

export const db = admin.firestore();
export { admin };
