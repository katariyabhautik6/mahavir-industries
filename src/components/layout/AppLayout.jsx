import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';
import MobileBottomNav from './MobileBottomNav';
import ToastContainer from '../common/ToastContainer';
import CartDrawer from '../orders/CartDrawer';
import FloatingCartButton from '../orders/FloatingCartButton';
import FlyToCartLayer from '../orders/FlyToCartLayer';

export default function AppLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F3F6FB] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 w-full">
        <TopHeader onOpenMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 max-w-7xl w-full min-w-0 mx-auto">
          {children}
        </main>
      </div>

      <FloatingCartButton />
      <FlyToCartLayer />
      <MobileBottomNav onOpenMore={() => setMobileMenuOpen(true)} />
      <CartDrawer />
      <ToastContainer />
    </div>
  );
}
