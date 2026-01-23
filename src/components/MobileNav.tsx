import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Heart, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import DarkModeToggle from './DarkModeToggle';

const MobileNav = () => {
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-lg flex justify-around items-center h-16 z-50">
      <Link to="/" className={location.pathname === '/' ? 'text-green-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'}><Home /></Link>
      <Link to="/explore" className="text-gray-600 dark:text-gray-400"><Search /></Link>
      <Link to="/saved" className={location.pathname === '/saved' ? 'text-green-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'}><Heart /></Link>
      <Link to={isLoggedIn ? "/account-settings" : "/login"} className={location.pathname === '/account-settings' ? 'text-green-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'}><User /></Link>
      <div className="flex items-center">
        <DarkModeToggle />
      </div>
    </nav>
  );
};

export default MobileNav;