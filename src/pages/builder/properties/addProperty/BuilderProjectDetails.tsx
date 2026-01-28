import React, { useEffect, useState, useRef } from 'react';
import { useMasterData } from '../../../agent/properties/addProperty/hooks/useMasterDataContext';
import Skeleton from '@mui/material/Skeleton';
import { Calendar, Sparkles } from 'lucide-react';
import { beautifyContent, BeautifyContentRequest } from '../../../../utils/api';
import { showGlobalToast } from '../../../../utils/toast';
import { useDarkMode } from '../../../../contexts/DarkModeContext';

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
  const { isDarkMode } = useDarkMode();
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

  const titleClass = isDarkMode ? 'text-white' : 'text-gray-900';
  const subTextClass = isDarkMode ? 'text-white/70' : 'text-gray-600';
  const helperTextClass = isDarkMode ? 'text-white/80' : 'text-gray-700';
  const inputClass = isDarkMode
    ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/50 focus:ring-[#F5EC9B]'
    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]';
  const dropdownMenuClass = isDarkMode ? 'bg-[#00382F] border-white/15' : 'bg-white border-gray-200';
  const dropdownItemClass = isDarkMode ? 'text-white hover:bg-white/10' : 'text-gray-800 hover:bg-[#f3fdfa]';
  const placeholderTextClass = isDarkMode ? 'text-white/50' : 'text-gray-400';

  return (
    <div className="space-y-6">
      {/* Header */}
      <h2 className={`text-2xl font-bold mb-4 ${titleClass}`}>Add Builder & Project Details</h2>

      {/* Project Name and Address */}
      <div className="mb-4">
        <h3 className={`text-lg font-semibold mb-1 ${titleClass}`}>
          {projectName || initialValues.name || 'Project Name'}
        </h3>
        <p className={`text-sm ${subTextClass}`}>{formatAddress()}</p>
      </div>

      {/* First Section - Two Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Project RERA ID */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Project RERA Id
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                name="projectReraId"
                value={form.projectReraId}
                onChange={handleChange}
                placeholder="Enter value"
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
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
              <p className={`text-sm mt-2 ${helperTextClass}`}>RERA : {form.projectReraId}</p>
            )}
          </div>

          {/* Listing Type and Property Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className={`text-sm ${subTextClass}`}>Listing Type : <span className={`font-semibold ${titleClass}`}>{listingType || 'N/A'}</span></p>
            </div>
            <div>
              <p className={`text-sm ${subTextClass}`}>Property type : <span className={`font-semibold ${titleClass}`}>{getPropertyType()}</span></p>
            </div>
          </div>
        </div>

        {/* Right Column - Builder Information Box */}
        <div>
          <div
            className={`p-4 rounded-lg border ${isDarkMode ? 'border-white/15 bg-white/5' : 'border-gray-300'}`}
            style={isDarkMode ? undefined : { background: 'rgba(240, 240, 240, 1)' }}
          >
            <div className="space-y-2">
              <div className={`text-sm font-semibold ${titleClass}`}>{getBuilderName()}</div>
              <div className={`text-sm font-semibold ${titleClass}`}>GST : {getGstNumber()}</div>
              <div className={`text-sm ${helperTextClass}`}>{formatBuilderAddress()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Details Section - Full Width */}
      <div className="w-full mt-6">
        <h3 className={`text-lg font-semibold mb-4 ${titleClass}`}>Project Details</h3>
        <div className="grid grid-cols-3 gap-6">
          {/* Row 1 - Column 1: Construction status */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Construction status
            </label>
            <div className="relative">
              <button
                ref={constructionStatusTriggerRef}
                type="button"
                onClick={() => setShowConstructionStatusDropdown((open) => !open)}
                className={`w-full border rounded-lg px-4 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${inputClass}`}
              >
                <span className={form.constructionStatus ? '' : placeholderTextClass}>{form.constructionStatus || 'Select Construction Status'}</span>
                <span className={`ml-2 text-xs ${placeholderTextClass}`}>▼</span>
              </button>
              {showConstructionStatusDropdown && (
                <div ref={constructionStatusDropdownRef} className={`absolute z-50 mt-1 w-full rounded-lg shadow-lg max-h-56 overflow-y-auto border ${dropdownMenuClass}`}>
                  {constructionStatusOptions.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setForm((prev: typeof form) => ({ ...prev, constructionStatus: status }));
                        setShowConstructionStatusDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm ${dropdownItemClass}`}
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
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Possession Date
            </label>
            <div className="relative">
              <input
                type="date"
                name="possessionDate"
                value={form.possessionDate}
                onChange={handleChange}
                className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 pr-10 ${inputClass}`}
              />
              <Calendar size={18} className={`absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none ${placeholderTextClass}`} />
            </div>
          </div>

          {/* Row 1 - Column 3: Total Land Area */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Total Land Area
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalLandArea"
                value={form.totalLandArea}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalLandAreaUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalLandAreaUnitDropdown((open) => !open)}
                  className={`w-28 border rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${inputClass}`}
                >
                  <span className={form.totalLandAreaUnit ? '' : placeholderTextClass}>{form.totalLandAreaUnit || 'Sq. Ft.'}</span>
                  <span className={`ml-1 text-xs ${placeholderTextClass}`}>▼</span>
                </button>
                {showTotalLandAreaUnitDropdown && (
                  <div ref={totalLandAreaUnitDropdownRef} className={`absolute z-50 mt-1 w-28 rounded-lg shadow-lg max-h-56 overflow-y-auto border ${dropdownMenuClass}`}>
                    {areaUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalLandAreaUnit: unit }));
                          setShowTotalLandAreaUnitDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm ${dropdownItemClass}`}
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
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Basement sq. ft.
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="basementSqft"
                value={form.basementSqft}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={basementSqftUnitTriggerRef}
                  type="button"
                  onClick={() => setShowBasementSqftUnitDropdown((open) => !open)}
                  className={`w-28 border rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${inputClass}`}
                >
                  <span className={form.basementSqftUnit ? '' : placeholderTextClass}>{form.basementSqftUnit || 'Sq. Ft.'}</span>
                  <span className={`ml-1 text-xs ${placeholderTextClass}`}>▼</span>
                </button>
                {showBasementSqftUnitDropdown && (
                  <div ref={basementSqftUnitDropdownRef} className={`absolute z-50 mt-1 w-28 rounded-lg shadow-lg max-h-56 overflow-y-auto border ${dropdownMenuClass}`}>
                    {areaUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, basementSqftUnit: unit }));
                          setShowBasementSqftUnitDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm ${dropdownItemClass}`}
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
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Total Towers / Villas / Plots
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalTowers"
                value={form.totalTowers}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalTowersUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalTowersUnitDropdown((open) => !open)}
                  className={`w-28 border rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${inputClass}`}
                >
                  <span className={form.totalTowersUnit ? '' : placeholderTextClass}>{form.totalTowersUnit || 'Towers'}</span>
                  <span className={`ml-1 text-xs ${placeholderTextClass}`}>▼</span>
                </button>
                {showTotalTowersUnitDropdown && (
                  <div ref={totalTowersUnitDropdownRef} className={`absolute z-50 mt-1 w-28 rounded-lg shadow-lg max-h-56 overflow-y-auto border ${dropdownMenuClass}`}>
                    {towerUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalTowersUnit: unit }));
                          setShowTotalTowersUnitDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm ${dropdownItemClass}`}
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
            <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
              Total Units
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalUnits"
                value={form.totalUnits}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
                placeholder=""
              />
              <div className="relative">
                <button
                  ref={totalUnitsUnitTriggerRef}
                  type="button"
                  onClick={() => setShowTotalUnitsUnitDropdown((open) => !open)}
                  className={`w-28 border rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${inputClass}`}
                >
                  <span className={form.totalUnitsUnit ? '' : placeholderTextClass}>{form.totalUnitsUnit || 'Sq. Ft.'}</span>
                  <span className={`ml-1 text-xs ${placeholderTextClass}`}>▼</span>
                </button>
                {showTotalUnitsUnitDropdown && (
                  <div ref={totalUnitsUnitDropdownRef} className={`absolute z-50 mt-1 w-28 rounded-lg shadow-lg max-h-56 overflow-y-auto border ${dropdownMenuClass}`}>
                    {['Sq. Ft.', 'Units'].map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setForm((prev: typeof form) => ({ ...prev, totalUnitsUnit: unit }));
                          setShowTotalUnitsUnitDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm ${dropdownItemClass}`}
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
        <h3 className={`text-lg font-semibold mb-4 ${titleClass}`}>Describe the project</h3>
        <div>
          <label className={`block text-sm font-bold mb-2 ${titleClass}`}>
            Details
          </label>
          <textarea
            name="details"
            value={form.details}
            onChange={handleChange}
            rows={6}
            className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${inputClass}`}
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
          className={`px-6 py-2 border rounded-lg font-semibold ${
            isDarkMode
              ? 'border-[#F5EC9B] text-[#F5EC9B] hover:bg-white/5'
              : 'border-[#16634a] text-[#16634a] hover:bg-gray-50'
          }`}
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
