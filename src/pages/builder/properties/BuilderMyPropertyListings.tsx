import React from 'react';
import useIsMobile from '../../../hooks/useIsMobile';
import BuilderMyPropertyListingsDesktop from './BuilderMyPropertyListingsDesktop';
import BuilderMyPropertyListingsMobile from './BuilderMyPropertyListingsMobile';

const BuilderMyPropertyListings: React.FC = () => {
  const isMobile = useIsMobile();
  return isMobile ? <BuilderMyPropertyListingsMobile /> : <BuilderMyPropertyListingsDesktop />;
};

export default BuilderMyPropertyListings;


