import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DesktopPropertyDetailsUI from '../../../PropertyDetails/DesktopPropertyDetailsUI';
import api from '../../../../utils/api';
import ButtonLoader from '../../../../components/ButtonLoader';
import successImg from '../../../../assets/images/success-img.svg';

interface MultipleUnitPropertyReviewProps {
  initialValues: any;
  locationData?: any;
  projectName?: string;
  onBack: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onUnpublish?: () => void;
}

const MultipleUnitPropertyReview: React.FC<MultipleUnitPropertyReviewProps> = ({
  initialValues,
  locationData = {},
  projectName = '',
  onBack,
  onSaveDraft,
  onPublish,
  onUnpublish,
}) => {
  const [loading, setLoading] = useState<'draft' | 'publish' | 'unpublish' | null>(null);
  const [selectedConfigId, setSelectedConfigId] = useState<string | null>(null);
  const { id } = useParams<{ id: string }>();
  const [masterData, setMasterData] = useState<any>({
    appliances: [],
    outdoorAmenities: [],
    view: [],
    community: [],
    basementtype: [],
    architecturalstyle: [],
    floorcovering: [],
  });

  const unitConfigurations = initialValues.unitConfigurations || [];

  // Set first configuration as selected by default
  useEffect(() => {
    if (unitConfigurations.length > 0 && !selectedConfigId) {
      setSelectedConfigId(unitConfigurations[0].id);
    }
  }, [unitConfigurations, selectedConfigId]);

  useEffect(() => {
    api.post('/common/master/list/', {
      tables: ['appliancetype', 'outdooramenity', 'indoorfeature', 'viewtype', 'communitytype', 'roomtype', 'basementtype', 'architecturalstyle', 'floorcovering', 'propertystatus']
    }).then((response: any) => {
      setMasterData({
        appliances: response.data.appliancetype || [],
        outdoorAmenities: response.data.outdooramenity || [],
        indoorFeatures: response.data.indoorfeature || [],
        view: response.data.viewtype || [],
        community: response.data.communitytype || [],
        roomtype: response.data.roomtype || [],
        basementtype: response.data.basementtype || [],
        architecturalstyle: response.data.architecturalstyle || [],
        floorcovering: response.data.floorcovering || [],
        propertystatus: response.data.propertystatus || [],
      });
    });
  }, []);

  // Helper to map selected IDs to display names using master data
  function toNameArray(ids: any[] = [], masterList: any[] = []) {
    return ids.map(item => {
      const id = typeof item === 'object' && item !== null ? item.id : item;
      const value = typeof item === 'object' && item !== null ? (item.value || item.name) : null;
      
      if (value) {
        return { id, name: value };
      }
      
      const found = masterList.find(masterItem => masterItem.id === id);
      return found ? { id, name: found.value || found.name } : { id, name: String(id) };
    });
  }

  // Format address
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

  // Map unit configuration to PropertyDetails format for DesktopPropertyDetailsUI
  function mapConfigToPropertyDetails(config: any, buildingDetails: any): any {
    const normalizeRooms = (rooms: any[] = []) => {
      if (!rooms || rooms.length === 0) return [];
      
      return rooms.map((room: any) => {
        if (room && typeof room === 'object' && room.name && room.value) {
          return room;
        }
        
        if (masterData.roomtype && masterData.roomtype.length > 0) {
          const found = masterData.roomtype.find((item: any) => {
            return item.id === room.id || item.id === room;
          });
          
          if (found) {
            return {
              id: found.id,
              name: found.value,
              value: found.value
            };
          }
          
          if (room.id && !room.name && !room.value) {
            const foundById = masterData.roomtype?.find((item: any) => item.id === room.id);
            if (foundById) {
              return {
                id: foundById.id,
                name: foundById.value,
                value: foundById.value
              };
            }
          }
        }
        
        return { id: room, name: 'Room', value: 'Room' };
      });
    };

    const getPropertyStatusName = (statusIds: any[] = []) => {
      if (!statusIds || statusIds.length === 0) {
        return 'For Sale';
      }
      
      const statusId = statusIds[0];
      
      if (masterData.propertystatus && masterData.propertystatus.length > 0) {
        const found = masterData.propertystatus.find((item: any) => {
          return item.id === statusId;
        });
        if (found) {
          return found.value;
        }
      }
      
      return 'For Sale';
    };

    const propertyStatusName = getPropertyStatusName(buildingDetails?.propertyStatus || initialValues.propertyStatus || []);

    // Parse carpet area range
    const carpetRange = config.carpetAreaRange?.split(' - ').map((s: string) => parseFloat(s.trim())) || [];
    const carpetAreaMin = carpetRange[0] || null;
    const carpetAreaMax = carpetRange[1] || null;
    const avgCarpetArea = carpetAreaMin && carpetAreaMax ? (carpetAreaMin + carpetAreaMax) / 2 : (config.totalSqft ? parseFloat(config.totalSqft) : 0);

    // Parse price - handle formats like "3.96 Cr", "50 L", "5000000"
    let sellingPrice = 0;
    if (config.price) {
      const priceStr = config.price.toString().trim();
      if (priceStr.toLowerCase().includes('cr')) {
        const num = parseFloat(priceStr.replace(/[^\d.]/g, ''));
        sellingPrice = num * 10000000; // Convert Crores to actual value
      } else if (priceStr.toLowerCase().includes('l') || priceStr.toLowerCase().includes('lakh')) {
        const num = parseFloat(priceStr.replace(/[^\d.]/g, ''));
        sellingPrice = num * 100000; // Convert Lakhs to actual value
      } else {
        sellingPrice = parseFloat(priceStr.replace(/[^\d.]/g, '')) || 0;
      }
    }

    return {
      property_id: initialValues.property_id || initialValues.id || '',
      name: config.name || projectName || initialValues.name || 'Unit Configuration',
      status: initialValues.status || 'draft',
      property_status: propertyStatusName,
      listing_type: initialValues.listingType || 'For Sale',
      selling_price: sellingPrice,
      max_hoa_fees: buildingDetails?.max_hoa_fees ? Number(buildingDetails.max_hoa_fees) : '',
      agent: { 
        id: initialValues.agent?.user_id || initialValues.builder?.user_id, 
        name: initialValues.agent?.username || initialValues.builder?.username || 'Builder',
        profile_photo_url: initialValues.agent?.profile_photo_url || initialValues.builder?.profile_photo_url
      },
      home_type: locationData.propertyType_detail?.name || locationData.propertyType || 'Multiple Units',
      address: locationData.address || initialValues.address || '',
      unit_number: '',
      city: locationData.city_detail?.name || locationData.city || '',
      state: locationData.state_detail?.name || locationData.state || '',
      country: locationData.country_detail?.name || locationData.country || '',
      postal_code: locationData.postalCode || initialValues.postalCode || '',
      latitude: locationData.lat ? Number(locationData.lat) : 0,
      longitude: locationData.lng ? Number(locationData.lng) : 0,
      lot_size: initialValues.totalLandArea ? Number(initialValues.totalLandArea) : 0,
      lot_size_uom: initialValues.totalLandAreaUnit || 'Sq. Ft.',
      total_sqft: avgCarpetArea || (config.totalSqft ? parseFloat(config.totalSqft) : 0),
      basement_sqft: initialValues.basementSqft ? Number(initialValues.basementSqft) : 0,
      year_built: new Date().getFullYear(),
      bedrooms: '0', // Unit configurations don't have bedrooms
      full_bathrooms: '0',
      half_bathrooms: '0',
      details: initialValues.details || '',
      total_rooms: buildingDetails?.totalRooms || '0',
      parking_spaces: buildingDetails?.parkingSpaces || '0',
      num_stories: initialValues.stories || '1',
      view_count: 0,
      mainphoto_url: config.property_photos?.[0]?.url || config.property_photos?.[0]?.url || '',
      photos: {
        "count": config.property_photos?.length || 0,
        "results": (config.property_photos || []).map((photo: any) => ({
          id: photo.id,
          url: photo.url,
          type: 'photo',
          isMain: photo.main_photo || false,
          name: photo.caption || 'Property Photo',
          sort_order: photo.sort_order || 0
        }))
      },
      videos: config.property_videos || [],
      property_floorplans: config.property_floorplans || [],
      virtual_tours: config.property_virtual_tours || [],
      outdoor_amenities: toNameArray(initialValues.outdoorAmenities || [], masterData.outdoorAmenities),
      indoor_features: toNameArray(initialValues.indoorFeatures || [], masterData.indoorFeatures),
      appliance_types: toNameArray(initialValues.appliances || [], masterData.appliances),
      view_types: toNameArray(initialValues.view || [], masterData.view),
      community_types: toNameArray(initialValues.community || [], masterData.community),
      is_saved: false,
      architectural_styles: toNameArray(buildingDetails?.architecturalStyle || [], masterData.architecturalstyle || []),
      building_rooms: normalizeRooms(buildingDetails?.buildingRooms || []),
      exterior: buildingDetails?.exterior || [],
      floor_coverings: toNameArray(buildingDetails?.floorCovering || [], masterData.floorcovering || []),
      basement_types: toNameArray(buildingDetails?.basement || [], masterData.basementtype || []),
      parking: buildingDetails?.parking || [],
      roof: buildingDetails?.roof || [],
      property_type: { 
        id: locationData.propertyType_detail?.id || locationData.propertyType, 
        name: locationData.propertyType_detail?.name || locationData.propertyType || 'Multiple Units'
      },
    };
  }

  const selectedConfig = unitConfigurations.find((config: any) => config.id === selectedConfigId);
  const buildingDetails = initialValues.buildingDetails || {};

  return (
    <div className="w-full px-2 py-8 relative">
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-700 rounded-full animate-spin" />
        </div>
      )}
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <div className="text-2xl font-bold mb-1">Review and publish your listing</div>
          <div className="text-base text-[#222] mb-0">{formatAddress()}</div>
          <div className="text-base text-[#222] mb-4">
            Property type : <span className="font-bold">{locationData.propertyType_detail?.name || locationData.propertyType || 'Multiple Units'}</span>
          </div>
        </div>
        <div className="flex gap-4 mt-4 md:mt-0">
          {!id && (
            <button
              onClick={async () => {
                setLoading('draft');
                await onSaveDraft();
                await new Promise(res => setTimeout(res, 500));
                setLoading(null);
              }}
              className="px-6 py-2 border border-[#007E67] rounded text-[#007E67] font-semibold bg-white hover:bg-[#F3F3F3] disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading === 'draft' || loading === 'publish' || loading === 'unpublish'}
            >
              {loading === 'draft' ? <ButtonLoader text="Saving..." /> : 'Save as draft'}
            </button>
          )}
          {id && initialValues?.status === 'published' && onUnpublish && (
            <button
              onClick={async () => {
                setLoading('unpublish');
                await onUnpublish();
                await new Promise(res => setTimeout(res, 500));
                setLoading(null);
              }}
              className="px-6 py-2 border border-red-600 rounded text-red-600 font-semibold bg-white hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading === 'draft' || loading === 'publish' || loading === 'unpublish'}
            >
              {loading === 'unpublish' ? <ButtonLoader text="Unpublishing..." /> : 'Unpublish'}
            </button>
          )}
          <button
            onClick={async () => {
              setLoading('publish');
              await onPublish();
              await new Promise(res => setTimeout(res, 500));
              setLoading(null);
            }}
            className="px-6 py-2 rounded text-white font-semibold bg-gradient-to-r from-[#004236] to-[#007E67] shadow disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading === 'draft' || loading === 'publish' || loading === 'unpublish'}
          >
            {loading === 'publish' ? <ButtonLoader text="Publishing..." /> : 'Publish'}
          </button>
        </div>
      </div>

      {/* Unit Configuration Tabs */}
      {unitConfigurations.length > 0 ? (
        <>
          <div className="mb-6 border-b border-gray-200">
            <div className="flex gap-2 overflow-x-auto">
              {unitConfigurations.map((config: any) => (
                <button
                  key={config.id}
                  onClick={() => setSelectedConfigId(config.id)}
                  className={`px-4 py-2 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    selectedConfigId === config.id
                      ? 'border-[#007E67] text-[#007E67]'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {config.name || `Configuration ${config.id}`}
                </button>
              ))}
            </div>
          </div>

          {/* Property Details for Selected Configuration */}
          {selectedConfig && (
            <DesktopPropertyDetailsUI
              property={mapConfigToPropertyDetails(selectedConfig, buildingDetails)}
              preview={'yes'}
              activeTab="overview"
              setActiveTab={() => {}}
              onToggleSave={() => {}}
            />
          )}
        </>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">No unit configurations found</p>
          <p className="text-sm">Please add unit configurations before reviewing.</p>
        </div>
      )}

      {/* Loading Modal */}
      {(loading === 'draft' || loading === 'publish' || loading === 'unpublish') && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 flex flex-col items-center">
            <ButtonLoader text={
              loading === 'draft' ? 'Saving...'
              : loading === 'publish' ? 'Publishing...'
              : loading === 'unpublish' ? 'Unpublishing...'
              : ''
            } />
          </div>
        </div>
      )}
    </div>
  );
};

export default MultipleUnitPropertyReview;

