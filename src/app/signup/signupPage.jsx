'use client'; // Important for Next.js 13+ App Router to enable hooks

// Required imports
import { useState } from 'react'; // React hooks
import { auth, db } from '@/lib/firebase'; // Initialize Firebase with auth and db
import { createUserWithEmailAndPassword } from 'firebase/auth'; // Create user in Auth
import { doc, setDoc} from 'firebase/firestore'; // Create user doc in Firestore
import { useRouter } from 'next/navigation'; // Redirect after signup
import Link from 'next/link';
import { fetchSignInMethodsForEmail } from 'firebase/auth';

export default function SignupPage() {
    // Form fields: capture email, password, company, repName
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [firstName,setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter(); // Used for redirecting after signup


    // Handle form submission
    const handleSignup = async (e) => {
        e.preventDefault(); // Prevent page reload
        setError(''); // Clear previous errors
        setIsSubmitting(true);

        try {

            // Check if email exist
            const methods = await fetchSignInMethodsForEmail(auth, email);
            if (methods.length > 0) {
                setError('An account already exists with this email.');
                setIsSubmitting(false);
                return; // Stop signup early
            }

            // Step 1: Create the user in the Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Step 2: Create a corresponding user profile inside Firestore
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid, // Save UID
                email: email, // Save Email
                companyName: companyName, // New field
                firstName: firstName, // New field
                lastName: lastName, // New field
                role: 'user', // default role is "user"
                profilePictureURL: '', // Place holder for future profile upload
            });

            alert('Account created successfully!');
            setIsSubmitting(false);

            // Step 3: Redirect user to dashboard
            router.push('/dashboard'); // Redirect after signup
        } catch (err) {
            console.error(err);
            setIsSubmitting(false);
            setError(err.message); // Show error to user
        }
    };

    return (
        <div className='min-h-screen flex flex-col items-center justify-center p-6'>
            <h2 className='text-3xl font-bold mb-4'>Sign Up</h2>

            {/* Signup Form */}
            <form onSubmit={handleSignup} className='space-y-4 w-full max-w-md'>

                {/* Email Input */}
                <div>
                    <label className='block mb-1 text-sm font-medium'>Email Address</label>
                    <input
                        className='input-field'
                        placeholder="Enter your email..."
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                {/* Password Input */}
                <div>
                    <label className='block mb-1 text-sm font-medium'>Password</label>
                    <input
                        className='input-field'
                        placeholder='Enter a strong password...'
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                
                {/* Company Name Input */}
                <div>
                    <label className='block mb-1 text-sm font-medium'>Company Name</label>
                    <input
                        className='input-field'
                        placeholder="Enter your company name..."
                        type='text'
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                    />
                </div>

                {/* First Name Input */}
                <div>
                <label className='block mb-1 text-sm font-medium'>First Name</label>
                    <input
                        className='input-field'
                        placeholder="Enter first name..."
                        type='text'
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                    />
                </div>

                {/* Last Name Input */}
                <div>
                <label className='block mb-1 text-sm font-medium'>Last Name</label>
                    <input
                        className='input-field'
                        placeholder="Enter last name..."
                        type='text'
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                    />
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    className={`btn-primary w-full flex items-center justify-center ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <svg
                                className="spinner"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            Creating Account...
                        </>
                    ) : (
                        "Sign Up"
                    )}
                </button>

                <Link 
                    href="/login"
                    className="link-primary"
                >
                    Already have an account? Log in
                </Link>
            </form>

            {/* Error Message */}
            {error && <p className='text-red-600 mt-4'>{error}</p>}
        </div>
    );
}