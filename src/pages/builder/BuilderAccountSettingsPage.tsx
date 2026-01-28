import React from 'react';
import BuilderProfilePage from './profile/BuilderProfilePage';

/**
 * Builder Account Settings page
 * This is a dedicated route used by the Builder menu ("My Account settings").
 * It reuses the existing Builder profile/settings UI and supports light/dark themes.
 */
export default function BuilderAccountSettingsPage() {
  return <BuilderProfilePage />;
}


