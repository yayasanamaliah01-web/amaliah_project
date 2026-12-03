import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Hero from '../components/Hero';
import Features from '../components/Features';
import DistributionMap from '../components/DistributionMap';
import CategoryGrid from '../components/CategoryGrid';
import RecentActivities from '../components/RecentActivities';
import TrustAndGovernance from '../components/TrustAndGovernance';
import OrganizationStructure from '../components/OrganizationStructure';
import ContactLocation from '../components/ContactLocation';
import AdvisorModal from '../components/AdvisorModal';

export default function HomePage({
  openCheckout,
  setActivePage,
}: {
  openCheckout: () => void;
  setActivePage: (page: string) => void;
}) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      <Hero openCheckout={openCheckout} setActivePage={setActivePage} />
      <TrustAndGovernance />
      <CategoryGrid setActivePage={setActivePage} />
      <DistributionMap setActivePage={setActivePage} />
      <RecentActivities setActivePage={setActivePage} />
      <Features />
      <OrganizationStructure />
      <ContactLocation />

      {/* Floating Chat Modal */}
      <AdvisorModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Floating Chat Trigger Button */}
      <motion.button
        type="button"
        onClick={() => setIsChatOpen((prev) => !prev)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-600/25 transition-colors z-50 group cursor-pointer"
        aria-label={isChatOpen ? 'Tutup Chat' : 'Tanya Amaliah'}
      >
        <AnimatePresence mode="wait">
          {isChatOpen ? (
            <motion.span
              key="close"
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: 0.16 }}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="chat"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.16 }}
            >
              <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Tooltip (only when closed) */}
        {!isChatOpen && (
          <span className="hidden sm:block absolute right-16 bg-slate-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
            Tanya Amaliah
          </span>
        )}
      </motion.button>
    </>
  );
}
