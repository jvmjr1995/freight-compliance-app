'use client'; // This tells Next.js to render this component

import { useEffect, useState } from "react";
import { auth, db, storage } from "@/lib/firebase";
import { getUserRole } from "@/lib/getUserRole";
import { onAuthStateChanged } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function UploadPage() {
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const [docType, setDocType] = useState('BoL'); // New: Default document

    // Check user login + role on page load
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userRole = await getUserRole(user.uid);
                setRole(userRole);
            } else {
                setRole(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Block if still loading
    if (loading) return <p>Loading...</p>

    // Block access if not staff or user
    if (!['staff', 'user'].includes(role)) {
        return <p>Access denied. You must be logged in as staff or user to upload.</p>
    }

    //Handle file submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if(!file) {
            setMessage('Please select a file first.');
            return;
        }

        const user = auth.currentUser;
        if (!user) {
            setMessage('User not authenticated.');
            return;
        }

        try {
            const filePath = `uploads/${user.uid}/${Date.now()}_${file.name}`; // Back ticks not single quotes
            const fileRef = ref(storage, filePath);

            // Upload the file to Firebase Storage
            await uploadBytes(fileRef, file);

            // Get the public download URL
            const downloadURL = await getDownloadURL(fileRef);

            // Save metadata in Firestore
            const uploadDocRef = doc(db, 'uploads', `${user.uid}_${Date.now()}`); // Back ticks not single quotes
            await setDoc(uploadDocRef, {
                uid: user.uid,
                fileName: file.name,
                fileUrl: downloadURL,
                uploadAt: serverTimestamp(),
                status: 'pending',
                docType: docType, // Save document type
            });

            setMessage('✅ Upload successful!');
            setFile(null); // Reset file input
            setDocType('BoL'); // Reset docType

        } catch (err) {
            console.error(err);
            setMessage('❌ Upload failed.');
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl mb-4">Upload Freight/Compliance Document</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Select Document Type */}
                <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="border p-2 block"
                >
                    <option value="BoL">Bill of Lading</option>
                    <option value="SDS">Saftey Data Sheet (SDS)</option>
                    <option value="DG Declaration">Dangerous Goods Declaration</option>
                    <option value="Packing List">Packing List</option>
                    <option value="Customs Invoice">Customs Invoice</option>
                    <option value="Certificate of Origin">Cerificate of Origin</option>
                    <option value="Hazmat Shipping Papers">Hazmat Shipping Papers</option>
                </select>

                {/* File Input */}
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="block"
                />

                {/* Submit Button */}
                <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    Upload
                </button>
            </form>

            {message && <p className="mt-4 text-blue-600">{message}</p>}
        </div>
    );
}