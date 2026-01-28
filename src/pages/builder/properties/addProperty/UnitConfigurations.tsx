import React, { useState, useRef, useEffect } from 'react';
import { Edit2, X } from 'lucide-react';
import { useMasterData } from '../../../agent/properties/addProperty/hooks/useMasterDataContext';
import Skeleton from '@mui/material/Skeleton';
import UnitInventoryModal from './UnitInventoryModal';
import { useDarkMode } from '../../../../contexts/DarkModeContext';

interface UnitConfiguration {
  id: string;
  name: string;
  carpetAreaRange: string;
  builtUpArea: string;
  totalSqft: string;
  totalUnits: string;
  towers: string;
  price: string;
  bedrooms: string;
  halfBathrooms: string;
  fullBathrooms: string;
  available: number;
  reserved: number;
  sold: number;
  hasInventory: boolean;
}

interface UnitConfigurationsProps {
  initialValues?: any;
  locationData?: any;
  projectName?: string;
  onBack: () => void;
  onSaveDraft: (values: any) => void;
  onNext: (values: any) => void;
}

const UnitConfigurations: React.FC<UnitConfigurationsProps> = ({
  initialValues = {},
  locationData = {},
  projectName = '',
  onBack,
  onSaveDraft,
  onNext,
}) => {
  const { isDarkMode } = useDarkMode();
  const [form, setForm] = useState({
    configurationName: '',
    carpetAreaRange: '',
    builtUpArea: '',
    totalSqft: '',
    totalUnits: '',
    towers: '',
    price: '',
    bedrooms: '',
    halfBathrooms: '',
    fullBathrooms: '',
  });

  // Building Details state
  const [buildingDetails, setBuildingDetails] = useState({
    buildingRooms: [] as {id: string | number, value: string}[],
    basement: [] as {id: string | number, value: string}[],
    floorCovering: [] as {id: string | number, value: string}[],
    architecturalStyle: [] as {id: string | number, value: string}[],
    exterior: [] as {id: string | number, value: string}[],
    roof: [] as {id: string | number, value: string}[],
    parking: [] as {id: string | number, value: string}[],
    totalRooms: null as number | null,
    parkingSpaces: null as number | null,
    propertyStatus: [] as (string | number)[],
    listingType: [] as (string | number)[],
    mortgageType: '' as string | number,
    max_hoa_fees: '' as string,
  });

  const { masterData, loading: masterDataLoading, fetchMasterData } = useMasterData();

  const [selectedInventoryConfig, setSelectedInventoryConfig] = useState<string | null>(null);
  const [unitInventories, setUnitInventories] = useState<{ [key: string]: any[] }>({});

  const [unitConfigurations, setUnitConfigurations] = useState<UnitConfiguration[]>(initialValues.unitConfigurations || []);

  // Update state when initialValues change (when navigating back)
  useEffect(() => {
    if (initialValues.unitConfigurations && Array.isArray(initialValues.unitConfigurations)) {
      setUnitConfigurations(initialValues.unitConfigurations);
    }
    if (initialValues.buildingDetails) {
      setBuildingDetails(prev => ({
        ...prev,
        ...initialValues.buildingDetails,
      }));
    }
    if (initialValues.unitInventories) {
      setUnitInventories(initialValues.unitInventories);
    }
  }, [initialValues]);

  const [showTowersDropdown, setShowTowersDropdown] = useState(false);
  const towersDropdownRef = useRef<HTMLDivElement>(null);
  const towersTriggerRef = useRef<HTMLButtonElement>(null);

  const towerOptions = ['1', '2', '3', '4', '5'];

  // Fetch master data on mount
  useEffect(() => {
    fetchMasterData(['roomtype', 'basementtype', 'floorcovering', 'architecturalstyle', 'exteriortype', 'rooftype', 'parkingtype', 'propertystatus', 'listingtype', 'mortgagetype']);
  }, [fetchMasterData]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        showTowersDropdown &&
        towersTriggerRef.current &&
        !towersTriggerRef.current.contains(target) &&
        towersDropdownRef.current &&
        !towersDropdownRef.current.contains(target)
      ) {
        setShowTowersDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTowersDropdown]);

  const formatAddress = () => {
    const parts = [
      locationData.address,
      locationData.city,
      locationData.state,
      locationData.postalCode,
      locationData.country,
    ].filter(Boolean);
    return parts.join(', ') || 'No address provided';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setForm({
      configurationName: '',
      carpetAreaRange: '',
      builtUpArea: '',
      totalSqft: '',
      totalUnits: '',
      towers: '',
      price: '',
      bedrooms: '',
      halfBathrooms: '',
      fullBathrooms: '',
    });
  };

  const handleAdd = () => {
    if (!form.configurationName || !form.totalSqft || !form.totalUnits || !form.towers || !form.price) {
      return;
    }

    const newConfig: UnitConfiguration = {
      id: Date.now().toString(),
      name: form.configurationName,
      carpetAreaRange: form.carpetAreaRange,
      builtUpArea: form.builtUpArea,
      totalSqft: form.totalSqft,
      totalUnits: form.totalUnits,
      towers: form.towers,
      price: form.price,
      bedrooms: form.bedrooms,
      halfBathrooms: form.halfBathrooms,
      fullBathrooms: form.fullBathrooms,
      available: 0,
      reserved: 0,
      sold: 0,
      hasInventory: false,
    };

    setUnitConfigurations([...unitConfigurations, newConfig]);
    handleReset();
  };

  const handleEdit = (id: string) => {
    const config = unitConfigurations.find((c) => c.id === id);
    if (config) {
      setForm({
        configurationName: config.name,
        carpetAreaRange: config.carpetAreaRange,
        builtUpArea: config.builtUpArea || '',
        totalSqft: config.totalSqft,
        totalUnits: config.totalUnits,
        towers: config.towers,
        price: config.price,
        bedrooms: config.bedrooms || '',
        halfBathrooms: config.halfBathrooms || '',
        fullBathrooms: config.fullBathrooms || '',
      });
      setUnitConfigurations(unitConfigurations.filter((c) => c.id !== id));
    }
  };

  const handleDelete = (id: string) => {
    setUnitConfigurations(unitConfigurations.filter((c) => c.id !== id));
  };

  const handleNext = () => {
    onNext({ unitConfigurations, buildingDetails, unitInventories });
  };

  const handleSaveDraft = () => {
    onSaveDraft({ unitConfigurations, buildingDetails, unitInventories });
  };

  const handleBack = () => {
    // Save current data before going back
    onBack({ unitConfigurations, buildingDetails, unitInventories });
  };

  const handleBuildingDetailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    if (type === 'number') {
      const numValue = value === '' ? null : Number(value);
      setBuildingDetails((prev) => ({ ...prev, [name]: numValue } as typeof buildingDetails));
    } else {
      setBuildingDetails((prev) => ({ ...prev, [name]: value } as typeof buildingDetails));
    }
  };

  const handleCheckbox = (name: string, value: {id: string | number, value: string}) => {
    setBuildingDetails((prev) => {
      // For architectural style and basement, make it single select
      if (name === 'architecturalStyle' || name === 'basement') {
        return {
          ...prev,
          [name]: [value], // Only allow one selection
        } as any;
      }
      // For other fields, keep multi-select behavior
      const fieldName = name as keyof typeof prev;
      const arr = (prev[fieldName] as {id: string | number, value: string}[]) || [];
      return {
        ...prev,
        [fieldName]: arr.some(item => item.id === value.id)
          ? arr.filter(item => item.id !== value.id)
          : [...arr, value],
      } as any;
    });
  };

  const isChecked = (name: string, id: string | number) => {
    const arr = buildingDetails[name as keyof typeof buildingDetails] as {id: string | number, value: string}[] | undefined;
    return arr?.some((item: any) => item.id === id) || false;
  };

  return (
    <div className={`space-y-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
      {/* Project Information */}
      <div className="mb-6">
        <h3 className={`text-lg font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {projectName || initialValues.name || 'Project Name'}
        </h3>
        <p className={`text-sm mb-2 ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>{formatAddress()}</p>
        <div className={`flex gap-4 text-sm ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
          <span>RERA ID: <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{initialValues.projectReraId || 'N/A'}</span></span>
          <span>Listing Type: <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{initialValues.listingType || 'N/A'}</span></span>
          <span>Property Type: <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{locationData.propertyType_detail?.name || locationData.propertyType || 'N/A'}</span></span>
        </div>
      </div>

      {/* Unit Configurations Form */}
      <div
        className={`border rounded-lg p-6 ${isDarkMode ? 'border-white/10 bg-[#00382F]' : 'border-gray-200'}`}
        style={isDarkMode ? undefined : { background: 'rgba(240, 240, 240, 1)' }}
      >
        <h3 className={`text-xl mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Unit Configurations</h3>
        <div className="grid grid-cols-3 gap-6">
          {/* Configuration Name */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Configuration Name
            </label>
            <input
              type="text"
              name="configurationName"
              value={form.configurationName}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                  : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
              }`}
              placeholder="e.g., 1NE - 4BHK"
            />
          </div>

          {/* Carpet Area Range */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Carpet Area Range
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                name="carpetAreaRange"
                value={form.carpetAreaRange}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                }`}
                placeholder="e.g., 500 - 800"
              />
              <div className={`w-24 border rounded-lg px-3 py-2 text-sm flex items-center justify-center ${
                isDarkMode ? 'border-white/20 text-white/80 bg-white/5' : 'border-gray-300 text-gray-500 bg-gray-100'
              }`}>
                Sq. Ft.
              </div>
            </div>
          </div>

          {/* Built-Up area */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Built-Up area
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                name="builtUpArea"
                value={form.builtUpArea}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                }`}
                placeholder="e.g., 500 - 800"
              />
              <div className={`w-24 border rounded-lg px-3 py-2 text-sm flex items-center justify-center ${
                isDarkMode ? 'border-white/20 text-white/80 bg-white/5' : 'border-gray-300 text-gray-500 bg-gray-100'
              }`}>
                Sq. Ft.
              </div>
            </div>
          </div>

          {/* Total sq. ft. */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Total sq. ft.
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalSqft"
                value={form.totalSqft}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'border-white/20 bg-[#00382F] text-white focus:ring-[#F5EC9B]'
                    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                }`}
                placeholder=""
              />
              <div className={`w-24 border rounded-lg px-3 py-2 text-sm flex items-center justify-center ${
                isDarkMode ? 'border-white/20 text-white/80 bg-white/5' : 'border-gray-300 text-gray-500 bg-gray-100'
              }`}>
                Sq. Ft.
              </div>
            </div>
          </div>

          {/* Total Units for this configuration */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Total Units for this configuration
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="totalUnits"
                value={form.totalUnits}
                onChange={handleChange}
                className={`flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'border-white/20 bg-[#00382F] text-white focus:ring-[#F5EC9B]'
                    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                }`}
                placeholder=""
              />
              <div className={`w-24 border rounded-lg px-3 py-2 text-sm flex items-center justify-center ${
                isDarkMode ? 'border-white/20 text-white/80 bg-white/5' : 'border-gray-300 text-gray-500 bg-gray-100'
              }`}>
                Apartments
              </div>
            </div>
          </div>

          {/* Towers */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Towers
            </label>
            <div className="relative">
              <button
                ref={towersTriggerRef}
                type="button"
                onClick={() => setShowTowersDropdown((open) => !open)}
                className={`w-full border rounded-lg px-4 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'border-white/20 bg-[#00382F] text-white focus:ring-[#F5EC9B]'
                    : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                }`}
              >
                <span className={form.towers ? '' : (isDarkMode ? 'text-white/50' : 'text-gray-400')}>{form.towers || 'Select Towers'}</span>
                <span className={`ml-2 text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-400'}`}>▼</span>
              </button>
              {showTowersDropdown && (
                <div
                  ref={towersDropdownRef}
                  className={`absolute z-50 mt-1 w-full rounded-lg shadow-lg max-h-56 overflow-y-auto border ${
                    isDarkMode ? 'bg-[#00382F] border-white/15' : 'bg-white border-gray-200'
                  }`}
                >
                  {towerOptions.map((tower) => (
                    <button
                      key={tower}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, towers: tower }));
                        setShowTowersDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-white hover:bg-white/10' : 'text-gray-800 hover:bg-[#f3fdfa]'}`}
                    >
                      {tower}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bedrooms */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Bedrooms
            </label>
            <input
              type="number"
              name="bedrooms"
              value={form.bedrooms}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                  : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
              }`}
              placeholder="e.g., 2"
              min="0"
            />
          </div>

          {/* Half Bathrooms */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Half Bathrooms
            </label>
            <input
              type="number"
              name="halfBathrooms"
              value={form.halfBathrooms}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                  : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
              }`}
              placeholder="e.g., 0"
              min="0"
            />
          </div>

          {/* Full Bathrooms */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Full Bathrooms
            </label>
            <input
              type="number"
              name="fullBathrooms"
              value={form.fullBathrooms}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                  : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
              }`}
              placeholder="e.g., 2"
              min="0"
            />
          </div>

          {/* Set your price - Price Starts from */}
          <div className="col-span-3">
            <h4 className={`text-xl mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Set your price</h4>
            <div className="flex items-end justify-between gap-4">
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Price Starts from
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    className={`w-48 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                      isDarkMode
                        ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                        : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                    }`}
                    placeholder="e.g., 3.96 Cr"
                  />
                  <div className={`w-16 border rounded-lg px-3 py-2 text-sm flex items-center justify-center ${
                    isDarkMode ? 'border-white/20 text-white/80 bg-white/5' : 'border-gray-300 text-gray-500 bg-gray-100'
                  }`}>
                    Rs
                  </div>
                </div>
              </div>
              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className={`px-6 py-2 border rounded-lg font-semibold ${
                    isDarkMode
                      ? 'border-[#F5EC9B] text-[#F5EC9B] hover:bg-white/5'
                      : 'border-[#16634a] text-[#16634a] hover:bg-gray-50'
                  }`}
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="px-6 py-2 text-white rounded-lg font-semibold"
                  style={{
                    background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Unit Configurations */}
      <div className="grid grid-cols-3 gap-4">
        {unitConfigurations.map((config) => (
          <div
            key={config.id}
            className={`rounded-lg p-6 relative border ${isDarkMode ? 'bg-[#00382F] border-white/10' : ''}`}
            style={isDarkMode ? undefined : { background: '#e4f0ef' }}
          >
            <div className="flex items-start justify-between mb-4">
              {/* Left Section */}
              <div className="flex-1">
                {/* Title */}
                <h4 className={`text-lg font-semibold mb-3 ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#16634a]'}`}>{config.name}</h4>
                
                {/* Property Details */}
                <div className={`space-y-1 text-sm mb-3 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                  <div>
                    Total Area : <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{config.totalSqft} Sq. ft</span>
                  </div>
                  <div>
                    Towers : <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{config.towers}</span>
                  </div>
                  {config.bedrooms && (
                    <div>
                      Bedrooms : <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{config.bedrooms}</span>
                    </div>
                  )}
                  {(config.fullBathrooms || config.halfBathrooms) && (
                    <div>
                      Bathrooms : <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {config.fullBathrooms || '0'} Full
                        {config.halfBathrooms && parseInt(config.halfBathrooms) > 0 && `, ${config.halfBathrooms} Half`}
                      </span>
                    </div>
                  )}
                  <div className={`font-bold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#16634a]'}`}>
                    Rs. {config.price} Onwards
                  </div>
                </div>

                {/* Unit level inventory button - Below price */}
                <button
                  type="button"
                  onClick={() => setSelectedInventoryConfig(config.id)}
                  className={`flex items-center gap-1 text-sm font-semibold px-3 py-1 rounded transition mt-2 border ${
                    isDarkMode
                      ? 'text-[#F5EC9B] border-[#F5EC9B] hover:bg-white/5'
                      : 'text-[#16634a] border-[#16634a] hover:bg-[#16634a] hover:text-white'
                  }`}
                  style={isDarkMode ? undefined : { background: '#e4f0ef' }}
                >
                  <Edit2 size={14} />
                  {config.hasInventory ? 'Unit level inventory' : 'Configure Unit'}
                </button>
              </div>

              {/* Right Section - Units Box and Edit Button */}
              <div className="ml-6 flex flex-col items-end gap-3">
                {/* Edit Button - Top Right */}
                <button
                  type="button"
                  onClick={() => handleEdit(config.id)}
                  className={`flex items-center gap-1 text-sm font-semibold px-3 py-1 rounded transition border ${
                    isDarkMode
                      ? 'text-[#F5EC9B] border-[#F5EC9B] hover:bg-white/5'
                      : 'text-[#16634a] border-[#16634a] hover:bg-[#16634a] hover:text-white'
                  }`}
                  style={isDarkMode ? undefined : { background: '#e4f0ef' }}
                >
                  <Edit2 size={14} />
                  Edit
                </button>

                {/* Units Box */}
                <div
                  className="w-24 h-24 rounded-lg flex flex-col items-center justify-center"
                  style={{
                    background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  }}
                >
                  <div
                    className="text-3xl font-bold mb-1"
                    style={{
                      background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 50%, #905E26 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    {config.totalUnits}
                  </div>
                  <div className="text-xs text-white">Units</div>
                </div>
              </div>
            </div>

            {/* Inventory Section - Colored Boxes */}
            <div className="mt-4 flex gap-4">
              {/* Available Box */}
              <div className="flex-1 bg-green-500 rounded-lg p-4 text-left">
                <div className="text-3xl font-bold text-white mb-1">{config.available}</div>
                <div className="text-sm text-black">Available</div>
              </div>
              
              {/* Reserved Box */}
              <div className="flex-1 bg-yellow-500 rounded-lg p-4 text-left">
                <div className="text-3xl font-bold text-white mb-1">{config.reserved}</div>
                <div className="text-sm text-black">Reserved</div>
              </div>
              
              {/* Sold Box */}
              <div className="flex-1 bg-red-500 rounded-lg p-4 text-left">
                <div className="text-3xl font-bold text-white mb-1">{config.sold}</div>
                <div className="text-sm text-black">Sold</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Building Details */}
      <div className="mb-6">
        <div className="font-semibold mb-2 text-base">Building Details</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* ROOMS */}
          <div className="flex flex-col gap-1">
            <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Rooms</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.roomtype || []).map((item: {id: string | number, value: string}) => (
                <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                  <input
                    type="checkbox"
                    checked={isChecked('buildingRooms', item.id)}
                    onChange={() => handleCheckbox('buildingRooms', item)}
                    className="mr-2 accent-[#007E67]"
                  />
                  {item.value}
                </label>
              ))}
            </div>
            <div className="mt-2">
              <label className="block text-xs font-semibold mb-1 flex items-center">Total Rooms
                <span className="ml-1 text-xs text-[#007E67] cursor-pointer" title="Total number of rooms including all types.">
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="#007E67" strokeWidth="2" /><text x="12" y="16" textAnchor="middle" fontSize="10" fill="#007E67">?</text></svg>
                </span>
              </label>
              <input name="totalRooms" value={buildingDetails.totalRooms || ''} onChange={handleBuildingDetailsChange} type="number" className="w-42 border border-[#E5E7EB] rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#007E67]" />
              <div className="mb-6"></div>
            </div>
          </div>
          {/* BASEMENT + FLOOR COVERING */}
          <div className="flex flex-col gap-2">
            <div>
              <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Basement</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.basementtype || []).map((item: {id: string | number, value: string}) => (
                  <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                    <input
                      type="checkbox"
                      checked={isChecked('basement', item.id)}
                      onChange={() => handleCheckbox('basement', item)}
                      className="mr-2 accent-[#007E67]"
                    />
                    {item.value}
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-2">
              <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Floor Covering</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.floorcovering || []).map((item: {id: string | number, value: string}) => (
                  <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                    <input
                      type="checkbox"
                      checked={isChecked('floorCovering', item.id)}
                      onChange={() => handleCheckbox('floorCovering', item)}
                      className="mr-2 accent-[#007E67]"
                    />
                    {item.value}
                  </label>
                ))}
              </div>
            </div>
          </div>
          {/* ARCHITECTURAL STYLE */}
          <div className="flex flex-col gap-1">
            <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Architectural Style</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.architecturalstyle || []).map((item: {id: string | number, value: string}) => (
                <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                  <input
                    type="checkbox"
                    checked={isChecked('architecturalStyle', item.id)}
                    onChange={() => handleCheckbox('architecturalStyle', item)}
                    className="mr-2 accent-[#007E67]"
                  />
                  {item.value}
                </label>
              ))}
            </div>
          </div>

          {/* NEW ROW: Property Status, Listing Type, Mortgage Type */}
          <div className="col-span-1 md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
            {/* Property Status */}
            <div className="flex flex-col gap-1">
              <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Property Status</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.propertystatus || []).map((item: {id: string | number, value: string}) => (
                  <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                    <input
                      type="checkbox"
                      checked={buildingDetails.propertyStatus?.includes(item.id)}
                      onChange={() => {
                        // For property status, make it single select like architectural style
                        setBuildingDetails((prev) => ({ 
                          ...prev, 
                          propertyStatus: [item.id] // Only allow one selection
                        }));
                      }}
                      className="mr-2 accent-[#007E67]"
                    />
                    {item.value}
                  </label>
                ))}
              </div>
            </div>
            {/* Listing Type */}
            <div className="flex flex-col gap-1">
              <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Listing Type</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.listingtype || []).map((item: {id: string | number, value: string}) => (
                  <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                    <input
                      type="checkbox"
                      checked={buildingDetails.listingType?.includes(item.id)}
                      onChange={() => {
                        const currentListing = buildingDetails.listingType || [];
                        const newListing = currentListing.includes(item.id)
                          ? currentListing.filter((id: any) => id !== item.id)
                          : [...currentListing, item.id];
                        setBuildingDetails((prev) => ({ ...prev, listingType: newListing }));
                      }}
                      className="mr-2 accent-[#007E67]"
                    />
                    {item.value}
                  </label>
                ))}
              </div>
            </div>
            {/* Mortgage Type */}
            <div className="flex flex-col gap-1">
              <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Mortgage Type</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.mortgagetype || []).map((item: {id: string | number, value: string}) => (
                  <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                    <input
                      type="radio"
                      name="mortgageType"
                      value={item.id}
                      checked={buildingDetails.mortgageType === item.id}
                      onChange={handleBuildingDetailsChange}
                      className="mr-2 accent-[#007E67]"
                    />
                    {item.value}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* HOA Fees (after new row) */}
          <div className="col-span-1 md:col-span-3 mt-2">
            <label className="block text-sm font-semibold mb-1">HOA Fees</label>
            <div className="flex items-center">
              <span className="px-3 py-2 bg-[#F3F3F3] border border-[#E5E7EB] rounded-l">$</span>
              <input 
                name="max_hoa_fees" 
                value={buildingDetails.max_hoa_fees} 
                onChange={handleBuildingDetailsChange} 
                type="number" 
                className="w-full border border-[#E5E7EB] rounded-l-none rounded-r px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007E67]" 
                placeholder="Enter HOA fee"
                min="0"
              />
            </div>
          </div>
          {/* EXTERIOR */}
          <div className="flex flex-col gap-1">
            <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Exterior</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.exteriortype || []).map((item: {id: string | number, value: string}) => (
                <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                  <input
                    type="checkbox"
                    checked={isChecked('exterior', item.id)}
                    onChange={() => handleCheckbox('exterior', item)}
                    className="mr-2 accent-[#007E67]"
                  />
                  {item.value}
                </label>
              ))}
            </div>
          </div>
          {/* ROOF */}
          <div className="flex flex-col gap-1">
            <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Roof</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.rooftype || []).map((item: {id: string | number, value: string}) => (
                <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                  <input
                    type="checkbox"
                    checked={isChecked('roof', item.id)}
                    onChange={() => handleCheckbox('roof', item)}
                    className="mr-2 accent-[#007E67]"
                  />
                  {item.value}
                </label>
              ))}
            </div>
          </div>
          {/* PARKING */}
          <div className="flex flex-col gap-1">
            <div className="mb-1 uppercase text-left text-sm text-gray-600 font-normal">Parking</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.parkingtype || []).map((item: {id: string | number, value: string}) => (
                <label key={item.id} className="flex items-center mb-1 text-sm text-gray-700 font-normal">
                  <input
                    type="checkbox"
                    checked={isChecked('parking', item.id)}
                    onChange={() => handleCheckbox('parking', item)}
                    className="mr-2 accent-[#007E67]"
                  />
                  {item.value}
                </label>
              ))}
            </div>
            <div className="mt-2 w-full">
              <label className="block text-xs font-semibold mb-1">Parking Spaces</label>
              <input name="parkingSpaces" value={buildingDetails.parkingSpaces || ''} onChange={handleBuildingDetailsChange} type="number" className="w-42 border border-[#E5E7EB] rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#007E67]" />
            </div>
          </div>
        </div>
      </div>

      {/* Unit Inventory Modal */}
      {selectedInventoryConfig && (
        <UnitInventoryModal
          isOpen={!!selectedInventoryConfig}
          onClose={() => setSelectedInventoryConfig(null)}
          unitType={unitConfigurations.find((c) => c.id === selectedInventoryConfig)?.name || ''}
          totalUnits={parseInt(unitConfigurations.find((c) => c.id === selectedInventoryConfig)?.totalUnits || '0')}
          onSave={(inventory) => {
            setUnitInventories((prev) => ({
              ...prev,
              [selectedInventoryConfig]: inventory,
            }));
            // Update the configuration's inventory status
            setUnitConfigurations((prev) =>
              prev.map((config) =>
                config.id === selectedInventoryConfig
                  ? {
                      ...config,
                      hasInventory: true,
                      available: inventory.filter((item) => item.status === 'Available').length,
                      reserved: inventory.filter((item) => item.status === 'Reserved').length,
                      sold: inventory.filter((item) => item.status === 'Sold').length,
                    }
                  : config
              )
            );
          }}
          initialInventory={unitInventories[selectedInventoryConfig] || []}
        />
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 pt-4">
        <button
          onClick={handleBack}
          className="px-6 py-2 border border-[#16634a] text-[#16634a] rounded-lg font-semibold hover:bg-gray-50"
        >
          Back
        </button>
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
            background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default UnitConfigurations;

