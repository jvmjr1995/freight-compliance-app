'use client'; // This tells Next.js this component runs on the client side

import { useEffect, useState } from "react"; // React hooks
import { auth } from "@/lib/firebase"; // Firebase Auth instance
import { onAuthStateChanged, signOut } from "firebase/auth"; // Functions to track login/logout
import Link from "next/link"; // Used to link other pages to Next.js
import { getUserRole } from "@/lib/getUserRole"; // Helper to fetch role from Firestore

export default function Navbar() {
    const [user, setUser] = useState(null); // Tracks current logged-in user
    const [role, setRole] = useState(null); // Current user's role

    // On load, subscribe to authentication state changes
    useEffect(() => {
        // Watch authentication state
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser); // Save user

                // Fetch user's role from Firestone
                const fetchedRole = await getUserRole(firebaseUser.uid);
                setRole(fetchedRole);
            } else {
                setUser(null);
                setRole(null);
            }
        });
            return () => unsubscribe;
    }, []);

    // Called when user clicks logout
    const handleLogout = async () => {
        await signOut(auth); // Sign out of Firebase Auth
        alert('Logged out!'); // Show a quick alert
        setUser(null);
        setRole(null);
    };

    return (
        <nav className="bg-gray-800 text-white px-4 py-3 flex justify-between">
            {/* Left: Site Name */}
            <div>
                <Link href="/" className="text-xl font-bold">Freight Compliance Portal</Link>
            </div>

            {/* Right: Links */}
            <div className="flex gap-4">
                {/* Always show Upload page if logged in */}
                {user && (
                    <Link href="/upload" className="hover:underline">Upload</Link>
                )}

            {/* Admin/Staff-only links */}
            {user && (role === 'admin' || role === 'staff') && (
                <>
                    <Link href="/admin/review" className="hover:underline">Review Uploads</Link>
                    {/* Only Admins should manage users */}
                    {role === 'admin' && (
                        <Link href="/admin/users" className="hover:underline">Manage Users</Link>
                    )}
                </>
            )}

            {/* Always show Dashboard if logged in */}
            {user && (
                <Link href="/dashboard" className="hover:underline">Dashboard</Link>
            )}

            {/* Auth Links */}
            {!user && (
                <>
                    <Link href="/login" className="hover:underline">Log in</Link>
                    <Link href="/signup" className="hover:underline">Sign up</Link>
                </>
            )}

            {/* Logout button if logged in */}
            {user && (
                <button onClick={handleLogout} className="hover:underline">Logout</button>
            )}
            </div>
        </nav>
    );
}