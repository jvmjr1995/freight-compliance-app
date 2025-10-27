'use client'; // Next.js App Router needs 'use client' for interactive pages (event handlers like click)

import { useEffect, useState } from "react"; // React hooks
import { db } from "@/lib/firebase"; // Firebase Firestore instance
import { collection, getDocs, query, where, doc, updateDoc } from 'firebase/firestore'; // Firestore methods
import Link from "next/link"; // Next.js Link for file view
import Modal from "@/app/components/Modal"; // Import reusable Modal component (for rejection reason)

export default function AdminReviewPage() {
    // STATE MANAGEMENT
    const [uploads, setUploads] = useState([]); // Array to hold pending uploads
    const [usersMap, setUsersMap] = useState({}) // Map UID -> user profile
    const [loading, setLoading] = useState(true); // Loading state for page spinner
    const [rejectionReason, setRejectionReason] = useState(''); // Store rejection explanation
    const [showRejectModal, setShowRejectModal] = useState (false); // Modal open/close control
    const [currentRejectId, setCurrentRejectId] = useState(null); // Which upload is being rejected

    // Fetch all users and map UID -> profile
    const fetchUsers = async () => {
        const snapshot = await getDocs(collection(db, 'users'));
        const map = {};
        snapshot.forEach((doc) => {
            map[doc.id] = doc.data(); // { uid, email, companyName, repName }
        });
        setUsersMap(map);
    };

    // Fetch all pending uploads from Firestore
    const fetchUploads = async () => {
        try {
            // Query Firestore: Collection "uploads" where status == "pending"
            const q = query(collection(db, 'uploads'), where('status', '==', 'pending'));
            const snapshot = await getDocs(q);

            // Map each Firestore doc into plain JS object
            const uploadsData = snapshot.docs.map((doc) => ({
                id: doc.id, // Document ID (needed for approving/rejecting later)
                ...doc.data(), // All fields (fileName, docType, fileUrl, etc)
            }));

            setUploads(uploadsData); // Save uploads into local React state
            setLoading(false); // Turn off loading spinner
        } catch (error) {
            console.error('Error fetching uploads:', error);
            setLoading(false);
        }
    };

    // Run fetchUploads when page first loads
    useEffect(() => {
        fetchUsers(); // Fetch user profiles first
        fetchUploads(); // Then fetch pending uploads
    }, []);

    // When Approve button is clicked
    const handleApprove = async (uploadId) => {
        try {
            // Update Firestore document: change status to "approved"
            await updateDoc(doc(db, 'uploads', uploadId), { status: 'approved' });
            alert('Upload approved!'); // Notify staff
            fetchUploads(); // Refresh list after action
        } catch (error) {
            console.error('Error approving upload:', error);
        }
    };

    // Open the Reject Modal
    const openRejectModal = (uploadId) => {
        setCurrentRejectId(uploadId);
        setShowRejectModal(true);
    }

    // Handle Confirm Rejection
    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            alert('Please provide a reason for rejection.');
            return;
        }

        try {
            // Update Firestore document: change status to "rejected"
            await updateDoc(doc(db, 'uploads', currentRejectId), { 
                status: 'rejected',
                rejectionReason: rejectionReason.trim(),
            });
            alert('Upload rejected.'); // Notify staff
            setShowRejectModal(false); // Reset to original position
            // setCurrentRejectId(null); // Reset to unselect specific upload
            setRejectionReason(''); // Reset to empty rejection reason
            fetchUploads(); // Refresh list after action
        } catch (error) {
            console.error('Error rejecting upload:', error);
        }
    };

    // Loading screen while fetching data
    if (loading) return <p>Loading uploads...</p>;

    // If no pending uploads found
    if (uploads.length === 0) {
        return <p>No pending uploads found.</p>;
    }

    // Render page with uploads
    return (
        <div className="p-6">
            <h1 className="text-2xl mb-6">Admin Review - Pending Uploads</h1>

            <div className="grid gap-4">
                {/* Loop through all pending uploads */}
                {uploads.map((upload) => {
                    const user = usersMap[upload.uid]; // Find the user info based on UID
                    return (
                        <div key={upload.id} className="card">
                            {/* Show file information */}
                            <p><strong>Company:</strong> {user?.companyName || 'N/A'}</p>
                            <p><strong>Representative:</strong> {user?.repName || 'N/A'}</p>
                            <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
                            <p><strong>Document Type:</strong> {upload.docType}</p>
                            <p><strong>File Name:</strong> {upload.fileName}</p>
                            <p><strong>Uploaded At:</strong> {upload.uploadedAt?.toDate().toLocaleString()}</p>

                            {/* Link to open the uploaded document/View Document */}
                            <Link
                                href={upload.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-primary"
                            >
                                View Document
                            </Link>

                            {/* Approve and Reject buttons */}
                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleApprove(upload.id)}
                                    className="btn-success"
                                >
                                    Approve ✅
                                </button>

                                <button
                                    onClick={() => openRejectModal(upload.id)}
                                    className="btn-danger"
                                >
                                    Reject ❌
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Reject Modal */}
            <Modal 
                isOpen={showRejectModal}
                onClose={() => setShowRejectModal(false)}
                onConfirm={handleReject}
                confirmText="Conrfirm Rejection"
            >
                {/* Heading */}
                <h2 className="modal-title">Reject Upload</h2>
        
                {/* Reason Textarea */}
                <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="textarea-field"
                    placeholder="Enter reason for rejection..."
                    rows={4}
                />
            </Modal>
        </div>
    );
}