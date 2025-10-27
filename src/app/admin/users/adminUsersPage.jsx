'use client'; // 'use client' because this page uses React Hooks (state, effect, events)

import { useState, useEffect } from 'react'; //  React hooks for state management
import { db } from '@/lib/firebase'; // Firebase Firestore instance
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'; // Firestore methods

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]); // List of all users
    const [loading, setLoading] = useState(true); // Loading spinner control

    // Fetch all users from Firestore
    const fetchUsers = async () => {
        try {
            // Grab the entire "users" collection
            const snapshot = await getDocs(collection(db, 'users'));

            // Convert each user document into a simple JS object
            const userData = snapshot.docs.map((doc) => ({
                id: doc.id, // Store Firestore document ID (which is user UID)
                ...doc.data(), // Spread all fields (email, companyName, repName, role)
            }));

            setUsers(userData); // Update local users state
            setLoading(false); // Stop loading spinner
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false); // Stop loadding even if error
        }
    };

    // When page loads for the first time
    useEffect(() => {
        fetchUsers(); // Fetch users once
    }, []);

    // Promote a user to staff
    const promoteToStaff = async (userId) => {
        try {
            // Update the user's "role" field to "staff"
            await updateDoc(doc(db, 'users', userId), {
                role: 'staff',
            });
            alert('User promoted to Staff!'); // Notify Admin
            fetchUsers(); // Refresh list to show new role
        } catch (error) {
            console.error("error promoting user:", error);
        }
    };

    // Promote a user to Admin
    const promotetoAdmin = async (userId) => {
        try {
            // Update the user's "role" to "admin"
            await updateDoc(doc(db, 'users', userId), {
                role: 'admin',
            });
            alert('User promoted to Admin!'); // Notify admin
            fetchUsers(); // Refresh list to show the new role
        } catch (error) {
            console.error('Error promoting user:', error);
        }
    };

    // While loading users
    if (loading) return <p>Loading users...</p>

    // If no users found
    if (users.length === 0) {
        return <p>No users found.</p>
    }

    // Rebder all users
    return (
        <div className='p-6'>
            <h1 className='text-2xl mb-6'>Admin User Management</h1>

            <div className='grid gap-4'>
                {users.map((user) => (
                    <div key={user.id} className='border p-4 rounded shadow'>
                        {/* User Information */}
                        <p><strong>Company:</strong> {user.companyName || 'N/A'}</p>
                        <p><strong>Representative:</strong> {user.repName || 'N/A'}</p>
                        <p><strong>Email:</strong> {user.email || 'N/A'}</p>
                        <p><strong>Current Role:</strong> {user.role || 'N/A'}</p>

                        {/* Action buttons: Promote to Staff or Admin */}
                        <div className='flex gap-4 mt-4'>
                            {/* Only show Promote to Staff if not already staff */}
                            {user.role !== 'staff' && (
                                <button
                                    onClick={() => promoteToStaff(user.id)}
                                    className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'
                                >
                                    Promote to Staff
                                </button>
                            )}
                            {/* Only show Promote to Staff if not already staff */}
                            {user.role !== 'admin' && (
                                <button
                                    onClick={() => promotetoAdmin(user.id)}
                                    className='bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700'
                                >
                                    Promote to Admin
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}