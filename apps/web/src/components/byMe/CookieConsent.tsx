"use client";

import React, { useState, useEffect } from "react";
import { Cookie, X } from "lucide-react";
import { setCookie, getCookie } from "@/lib/cookies";
import { toast } from "sonner";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = getCookie("cookie_consent_accepted");
    if (consent === null) {
      // Show consent banner after a short delay for beautiful animation entry
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    setCookie("cookie_consent_accepted", "true", 365);
    setIsVisible(false);
    toast.success("Cookies accepted! Your search preferences will be saved safely.", {
      description: "Thank you for accepting our cookie policy.",
    });
  };

  const handleDecline = () => {
    setCookie("cookie_consent_accepted", "false", 30);
    setIsVisible(false);
    toast.info("Cookies declined.", {
      description: "Your search preferences will not be saved after your session ends.",
    });
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-9999 sm:max-w-sm sm:w-[calc(100%-32px)] animate-in fade-in slide-in-from-bottom-5 duration-300 font-jakarta">
      <div className="bg-white border-2 border-black/90 rounded-2xl shadow-[4px_4px_0px_0px_#1a1a1a] p-4 sm:p-5 relative overflow-hidden flex flex-col sm:flex-row gap-3 sm:gap-3.5 items-center sm:items-start">
        
        {/* Close Button */}
        <button 
          onClick={handleClose}
          className="absolute top-3 right-3 text-stone-400 hover:text-black transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
        </button>

        {/* Minimal Cookie Icon */}
        <div className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-stone-100 border border-black/15 rounded-xl text-[#1a1a1a]">
          <Cookie className="w-5 h-5 stroke-[1.75]" />
        </div>

        {/* Content & Actions */}
        <div className="flex-1 flex flex-col text-center sm:text-left sm:pr-4 w-full min-w-0 font-jakarta">
          <h4 className="font-jakarta! text-[13px] sm:text-sm font-semibold text-[#1a1a1a] leading-snug mb-0.5">
            We use cookies
          </h4>
          <p className="font-jakarta text-[11px] sm:text-xs font-normal text-stone-500 leading-relaxed mb-3 sm:mb-3.5">
            Saves your stay search preferences.
          </p>
          <div className="flex gap-2 w-full">
            <button
              onClick={handleDecline}
              className="font-jakarta flex-1 px-2.5 py-1.5 sm:px-3 sm:py-1.5 border border-black/20 rounded-lg text-[10px] sm:text-[11px] font-medium bg-white hover:bg-stone-50 active:translate-y-px transition-all cursor-pointer text-center text-stone-700"
            >
              Decline
            </button>
            <button
              onClick={handleAccept}
              className="font-jakarta flex-[1.3] px-2.5 py-1.5 sm:px-3 sm:py-1.5 border border-black rounded-lg text-[10px] sm:text-[11px] font-medium bg-[#ffcc00] hover:bg-[#ffdd33] active:translate-y-px transition-all cursor-pointer text-center text-[#1a1a1a]"
            >
              Accept
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
