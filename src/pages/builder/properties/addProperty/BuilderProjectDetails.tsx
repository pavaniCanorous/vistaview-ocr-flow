import React, { useEffect, useState, useRef } from 'react';
import { useMasterData } from '../../../agent/properties/addProperty/hooks/useMasterDataContext';
import Skeleton from '@mui/material/Skeleton';
import { Calendar, Sparkles } from 'lucide-react';
import { beautifyContent, BeautifyContentRequest } from '../../../../utils/api';
import { showGlobalToast } from '../../../../utils/toast';

interface BuilderProjectDetailsProps {
  initialValues?: any;
  locationData?: any;
  userData?: any;
  listingType?: string;
  projectName?: string;
  onBack: (values?: any) => void;
  onSaveDraft: (values: any) => void;
  onNext: (values: any) => void;
}

const BuilderProjectDetails: React.FC<BuilderProjectDetailsProps> = ({ 
  initialValues = {}, 
  locationData = {},
  userData = {},
  listingType = '',
  projectName = '',
  onBack, 
  onSaveDraft, 
  onNext 
}) => {
  const [form, setForm] = useState({
    projectReraId: initialValues.projectReraId || '',
    reraVerified: initialValues.reraVerified || false,
    constructionStatus: initialValues.constructionStatus || 'Under Construction',
    possessionDate: initialValues.possessionDate || '',
    totalLandArea: initialValues.totalLandArea || '',
    totalLandAreaUnit: initialValues.totalLandAreaUnit || 'Sq. Ft.',
    basementSqft: initialValues.basementSqft || '',
    basementSqftUnit: initialValues.basementSqftUnit || 'Sq. Ft.',
    totalTowers: initialValues.totalTowers || '',
    totalTowersUnit: initialValues.totalTowersUnit || 'Towers',
    totalUnits: initialValues.totalUnits || '',
    totalUnitsUnit: initialValues.totalUnitsUnit || 'Sq. Ft.',
    details: initialValues.details || '',
    ...initialValues,
  });

  // Update form when initialValues change (when navigating back)
  useEffect(() => {
    setForm({
      projectReraId: initialValues.projectReraId || '',
      reraVerified: initialValues.reraVerified || false,
      constructionStatus: initialValues.constructionStatus || 'Under Construction',
      possessionDate: initialValues.possessionDate || '',
      totalLandArea: initialValues.totalLandArea || '',
      totalLandAreaUnit: initialValues.totalLandAreaUnit || 'Sq. Ft.',
      basementSqft: initialValues.basementSqft || '',
      basementSqftUnit: initialValues.basementSqftUnit || 'Sq. Ft.',
      totalTowers: initialValues.totalTowers || '',
      totalTowersUnit: initialValues.totalTowersUnit || 'Towers',
      totalUnits: initialValues.totalUnits || '',
      totalUnitsUnit: initialValues.totalUnitsUnit || 'Sq. Ft.',
      details: initialValues.details || '',
      ...initialValues,
    });
  }, [initialValues]);

  const { masterData, loading: masterDataLoading, fetchMasterData } = useMasterData();
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isBeautifying, setIsBeautifying] = useState(false);
  
  // Dropdown states
  const [showConstructionStatusDropdown, setShowConstructionStatusDropdown] = useState(false);
  const [showTotalLandAreaUnitDropdown, setShowTotalLandAreaUnitDropdown] = useState(false);
  const [showBasementSqftUnitDropdown, setShowBasementSqftUnitDropdown] = useState(false);
  const [showTotalTowersUnitDropdown, setShowTotalTowersUnitDropdown] = useState(false);
  const [showTotalUnitsUnitDropdown, setShowTotalUnitsUnitDropdown] = useState(false);
  
  // Dropdown refs
  const constructionStatusDropdownRef = useRef<HTMLDivElement>(null);
  const constructionStatusTriggerRef = useRef<HTMLButtonElement>(null);
  const totalLandAreaUnitDropdownRef = useRef<HTMLDivElement>(null);
  const totalLandAreaUnitTriggerRef = useRef<HTMLButtonElement>(null);
  const basementSqftUnitDropdownRef = useRef<HTMLDivElement>(null);
  const basementSqftUnitTriggerRef = useRef<HTMLButtonElement>(null);
  const totalTowersUnitDropdownRef = useRef<HTMLDivElement>(null);
  const totalTowersUnitTriggerRef = useRef<HTMLButtonElement>(null);
  const totalUnitsUnitDropdownRef = useRef<HTMLDivElement>(null);
  const totalUnitsUnitTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetchMasterData(['propertystatus', 'listingtype']);
  }, [fetchMasterData]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      
      if (showConstructionStatusDropdown && 
          constructionStatusTriggerRef.current && 
          !constructionStatusTriggerRef.current.contains(target) &&
          constructionStatusDropdownRef.current &&
          !constructionStatusDropdownRef.current.contains(target)) {
        setShowConstructionStatusDropdown(false);
      }
      
      if (showTotalLandAreaUnitDropdown && 
          totalLandAreaUnitTriggerRef.current && 
          !totalLandAreaUnitTriggerRef.current.contains(target) &&
          totalLandAreaUnitDropdownRef.current &&
          !totalLandAreaUnitDropdownRef.current.contains(target)) {
        setShowTotalLandAreaUnitDropdown(false);
      }
      
      if (showBasementSqftUnitDropdown && 
          basementSqftUnitTriggerRef.current && 
          !basementSqftUnitTriggerRef.current.contains(target) &&
          basementSqftUnitDropdownRef.current &&
          !basementSqftUnitDropdownRef.current.contains(target)) {
        setShowBasementSqftUnitDropdown(false);
      }
      
      if (showTotalTowersUnitDropdown && 
          totalTowersUnitTriggerRef.current && 
          !totalTowersUnitTriggerRef.current.contains(target) &&
          totalTowersUnitDropdownRef.current &&
          !totalTowersUnitDropdownRef.current.contains(target)) {
        setShowTotalTowersUnitDropdown(false);
      }
      
      if (showTotalUnitsUnitDropdown && 
          totalUnitsUnitTriggerRef.current && 
          !totalUnitsUnitTriggerRef.current.contains(target) &&
          totalUnitsUnitDropdownRef.current &&
          !totalUnitsUnitDropdownRef.current.contains(target)) {
        setShowTotalUnitsUnitDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showConstructionStatusDropdown, showTotalLandAreaUnitDropdown, showBasementSqftUnitDropdown, showTotalTowersUnitDropdown, showTotalUnitsUnitDropdown]);

  const constructionStatusOptions = ['Under Construction', 'Ready to Move', 'Pre-Launch', 'Completed'];
  const areaUnits = ['Sq. Ft.', 'Sq. M.', 'Acres'];
  const towerUnits = ['Towers', 'Villas', 'Plots'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev: typeof form) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBeautify = async () => {
    if (!form.details.trim()) {
      showGlobalToast('Please enter some content to beautify', 3000);
      return;
    }

    setIsBeautifying(true);
    try {
      const request: BeautifyContentRequest = {
        content: form.details.trim(),
        basis: 'professional',
      };

      const response = await beautifyContent(request);
      
      if (response.status && response.data) {
        setForm((prev: typeof form) => ({
          ...prev,
          details: response.data.beautified_content,
        }));
        showGlobalToast('Content beautified successfully!', 3000);
      } else {
        showGlobalToast(response.message || 'Failed to beautify content', 3000);
      }
    } catch (error: any) {
      console.error('Error beautifying content:', error);
      showGlobalToast(error?.message || 'Failed to beautify content', 4000);
    } finally {
      setIsBeautifying(false);
    }
  };

  const handleVerifyRera = () => {
    // TODO: Implement RERA verification logic
    setForm((prev: typeof form) => ({ ...prev, reraVerified: true }));
  };

  const formatAddress = () => {
    const parts = [
      locationData.address,
      locationData.city,
      locationData.state,
      locationData.postalCode,
      locationData.country
    ].filter(Boolean);
    return parts.join(', ') || 'No address provided';
  };

  const formatBuilderAddress = () => {
    // Get builder address from userData or initialValues
    const builder = userData || initialValues.builder || {};
    const parts = [
      builder.address_line1,
      builder.address_line2,
      builder.city,
      builder.state,
      builder.country,
      builder.postal_code
    ].filter(Boolean);
    return parts.join(', ') || 'No address provided';
  };

  const getBuilderName = () => {
    return userData?.business_name || userData?.name || initialValues.builder?.business_name || 'N/A';
  };

  const getGstNumber = () => {
    return userData?.govt_number || userData?.gst_number || initialValues.builder?.govt_number || 'N/A';
  };

  const getPropertyType = () => {
    return locationData.propertyType_detail?.name || locationData.propertyType || 'N/A';
  };

  const handleNext = () => {
    onNext(form);
  };

  const handleBack = () => {
    // Save current form data before going back
    onBack(form);
  };

  const handleSaveDraft = () => {
    onSaveDraft(form);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Add Builder & Project Details</h2>

      {/* Project Name and Address */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {projectName || initialValues.name || 'Project Name'}
        </h3>
        <p className="text-sm text-gray-600">{formatAddress()}</p>
      </div>

      {/* First Section - Two Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Project RERA ID */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Project RERA Id
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                name="projectReraId"
                value={form.projectReraId}
                onChange={handleChange}
                placeholder="Enter value"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
              />
              <button
                type="button"
                onClick={handleVerifyRera}
                className="px-4 py-2 text-white rounded-lg text-sm font-semibold"
                style={{
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                }}
              >
                Verify
              </button>
            </div>
            {form.reraVerified && form.projectReraId && (
              <p className="text-sm text-gray-700 mt-2">RERA : {form.projectReraId}</p>
            )}
          </div>

          {/* Listing Type and Property Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Listing Type : <span className="font-semibold text-gray-900">{listingType || 'N/A'}</span></p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Property type : <span className="font-semibold text-gray-900">{getPropertyType()}</span></p>
            </div>
          </div>
        </div>

        {/* Right Column - Builder Information Box */}
        <div>
          <div className="p-4 rounded-lg border border-gray-300" style={{ background: 'rgba(240, 240, 240, 1)' }}>
            <div className="space-y-2">
              <div className="text-sm font-semibold text-gray-900">{getBuilderName()}</div>
              <div className="text-sm font-semibold text-gray-900">GST : {getGstNumber()}</div>
              <div className="text-sm text-gray-700">{formatBuilderAddress()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Details Section - Full Width */}
      <div className="w-full mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h3>
        <div className="grid grid-cols-3 gap-6">
          {/* Row 1 - Column 1: Construction status */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Construction status
            </label>
            <div className="relative">
              <button
                ref={constructionStatusTriggerRef}
                type="button"
                onClick={() => setShowConstructionStatusDropdown((open) => !open)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a]"
              >
                <span className={form.constructionStatus ? '' : 'text-gray-400'}>{form.constructionStatus || 'Select Construction Status'}</span>
                <span className="ml-2 text-gray-400 text-xs">▼</span>
              </button>
              {showConstructionStatusDropdown && (
                <div ref={constructionStatusDropdownRef} className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                  {constructionStatusOptions.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setForm((prev: typeof form) => ({ ...prev, constructionStatus: status }));
                        setShowConstructionStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row 1 - Column 2: Possession Date */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Possession Date
            </label>
            <div className="relative">
              <input
                type="date"
                name="possessionDate"
                value={form.possessionDate}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a] pr-10"
              />
              <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Row 1 - Column 3: Total Land Area */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Total Land Area
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalLandArea"
                value={form.totalLandArea}
                onChange={handleChange}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalLandAreaUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalLandAreaUnitDropdown((open) => !open)}
                  className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                >
                  <span className={form.totalLandAreaUnit ? '' : 'text-gray-400'}>{form.totalLandAreaUnit || 'Sq. Ft.'}</span>
                  <span className="ml-1 text-gray-400 text-xs">▼</span>
                </button>
                {showTotalLandAreaUnitDropdown && (
                  <div ref={totalLandAreaUnitDropdownRef} className="absolute z-50 mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                    {areaUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalLandAreaUnit: unit }));
                          setShowTotalLandAreaUnitDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2 - Column 1: Basement sq. ft. */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Basement sq. ft.
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="basementSqft"
                value={form.basementSqft}
                onChange={handleChange}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={basementSqftUnitTriggerRef}
                  type="button"
                  onClick={() => setShowBasementSqftUnitDropdown((open) => !open)}
                  className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                >
                  <span className={form.basementSqftUnit ? '' : 'text-gray-400'}>{form.basementSqftUnit || 'Sq. Ft.'}</span>
                  <span className="ml-1 text-gray-400 text-xs">▼</span>
                </button>
                {showBasementSqftUnitDropdown && (
                  <div ref={basementSqftUnitDropdownRef} className="absolute z-50 mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                    {areaUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, basementSqftUnit: unit }));
                          setShowBasementSqftUnitDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2 - Column 2: Total Towers / Villas / Plots */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Total Towers / Villas / Plots
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalTowers"
                value={form.totalTowers}
                onChange={handleChange}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalTowersUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalTowersUnitDropdown((open) => !open)}
                  className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                >
                  <span className={form.totalTowersUnit ? '' : 'text-gray-400'}>{form.totalTowersUnit || 'Towers'}</span>
                  <span className="ml-1 text-gray-400 text-xs">▼</span>
                </button>
                {showTotalTowersUnitDropdown && (
                  <div ref={totalTowersUnitDropdownRef} className="absolute z-50 mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                    {towerUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalTowersUnit: unit }));
                          setShowTotalTowersUnitDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2 - Column 3: Total Units */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Total Units
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalUnits"
                value={form.totalUnits}
                onChange={handleChange}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalUnitsUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalUnitsUnitDropdown((open) => !open)}
                  className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                >
                  <span className={form.totalUnitsUnit ? '' : 'text-gray-400'}>{form.totalUnitsUnit || 'Sq. Ft.'}</span>
                  <span className="ml-1 text-gray-400 text-xs">▼</span>
                </button>
                {showTotalUnitsUnitDropdown && (
                  <div ref={totalUnitsUnitDropdownRef} className="absolute z-50 mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                    {['Sq. Ft.', 'Units'].map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalUnitsUnit: unit }));
                          setShowTotalUnitsUnitDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Describe the project */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Describe the project</h3>
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Details
          </label>
          <textarea
            name="details"
            value={form.details}
            onChange={handleChange}
            rows={6}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
            placeholder="Enter project description"
          />
          <div className="mt-2 flex justify-end">
            <button
              onClick={handleBeautify}
              disabled={isBeautifying || !form.details.trim()}
              className="flex items-center gap-2 px-4 py-2 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              style={{
                background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
              }}
            >
              <Sparkles size={18} />
              {isBeautifying ? 'Beautifying...' : 'Beautify with AI'}
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 pt-4">
        <button
          onClick={handleSaveDraft}
          className="px-6 py-2 border border-[#16634a] text-[#16634a] rounded-lg font-semibold hover:bg-gray-50"
        >
          Save as draft
        </button>
        <button
          onClick={handleNext}
          className="px-6 py-2 text-white rounded-lg font-semibold"
          style={{
            background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default BuilderProjectDetails;
