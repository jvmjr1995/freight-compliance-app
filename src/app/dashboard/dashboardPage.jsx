'use client'; // This tells Next.js to render this component

// Import React hooks for state and lifecycle management
import { useEffect, useState } from "react"; // React hooks
// Import Firebase Auth & the helper to get user role
// import { auth } from "@/lib/firebase"; // Firebase Auth instance
import { getUserRole } from "@/lib/getUserRole"; // Function to fetch role from Firestore
// import { onAuthStateChanged } from "firebase/auth";
import { useAuth } from "../context/AuthContext"; // Import your global auth
import { useRouter } from "next/navigation";
import Spinner from "../components/Spinner"; // Import Spinner

export default function DashboardPage() {
    // Role of the current user: admin, staff, or user
    const [role, setRole] = useState(null); // Store user role (admin, staff, user)
    const { user, loading } = useAuth(); // Get global user & loading
    const router = useRouter(); // For navigation

    // Run when the component is mounted
    useEffect(() => {
        if (loading) return;

        // Set up an auth state listener (triggers on login/logout)
        if (!user) {
            // No user logged in - force redirect to home page
            router.push('/');
        } else {
            // User is logged in - fetch their role
            fetchUserRole(user.uid);
        }
    }, [user, loading, router]); // Run whenver user or loading changes

    // Fetch user role from Firestore
    const fetchUserRole = async (uid) => {
        try {
            const role = await getUserRole(uid); // Call Firestore helper
            setRole(role); // Save role to state
        } catch (error) {
            console.error('Error fetching user role:', error);
            setRole(null);
        }
    };

    // Show loading state until auth + role is fetched
    if (loading || (user && role === null)) {
        return <Spinner />;
    }

    // If no role found, show access denied message
    if (!role) {
        return <p className="text-center py-10 text-red-600">Access denied. Please log in.</p>
    }
    // Show content based on role
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Dashboard - {role.toUpperCase()}</h1>

            {/* Role-specific messages */}
            {role === 'admin' && <p>You are an admin. Full access granted.</p>}
            {role === 'staff' && <p>You are staff. You can review uploads.</p>}
            {role === 'user' && <p>You can upload and track your documents.</p>}
        </div>
    );
}