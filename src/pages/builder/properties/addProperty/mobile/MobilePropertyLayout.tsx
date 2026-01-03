import React, { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MasterDataProvider } from '../../../../agent/properties/addProperty/hooks/useMasterDataContext';
import { MobilePropertyWizardProvider, localStorageUtils } from '../../../../agent/properties/addProperty/mobile/MobilePropertyWizardContext';
import SaleCategoryPage from '../../../../agent/properties/addProperty/mobile/SaleCategoryPage';
import AddPropertyDetailsPage from '../../../../agent/properties/addProperty/mobile/AddPropertyDetailsPage';
import PropertyLocationPage from '../../../../agent/properties/addProperty/mobile/PropertyLocationPage';
import PropertyInfoPage from '../../../../agent/properties/addProperty/mobile/PropertyInfoPage';
import PropertyMediaPage from '../../../../agent/properties/addProperty/mobile/PropertyMediaPage';
import PropertyAmenitiesPage from '../../../../agent/properties/addProperty/mobile/PropertyAmenitiesPage';
import PropertyContactInfoPage from '../../../../agent/properties/addProperty/mobile/PropertyContactInfoPage';
import PropertyReviewPage from '../../../../agent/properties/addProperty/mobile/PropertyReviewPage';

const MobilePropertyLayout: React.FC = () => {
  const location = useLocation();
  const initialData = location.state?.initialData || {};
  const clearedRef = useRef(false);
  useEffect(() => {
    if (!clearedRef.current) {
      localStorageUtils.clear();
      clearedRef.current = true;
    }
  }, []);

  return (
    <MobilePropertyWizardProvider initialData={initialData}>
      <MasterDataProvider>
        <Routes>
          <Route path="/sale-category" element={<SaleCategoryPage />} />
          <Route path="/details" element={<AddPropertyDetailsPage />} />
          <Route path="/location/:id" element={<PropertyLocationPage />} />
          <Route path="/location" element={<PropertyLocationPage />} />
          <Route path="/info" element={<PropertyInfoPage />} />
          <Route path="/info/:id" element={<PropertyInfoPage />} />
          <Route path="/media" element={<PropertyMediaPage />} />
          <Route path="/media/:id" element={<PropertyMediaPage />} />
          <Route path="/amenities" element={<PropertyAmenitiesPage />} />
          <Route path="/amenities/:id" element={<PropertyAmenitiesPage />} />
          <Route path="/contact-info" element={<PropertyContactInfoPage />} />
          <Route path="/contact-info/:id" element={<PropertyContactInfoPage />} />
          <Route path="/review" element={<PropertyReviewPage />} />
          <Route path="/review/:id" element={<PropertyReviewPage />} />
        </Routes>
      </MasterDataProvider>
    </MobilePropertyWizardProvider>
  );
};

export default MobilePropertyLayout;

