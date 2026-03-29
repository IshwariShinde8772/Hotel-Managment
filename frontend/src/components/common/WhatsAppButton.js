import React, { useState } from 'react';

// Update this number when ready (country code + number, no + or spaces)
// Example: "919876543210" for +91 98765 43210
const WHATSAPP_NUMBER = "919876543210";
const WHATSAPP_MESSAGE = "Hello! I would like to enquire about room availability at Panchavati Hotel, Nashik.";

export default function WhatsAppButton() {
  const [hovered, setHovered] = useState(false);

  const handleClick = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      {/* Tooltip label */}
      <div
        className={`bg-white text-[#1B1B1B] text-xs font-semibold px-3 py-2 rounded-xl shadow-lg whitespace-nowrap transition-all duration-300 ${
          hovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none'
        }`}
      >
        Chat with us on WhatsApp
      </div>

      {/* WhatsApp Button */}
      <button
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-testid="whatsapp-float-btn"
        aria-label="Chat on WhatsApp"
        className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
        style={{ backgroundColor: '#25D366' }}
      >
        {/* WhatsApp SVG icon */}
        <svg viewBox="0 0 32 32" width="30" height="30" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.004 2.667C8.637 2.667 2.667 8.637 2.667 16c0 2.37.63 4.735 1.827 6.81L2.667 29.333l6.75-1.77A13.29 13.29 0 0016.004 29.333c7.363 0 13.33-5.97 13.33-13.333 0-7.363-5.967-13.333-13.33-13.333zm0 24c-2.136 0-4.24-.576-6.078-1.664l-.434-.258-4.008 1.05 1.073-3.907-.283-.45A10.634 10.634 0 015.333 16c0-5.886 4.785-10.667 10.671-10.667S26.671 10.114 26.671 16c0 5.886-4.782 10.667-10.667 10.667zm5.844-7.992c-.32-.16-1.892-.934-2.185-1.04-.292-.107-.505-.16-.717.16-.213.32-.823 1.04-.01 1.307.107.267.32.32.533.16.213-.16 1.892-.56 2.398-.56.293 0 .506.027.72.08.32.053.64.213.96.373.32.16.586.373.8.587.213.213.427.587.533.96.107.373.053.693-.053.96-.107.267-.32.48-.534.693-.213.213-.533.373-.853.48-.32.107-.693.16-1.067.107-.373-.053-.746-.213-1.066-.373a10.24 10.24 0 01-.96-.64c-1.334-1.066-2.185-2.398-2.451-2.824-.267-.427-.027-.64.2-.853.2-.187.427-.48.64-.72.213-.24.267-.4.4-.667.133-.267.067-.507-.027-.72-.093-.213-.72-1.733-.987-2.373-.253-.613-.52-.533-.72-.533-.186-.013-.4-.013-.613-.013s-.56.08-.853.4c-.293.32-1.12 1.093-1.12 2.666s1.147 3.094 1.307 3.307c.16.213 2.24 3.414 5.44 4.8.76.32 1.334.507 1.787.64.76.24 1.44.2 1.987.12.6-.093 1.893-.773 2.16-1.52.267-.746.267-1.386.187-1.52-.08-.133-.293-.213-.614-.373z"/>
        </svg>

        {/* Pulse ring animation */}
        <span className="absolute inline-flex h-14 w-14 rounded-full opacity-40 animate-ping" style={{ backgroundColor: '#25D366' }} />
      </button>
    </div>
  );
}
