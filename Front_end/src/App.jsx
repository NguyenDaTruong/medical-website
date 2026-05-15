import React, { useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/customer/Home.jsx';
import BookingPage from './pages/customer/BookingPage.jsx';
import GuestTrackPage from './pages/customer/GuestTrackPage.jsx';
import './App.css';

function App() {
  const location = useLocation();
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const lastPathRef = useRef(location.pathname);

  useEffect(() => {
    if (lastPathRef.current === location.pathname) return undefined;
    lastPathRef.current = location.pathname;
    setIsRouteLoading(true);
    const timeoutId = window.setTimeout(() => setIsRouteLoading(false), 420);
    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dat-lich" element={<BookingPage />} />
        <Route path="/theo-doi" element={<GuestTrackPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <div className={`route-loading-overlay ${isRouteLoading ? 'is-active' : ''}`} aria-hidden={!isRouteLoading}>
        <div className="route-loading-card">
          <div className="route-loading-spinner" />
          <p>Đang chuyển trang...</p>
        </div>
      </div>
    </>
  );
}

export default App;
