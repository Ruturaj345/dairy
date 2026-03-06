import fp from 'fastify-plugin';
import admin from 'firebase-admin';

async function firebasePlugin(fastify: any) {
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            }),
        });
    }

    fastify.decorate('firebaseAdmin', admin);
}

export default fp(firebasePlugin);
