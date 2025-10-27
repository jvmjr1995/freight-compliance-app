'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

// Create a Context object
const AuthContext = createContext();

// Provide the context to children components
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // loading spinner

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user || null); // Set user to null if signed out
            setLoading(false);
        });

        // Cleanup the subscription when component unmounts
        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading}}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook for accessing auth easily
export function useAuth() {
    return useContext(AuthContext);
}