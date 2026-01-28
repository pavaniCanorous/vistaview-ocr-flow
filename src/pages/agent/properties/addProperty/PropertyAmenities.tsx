import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../../../utils/api';
import { useMasterData } from './hooks/useMasterDataContext';
import Skeleton from '@mui/material/Skeleton'; // or your own skeleton loader
import { useDarkMode } from '../../../../contexts/DarkModeContext';


interface MasterDataItem {
  id: string | number;
  value: string;
}


const PropertyAmenities: React.FC<{
  initialValues: any;
  locationData?: any;
  projectName?: string;
  onBack: (values: any) => void;
  onSaveDraft: (values: any) => void;
  onNext: (values: any) => void;
}> = ({ initialValues, locationData, projectName, onBack, onSaveDraft, onNext }) => {
  const { id } = useParams<{ id: string }>();
  const { isDarkMode } = useDarkMode();
  const [selectedAppliances, setSelectedAppliances] = useState<(string|number)[]>([]);
  const [selectedIndoorFeatures, setSelectedIndoorFeatures] = useState<(string|number)[]>([]);
  const [selectedOutdoorAmenities, setSelectedOutdoorAmenities] = useState<(string|number)[]>([]);
  const [selectedView, setSelectedView] = useState<(string|number)[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<(string|number)[]>([]);
  const [stories, setStories] = useState('');
  const [otherFeature, setOtherFeature] = useState('');
  const [otherFeatures, setOtherFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { masterData, loading: masterDataLoading, fetchMasterData } = useMasterData();

  useEffect(() => {
    fetchMasterData(['appliancetype', 'indoorfeature', 'outdooramenity', 'viewtype', 'communitytype']);
  }, [fetchMasterData]);

  useEffect(() => {
    if(initialValues){
      setSelectedAppliances(
        Array.isArray(initialValues.appliances)
          ? initialValues.appliances.map((item: any) => typeof item === 'object' ? item.id : item)
          : []
      );
      setSelectedIndoorFeatures(
        Array.isArray(initialValues.indoorFeatures)
          ? initialValues.indoorFeatures.map((item: any) => typeof item === 'object' ? item.id : item)
          : []
      );
      setSelectedOutdoorAmenities(
        Array.isArray(initialValues.outdoorAmenities)
          ? initialValues.outdoorAmenities.map((item: any) => typeof item === 'object' ? item.id : item)
          : []
      );
      setSelectedView(
        Array.isArray(initialValues.view)
          ? initialValues.view.map((item: any) => typeof item === 'object' ? item.id : item)
          : []
      );
      setSelectedCommunity(
        Array.isArray(initialValues.community)
          ? initialValues.community.map((item: any) => typeof item === 'object' ? item.id : item)
          : []
      );
      setStories(initialValues.stories || '');
      setOtherFeatures(initialValues.other_features || initialValues.otherFeatures || []);
    }
  }, [initialValues]);

  // Function to remove an other feature by index
  const removeOtherFeature = (index: number) => {
    setOtherFeatures(prev => prev.filter((_, i) => i !== index));
  };

  // Format address for multiple units header
  const formatAddress = () => {
    if (!locationData) return '';
    const parts = [
      locationData.address,
      locationData.city_detail?.name || locationData.city,
      locationData.state_detail?.name || locationData.state,
      locationData.postalCode,
      locationData.country_detail?.name || locationData.country,
    ].filter(Boolean);
    return parts.join(', ') || 'No address provided';
  };

  // Utility to update checked state based on key-value map
  const updateChecked = (items: MasterDataItem[], checkedMap: Record<string, boolean>) =>
    items.map((item: MasterDataItem) => ({
      ...item,
      checked: checkedMap[item.id] ?? false,
    }));

  // Usage: setAppliances(prev => updateChecked(prev, checkedValues));
  // setIndoorFeatures(prev => updateChecked(prev, checkedValues));
  // setOutdoorAmenities(prev => updateChecked(prev, checkedValues));
  // setView(prev => updateChecked(prev, checkedValues));
  // setCommunity(prev => updateChecked(prev, checkedValues));

  const handleNext = () => {
    const finalAmenities = {
      appliances: Array.from(new Set(selectedAppliances)),
      indoorFeatures: Array.from(new Set(selectedIndoorFeatures)),
      outdoorAmenities: Array.from(new Set(selectedOutdoorAmenities)),
      view: Array.from(new Set(selectedView)),
      community: Array.from(new Set(selectedCommunity)),
      stories,
      otherFeatures,
    };
    onNext(finalAmenities);
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    const finalAmenities = {
      appliances: Array.from(new Set(selectedAppliances)),
      indoorFeatures: Array.from(new Set(selectedIndoorFeatures)),
      outdoorAmenities: Array.from(new Set(selectedOutdoorAmenities)),
      view: Array.from(new Set(selectedView)),
      community: Array.from(new Set(selectedCommunity)),
      stories,
      otherFeatures,
    };
    await onSaveDraft(finalAmenities);
    setLoading(false);
  };

  return (
    <div className={`w-full py-8 px-8 relative ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-700 rounded-full animate-spin" />
        </div>
      )}
      
      {/* Project Information Header - Only for multiple units */}
      {locationData && (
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
      )}

      {/* Original header - Only for single units */}
      {!locationData && (
        <>
          <div className={`text-2xl font-semibold mb-1 mt-2 ${isDarkMode ? 'text-white' : ''}`}>Add your property amenities</div>
          <div className={`text-base mb-0 ${isDarkMode ? 'text-white/80' : 'text-[#222]'}`}>{initialValues?.address}, {initialValues?.city_detail?.name}, {initialValues?.state_detail?.name}, {initialValues?.country_detail?.name}, {initialValues?.postalCode}</div>
          <div className={`text-base mb-4 ${isDarkMode ? 'text-white/80' : 'text-[#222]'}`}>Property type : <span className="font-bold">{initialValues?.propertyType?.name}</span></div>
        </>
      )}
      <div className={`text-xl font-bold mb-2 mt-6 ${isDarkMode ? 'text-white' : ''}`}>Amenities</div>
      <div className={`text-sm mb-4 ${isDarkMode ? 'text-white/70' : 'text-[#444]'}`}>Share which amenities are available at your property</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div>
            <div className={`mb-2 text-sm uppercase text-left ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>Appliances</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.appliancetype || []).map((item: any) => (
                <label key={item.id} className={`flex items-center mb-1 text-sm ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                  <input
                    type="checkbox"
                    className="mr-2 accent-[#007E67]"
                    checked={selectedAppliances.includes(item.id)}
                    onChange={() => {
                      setSelectedAppliances(prev =>
                        prev.includes(item.id)
                          ? prev.filter(id => id !== item.id)
                          : [...prev, item.id]
                      );
                    }}
                  />
                  {item.value}
                </label>
              ))}
            </div>
        </div>
        <div>
            <div className={`mb-2 text-sm uppercase text-left ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>Indoor Features</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.indoorfeature || []).map((item: any) => (
                <label key={item.id} className={`flex items-center mb-1 text-sm ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                  <input
                    type="checkbox"
                    className="mr-2 accent-[#007E67]"
                    checked={selectedIndoorFeatures.includes(item.id)}
                    onChange={() =>  { 
                      setSelectedIndoorFeatures(prev =>
                        prev.includes(item.id)
                          ? prev.filter(id => id !== item.id)
                          : [...prev, item.id]
                      );
                    }}      
                  />
                  {item.value}
                </label>
              ))}
            </div>
        </div>
        <div>
            <div className={`mb-2 text-sm uppercase text-left ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>Outdoor Amenities</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.outdooramenity || []).map((item: any) => (
                <label key={item.id} className={`flex items-center mb-1 text-sm ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                  <input
                    type="checkbox"
                    className="mr-2 accent-[#007E67]"
                    checked={selectedOutdoorAmenities.includes(item.id)}
                    onChange={() => {
                      setSelectedOutdoorAmenities(prev =>
                        prev.includes(item.id)
                          ? prev.filter(id => id !== item.id)
                          : [...prev, item.id]
                      );
                    }}
                  />
                  {item.value}
                </label>
              ))}
            </div>
        </div>
        <div>
        <div className={`mb-2 text-sm uppercase text-left mt-0 ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}># of stories</div>
        <input
          type="text"
          className={`border rounded px-3 py-2 w-42 ${isDarkMode ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60' : 'border-[#B0B0B0] bg-white text-gray-900'}`}
          value={stories}
          onChange={e => setStories(e.target.value)}
        />
        </div>
      </div>
      {/* Change grid to 3 columns for View/Community/Empty */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
        <div>
          <div className={`mb-2 text-sm uppercase text-left ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>View</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.viewtype || []).map((item: any) => (
              <label key={item.id} className={`flex items-center mb-1 text-sm font-normal ${isDarkMode ? 'text-white/90' : 'text-gray-800'}`}>
                <input
                  type="checkbox"
                  className="mr-2 accent-[#007E67]"
                  checked={selectedView.includes(item.id)}
                  onChange={() => {
                    setSelectedView(prev =>
                      prev.includes(item.id)
                        ? prev.filter(id => id !== item.id)
                        : [...prev, item.id]
                    );
                  }}
                />
                {item.value}
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className={`mb-2 text-sm uppercase text-left ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>Community</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {masterDataLoading ? <Skeleton variant="rectangular" width={210} height={60} /> : (masterData.communitytype || []).map((item: any) => (
              <label key={item.id} className={`flex items-center mb-1 text-sm font-normal ${isDarkMode ? 'text-white/90' : 'text-gray-800'}`}>
                <input
                  type="checkbox"
                  className="mr-2 accent-[#007E67]"
                  checked={selectedCommunity.includes(item.id)}
                  onChange={() => {
                    setSelectedCommunity(prev =>
                      prev.includes(item.id)
                        ? prev.filter(id => id !== item.id)
                        : [...prev, item.id]
                    );
                  }}
                />
                {item.value}
              </label>
            ))}
          </div>
        </div>
        {/* Third column intentionally left empty */}
        <div></div>
      </div>
      <div className={`mb-2 text-sm font-semibold text-left ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Other feature</div>
      <div className="flex gap-4 mb-2 max-w-xl">
        <input
          type="text"
          className={`border rounded px-3 py-2 flex-1 ${isDarkMode ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60' : 'border-[#B0B0B0] bg-white text-gray-900'}`}
          value={otherFeature}
          onChange={e => setOtherFeature(e.target.value)}
        />
        <button type="button" className="w-32 py-2 rounded text-white font-semibold bg-gradient-to-r from-[#004236] to-[#007E67] shadow" onClick={() => {
          if (otherFeature.trim()) {
            setOtherFeatures(prev => [...prev, otherFeature.trim()]);
            setOtherFeature('');
          }
        }}>Add</button>
      </div>
      {otherFeatures && otherFeatures.length > 0 && (
        <div className="flex flex-wrap gap-2 max-w-4xl">
          {otherFeatures.map((f, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-1 rounded-full"
              style={{
                background: '#85C6BA',
                color: 'var(--Primary-Green, #004236)',
                fontWeight: 400,
                fontSize: '0.95rem',
                lineHeight: 1.2,
              }}
            >
              <span>{f}</span>
              <button
                type="button"
                onClick={() => removeOtherFeature(i)}
                className="ml-1"
                style={{
                  color: 'var(--Primary-Green, #004236)',
                  fontSize: '1.5em',
                  fontWeight: 400,
                  lineHeight: 1,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                }}
                aria-label={`Remove ${f}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-end gap-4 mt-8 mb-8">
        {!id && (
          <button
            onClick={handleSaveDraft}
            className={`px-6 py-2 border rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
              isDarkMode ? 'border-[#F5EC9B] text-[#F5EC9B] hover:bg-white/5' : 'border-[#007E67] text-[#007E67] bg-white hover:bg-[#F3F3F3]'
            }`}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save as draft'}
          </button>
        )}
        <button onClick={handleNext} className="px-6 py-2 rounded text-white font-semibold bg-gradient-to-r from-[#004236] to-[#007E67] shadow hover:opacity-90">Next</button>
      </div>
    </div>
  );
};

export default PropertyAmenities; 