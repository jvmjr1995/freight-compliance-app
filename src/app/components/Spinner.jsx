'use client';

export default function Spinner() {
    return (
        <div className="flex justify-center items-center min-h-[50vh]">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        </div>
    );
}