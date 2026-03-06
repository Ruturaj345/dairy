import axios from 'axios';
import { google } from 'googleapis';
import * as admin from 'firebase-admin';

// Define types for better TypeScript support
interface NotificationData {
  [key: string]: string;
}

interface KeyFile {
  [key: string]: any;
}

// Load Firebase auth credentials
const keyFile: KeyFile = require('./office_book-app.json');

/**
 * Function to get the access token using Google Auth
 * @returns {Promise<string>} Access token
 */
async function getAccessTokenLocal(): Promise<string> {
  const auth = new google.auth.GoogleAuth({
    credentials: keyFile,
    scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  });
  const accessToken = await auth.getAccessToken();
  return accessToken as string;
}

/**
 * Function to send push notification to a Firebase token
 * @param {string} firebaseToken - The Firebase token to send notification to
 * @param {string} message - The notification message body
 * @param {string} title - The notification title
 * @param {NotificationData} data - Optional data payload for the notification
 * @returns {Promise<any>} Response data from the notification service
 */
async function sendPushNotification(
  firebaseToken: string, 
  message: string, 
  title: string, 
  data: NotificationData = {}
): Promise<any> {
  try {
    const accessToken = await getAccessTokenLocal();
    
    // Ensure 'data' has a default structure if it is empty
    const defaultData: NotificationData = {
      page: "empty",
    };

    const notification = {
      message: {
        token: firebaseToken,
        notification: {
          title: title,
          body: message,
        },
        // Optional data can be passed in the 'data' field
        data: Object.keys(data).length > 0 ? data : defaultData,
      },
    };

    const response = await axios.post(
      "https://fcm.googleapis.com/v1/projects/office-book-app-9e676/messages:send",
      notification,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error sending notification:", error.message);
    throw error;
  }
}

/**
 * Function to send push notification to a topic
 * @param {string} topic - The topic to send notification to
 * @param {string} message - The notification message body
 * @param {string} title - The notification title
 * @param {NotificationData} data - Optional data payload for the notification
 * @returns {Promise<any>} Response data from the notification service
 */
async function sendTopicNotification(
  topic: string,
  message: string,
  title: string,
  data: NotificationData = {}
): Promise<any> {
  try {
    const accessToken = await getAccessTokenLocal();
    
    // Ensure 'data' has a default structure if it is empty
    const defaultData: NotificationData = {
      page: "empty",
    };

    const notification = {
      message: {
        topic: topic,
        notification: {
          title: title,
          body: message,
        },
        // Optional data can be passed in the 'data' field
        data: Object.keys(data).length > 0 ? data : defaultData,
      },
    };

    const response = await axios.post(
      "https://fcm.googleapis.com/v1/projects/office-book-app-9e676/messages:send",
      notification,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error sending topic notification:", error.message);
    throw error;
  }
}

// import FirebaseTokenModel from "../models/firebase-token.model";

/**
 * Function to retrieve the Firebase token for a user directly from the database
 * @param {string} userId - The user ID to retrieve the token for
 * @param {string} clientId - The client ID to retrieve the token for
 * @returns {Promise<string>} Firebase token for the user
 */
// async function getFirebaseTokenByUserId(userId: string, clientId: string): Promise<string> {
//   try {
//     // Query the database directly using Sequelize
//     const tokenRecord = await FirebaseTokenModel.findOne({
//       where: {
//         userId,
//         client_id: clientId
//       },
//       raw: true
//     });
    
//     // Check if a token was found
//     if (!tokenRecord || !tokenRecord.firebaseToken) {
//       console.error("Firebase Token not found for user:", userId, "and client:", clientId);
//       throw new Error("Firebase Token not found");
//     }
    
//     return tokenRecord.firebaseToken;
//   } catch (error: any) {
//     console.error("Error retrieving Firebase token from database:", error.message);
//     throw error;
//   }
// }

// export default getFirebaseTokenByUserId;
/**
 * Function to subscribe users to a topic
 * @param {string[]} tokens - Array of Firebase tokens to subscribe
 * @param {string} topic - Topic name to subscribe to
 * @returns {Promise<any>} Response from the subscription operation
 */
async function subscribeToTopic(tokens: string[], topic: string): Promise<any> {
  try {
    // Initialize Firebase Admin if not already initialized
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(keyFile)
      });
    }
    
    const response = await admin.messaging().subscribeToTopic(tokens, topic);
    return response;
  } catch (error: any) {
    console.error(`Error subscribing to topic: ${topic}`, error.message);
    throw error;
  }
}

/**
 * Function to unsubscribe users from a topic
 * @param {string[]} tokens - Array of Firebase tokens to unsubscribe
 * @param {string} topic - Topic name to unsubscribe from
 * @returns {Promise<any>} Response from the unsubscription operation
 */
async function unsubscribeFromTopic(tokens: string[], topic: string): Promise<any> {
  try {
    // Initialize Firebase Admin if not already initialized
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(keyFile)
      });
    }
    
    const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);
    return response;
  } catch (error: any) {
    console.error(`Error unsubscribing from topic: ${topic}`, error.message);
    throw error;
  }
}

// Export functions to be used in other files
export {
  // getFirebaseTokenByUserId,
  sendPushNotification,
  sendTopicNotification,
  subscribeToTopic,
  unsubscribeFromTopic
};