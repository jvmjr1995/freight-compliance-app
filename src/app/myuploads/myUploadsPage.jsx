'use client';

import { useEffect, useState } from "react"; // React hooks
import { auth } from "@/lib/firebase"; // Firebase Authentication
import { db } from "@/lib/firebase"; // Firebase Firestore
import { collection, getDocs, query, where } from "firebase/firestore" // Firestore queries
import Link from "next/link"; // For file view links

export default function MyUploadsPage() {
    const [uploads, setUploads] = useState([]); // List of uploads for this user
    const [loading, setLoading] = useState(true); // Loading spinner control
    const [user, setUser] = useState(null); // Current logged-in user

    // Fetch uploads once user is logged in
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged( async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                await fetchUploads(firebaseUser.uid);
            } else {
                setUser(null);
                setUploads([]);
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    // Function to fetch uploads for the logged-in user
    const fetchUploads = async (uid) => {
        try {
            // Query uploads where uid == current user's uid
            const q = query(collection(db, 'uploads'), where('uid', '==', uid));
            const snapshot = await getDocs(q);

            const uploadsData = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(), // Grab all upload fields (docType, status, etc.)
            }));

            setUploads(uploadsData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching uploads:', error);
            setLoading(false);
        }
    };

    if (loading) return <p>Loading your uploads...</p>

    if (!user) {
        return (
            <div className="p-6">
                <h2 className="text-2xl">Please log in to view your uploads.</h2>
                <Link href="/login" className="text-blue-600 underline">Login here</Link>
            </div>
        );
    }

    if (uploads.length === 0) {
        return (
            <div className="p-6">
                <h2 className="text-2xl">No uploads found.</h2>
                <p>Start by uploading a file on the Upload page!</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl mb-6">My Uploads</h1>

            <div className="grip gap-4">
                {uploads.map((upload) => (
                    <div key={upload.id} className="border p-4 rounded shadow">
                        <p><strong>Document Type:</strong> {upload.docType}</p>
                        <p><sstrong>File Name:</sstrong> {upload.fileName}</p>
                        <p><strong>Status:</strong> {upload.status}</p>

                        {/* If document is rejected, show reason */}
                        {upload.status === 'rejected' && (
                            <p className="text-red-600"><strong>Reason:</strong> {upload.rejectionReason || 'No reason provided.'}</p>
                        )}

                        <p><strong>Uploaded At:</strong> {upload.uploadedAt?.toDate().toLocaleString()}</p>

                        {/* Link to view file */}
                        <Link
                            href={upload.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline block mt-2"
                        >
                            View Uploaded File
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}