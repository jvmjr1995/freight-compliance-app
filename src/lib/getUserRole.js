import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// Gets the role of a user by their UID from Firestore
export const getUserRole = async (uid) => {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        if (userDoc.exists()) {
            return userDoc.data().role; //returns "admin", "staff", or "user"
        } else {
            console.warn('No role document found for this user.');
            return null;
        }
    } catch (error) {
        console.error('Error getting user role:', error);
        return null;
    }
};