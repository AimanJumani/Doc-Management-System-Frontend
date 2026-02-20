/**
 * Layout Component
 *
 * Provides the common page layout structure for all protected (authenticated) pages.
 * Renders the navigation bar at the top, followed by the page content in a centered
 * responsive container. Uses React Router's <Outlet /> to render the matched child route.
 *
 * Structure:
 * ┌──────────────────────────────┐
 * │         Navbar               │  <- Top navigation bar with user menu
 * ├──────────────────────────────┤
 * │    <main> container          │
 * │      <Outlet />              │  <- Current page content (DashboardPage, etc.)
 * │                              │
 * └──────────────────────────────┘
 */

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navigation bar */}
      <Navbar />
      {/* Main content area - centered with responsive padding */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet /> {/* Renders the child route component */}
      </main>
    </div>
  );
};

export default Layout;
