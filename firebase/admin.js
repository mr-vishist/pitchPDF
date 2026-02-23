import admin from 'firebase-admin';

if (!admin.apps.length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
            admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY))
            });
        } catch (error) {
            console.error('Firebase admin initialization error', error.stack);
        }
    } else {
        admin.initializeApp(); // Use ADC
    }
}

const db = admin.firestore();
const { FieldValue } = admin.firestore;

export { admin, db, FieldValue };
