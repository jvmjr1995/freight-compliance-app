// ⚡ DO NOT add 'use client' here -- layout.jsx must stay SERVER side!

import './globals.css'; // Default styles
import Navbar from './components/Navbar'; // Import your Navbar component
import { AuthProvider } from './context/AuthContext'; // Import Auth Provider
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'Freight Compliance Portal',
  description: 'Manage freight documents, compliance checks, and file uploads',
};

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <head>
        <title>{metadata.title}</title>
      </head>
      <body className='bg-gray-100 text-gray-800'>
        <AuthProvider>
          <Navbar /> {/* Navbar goes at the top of every page */}
          <main className='p-8'>
            <Toaster
              position='top-right'
              reverseOrder={false}
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#333',
                  color: '#fff',
                },
              }}
            />
            {children}
          </main> {/* All other pages load below */}
        </AuthProvider>
      </body>
    </html>
  );
}