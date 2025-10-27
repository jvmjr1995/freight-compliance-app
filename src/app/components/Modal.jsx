'use client'; // Required in Next.js 13+ App Router when using client-side interactivity

import { useEffect } from "react"; // Import React's useEffect hook

/**
 * A reusable Modal component.
 * Appears when 'isOpen' is true, and disappears when closed.
 * Listens for 'Escape' key to allow users to close modal with keyboard.
 */

export default function Modal({ isOpen, onClose, onConfirm, confirmText = "Confirm", children }) {
    
    // useEffect to allow closing the modal with the Escape key
    useEffect(() => {
        if (!isOpen) return; // If modal isn't open, don't add listener

        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose(); // If Escape is pressed, close modal
        };

        window.addEventListener('keydown', handleEsc); // Listen for key press

        // Cleanup: Remove event listener when modal closes
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);
    
    // If not open, dont render anything
    if (!isOpen) return null;

    // Modal layout
    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            {/* Modal Box */}
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                {/* Children passed from parent component (like form, message) */}
                {children}

                {/* Footer with Cancel and Confirm aligned correctly */}
                <div className="flex justify-between items-center mt-4">
                    {/* Default Cancel button at bottom */}
                    <button
                        className="btn-cancel"
                        onClick={onClose} // Call parent-provided close function
                    >
                        Cancel
                    </button>

                    {/* Default Confirm button at bottom */}
                    {onConfirm && (
                        <button
                            onClick={onConfirm}
                            className="btn-danger"
                        >
                            {confirmText}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}