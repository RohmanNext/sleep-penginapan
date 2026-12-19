import type { Metadata } from "next";
import "./globals.css";
import React from "react";

import Navbar from "../components/byMe/Navbar";
import Footer from "../components/byMe/Footer";
import AuthProvider from "./(user-control)/oauth/AuthProvider";
import CookieConsent from "@/components/byMe/CookieConsent";

import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Sleep.",
};

export const dynamic = 'force-dynamic';

const RootLayout: React.FC<
  Readonly<{
    children: React.ReactNode;
  }>
> = ({ children }) => {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#f5f0e8] text-[#1a1a1a] min-h-screen flex flex-col antialiased">
        <AuthProvider>
          <div className="flex flex-col min-h-screen w-full max-w-7xl mx-auto relative pt-4">
            <Navbar />

            <main className="grow w-full">
              {children}
            </main>

            <Footer />
            <CookieConsent />
            <Toaster richColors position="top-right" closeButton />
          </div>
        </AuthProvider>
      </body>
    </html>
  )};

export default RootLayout

