'use client';
// Enables client-side rendering in Next.js App Router

import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth'; // Firebase login function
import { auth } from '@/lib/firebase'; // Your Firebase config instance
import { useRouter } from 'next/navigation'; // For programmatic navigation
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function LoginPage() {
    // React state hooks to manage input fields and error messages
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [errorField, setErrorField] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter(); // Hook for navigation after login

    // Auto-hide error after 5 seconds
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError(''); // Clear error after 5 seconds
                setErrorField(null); // Clear highlighted input field
                toast.dismiss(); // Cleanly dismiss toast popup
            }, 5000);
            return () => clearTimeout(timer); // Clear timer if component unmounts early
        }
    }, [error]); // Only run this effect when 'error' changes

    //Function to handle login when button is clicked
    const handleLogin = async (e) =>  {
        e.preventDefault();
        setError('');
        setErrorField(null);
        setIsSubmitting(true); // Start spinner

        // If both fields are empty
        if (!email && !password) {
            toast.error('Please fill in both email and password.');
            //setError('Please fill in both email and password.');
            setErrorField('both'); // NEW
            setIsSubmitting(false); // Stop spinner
            return;
        }

        // Custom Email Validation (before calling Firebase)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address.');
            //setError('Please enter a valid email address.');
            setErrorField('email'); // Highlight email field
            setIsSubmitting(false); // Stop spinner
            return; // Stop here if invalid
        }

        // If password is missing
        if (!password) {
            toast.error('Please enter your password.');
            //setError('Please enter your password.');
            setErrorField('password');
            setIsSubmitting(false); // Stop spinner
            return;
        }

        // If password is too short
        if (password.length < 6) {
            toast.error('Password must be at least 6 characters.');
            //setError('Password must be at least 6 characters.');
            setErrorField('password'); // Highlight password field
            setIsSubmitting(false); // Stop spinner
            return; // Stop here if invalid
        }

        try {
            // Firebase login using email and password
            await signInWithEmailAndPassword(auth, email, password);
            toast.success('Logged in successfully!'); // For now, just alert success
            setIsSubmitting(false); // Stop spinner after success

            // Immediately redrect user to Dashboard after login
            router.push('/dashboard');
        } catch (err) {
            // If login fails, show error message
            console.error('Login Error:', err);
            setIsSubmitting(false); // Stop spinner even if failed
            
            if (err.code === 'auth/user-not-found') {
                toast.error('No account found with this email.');
                //setError('No account found with this email.');
                setErrorField('email'); // Highlight email field
              } else if (err.code === 'auth/wrong-password') {
                toast.error('Incorrect password. Please try again.');
                //setError('Incorrect password. Please try again.');
                setErrorField('password'); // Highlight password field
              } else if (err.code === 'auth/invalid-email') {
                toast.error('Invalid email format.');
                //setError('Invalid email format.');
                setErrorField('email');
              } else {
                toast.error('Login failed. Please try again.');
                //setError('Login failed. Please try again.');
                setErrorField(null); // Generic issue, highlight nothing
              }
        }
    };

    // UI elements
    return (
        <div className='min-h-screen flex flex-col items-center justify-center p-6'>
            <h1 className='text-2xl font-bold mb-6'>Login</h1>

            {/* Login Form */}
            <form onSubmit={handleLogin} className='space-y-4 w-full max-w-md'>
                {/* Email Input */}
                <div>
                    <label className="block mb-1 text-sm font-medium">Email Address</label>
                    <input
                        className={`input-field ${['email', 'both'].includes(errorField) ? 'input-error' : ''}`}
                        placeholder='Enter your email...'
                        type='text'
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorField === 'email' || errorField === 'both') setErrorField(null); // Reset red when user fixes
                        }}
                    />
                </div>

                {/* Password Input */}
                <div>
                    <label className="block mb-1 text-sm font-medium">Password</label>
                    <input
                        className={`input-field ${['password', 'both'].includes(errorField) ? 'input-error' : ''}`}
                        placeholder='Enter your password...'
                        type='password'
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorField === 'password' || errorField === 'both') setErrorField(null); // Reset red when user fixes
                        }}
                    />
                </div>

                {/* Login Button */}
                <button
                    type='submit'
                    className={`btn-primary w-full flex items-center justify-center ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <svg
                                className='spinner'
                                xmlns='http://www.w3.org/2000/svg'
                                fill='none'
                                viewBox='0 0 24 24'
                            >
                                <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            Logging in...
                        </>
                    ) : (
                        "Log In"
                    )}
                </button>
                
            </form>

            {/* Link to Signup Page */}
            <p className='mt-4 text-sm'>
                Don't have an account yet?
            <Link 
                href="/signup"
                className="link-primary"
            >
                Sign Up
            </Link>
            </p>

            {/* Error Message (auto-hides after 5 sec) */}
            {error && <p className='text-red-600 mt-4'>{error}</p>}
        </div>
    );
}