import React, { use, useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';
import Header from '../../../../components/Header';
import PropertyLocation from '../../../agent/properties/addProperty/PropertyLocation';
import PropertyInfo from '../../../agent/properties/addProperty/PropertyInfo';
import BuilderProjectDetails from './BuilderProjectDetails';
import UnitConfigurations from './UnitConfigurations';
import PropertyMedia from '../../../agent/properties/addProperty/PropertyMedia';
import PropertyAmenities from '../../../agent/properties/addProperty/PropertyAmenities';
import PropertyContactInfo from '../../../agent/properties/addProperty/PropertyContactInfo';
import PropertyReview, { PublishSuccessModal } from '../../../agent/properties/addProperty/PropertyReview';
import MultipleUnitPropertyReview from './MultipleUnitPropertyReview';
import api from '../../../../utils/api';
import { AGENT_API_BASE_URL, PROPERTY_API_BASE_URL } from '../../../../config/api.config';
import { showGlobalToast } from '../../../../utils/toast';
import { useContext } from 'react';
import { ToastContext } from '../../../../App';
import { useAuthData } from '../../../../contexts/AuthContext';
import { useDarkMode } from '../../../../contexts/DarkModeContext';
import { MasterDataProvider } from '../../../agent/properties/addProperty/hooks/useMasterDataContext';
import ButtonLoader from '../../../../components/ButtonLoader';

const SINGLE_UNIT_STEPS = [
  { id: 1, name: 'Location', key: 'location' },
  { id: 2, name: 'Property Info', key: 'info' },
  { id: 3, name: 'Media', key: 'media' },
  { id: 4, name: 'Amenities', key: 'amenities' },
  { id: 5, name: 'Contact Info', key: 'contact' },
  { id: 6, name: 'Review', key: 'review' },
];

const MULTIPLE_UNITS_STEPS = [
  { id: 1, name: 'Project Location', key: 'location' },
  { id: 2, name: 'Builder & Project Details', key: 'details' },
  { id: 3, name: 'Unit Configurations', key: 'units' },
  { id: 4, name: 'Amenities', key: 'amenities' },
  { id: 5, name: 'Media', key: 'media' },
  { id: 6, name: 'Pricing & Sales', key: 'pricing' },
  { id: 7, name: 'Review', key: 'review' },
];

const AddOrUpdatePropertyWizard: React.FC = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const initialData = location.state?.initialData || {};
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);   
  const { isDarkMode } = useDarkMode();
  const [userData, setUserData] = useState<any>(null);
  const [isLoadingProperty, setIsLoadingProperty] = useState(false);

  const builderId = useAuthData().user?.user_id;
  
  // Listing type state - determines which flow to use
  const [listingType, setListingType] = useState<string>('Project (Multiple Units)');
  const [projectName, setProjectName] = useState<string>('');
  const [showListingTypeDropdown, setShowListingTypeDropdown] = useState(false);
  const listingTypeDropdownRef = useRef<HTMLDivElement>(null);
  
  // Determine which steps to use based on listing type
  const isMultipleUnits = listingType === 'Project (Multiple Units)';
  const STEPS = isMultipleUnits ? MULTIPLE_UNITS_STEPS : SINGLE_UNIT_STEPS;
  
  // Fallback to global toast if context is not available
  const showToastMessage = (message: string, duration?: number) => {
    if (showToast && typeof showToast === 'function') {
      showToast(message, duration);
    } else {
      showGlobalToast(message, duration);
    }
  };

  const [locationData, setLocationData] = useState({
    address: initialData.streetAddress || '',
    lat: initialData.lat || 18.5601, // default Punta Cana
    lng: initialData.lng || -68.3725,
    city: initialData.city?.name || '',
    state: initialData.state?.name || '',
    postalCode: initialData.postalCode || '',
    country: initialData.country?.name || '',
    city_detail: initialData.city || null,
    state_detail: initialData.state|| null,
    country_detail: initialData.country || null,
    propertyType: initialData.propertyType || '',
    propertyType_detail: initialData.propertyType_detail || null,
    unitNumber: initialData.unitNumber || '',
  });
  const handleLocationDataChange = (updates: Partial<typeof locationData>) => {
    setLocationData(prev => ({ ...prev, ...updates }));
  };

  const [propertyInfoData, setPropertyInfoData] = useState<any>({});

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (listingTypeDropdownRef.current && !listingTypeDropdownRef.current.contains(event.target as Node)) {
        setShowListingTypeDropdown(false);
      }
    }
    if (showListingTypeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showListingTypeDropdown]);

  const handleLocationConfirm = () => {
    console.log("locationData", locationData);
    setPropertyInfoData({
      ...propertyInfoData,
      city: locationData.city_detail?.id || '',
      state: locationData.state_detail?.id || '',
      country: locationData.country_detail?.id || '',
      postalCode: locationData.postalCode,
      city_detail: locationData.city_detail,
      state_detail: locationData.state_detail,
      country_detail: locationData.country_detail,
      propertyType: locationData.propertyType_detail || locationData.propertyType,
      propertyType_detail: locationData.propertyType_detail || null,
      address: locationData.address,
      lat: locationData.lat,
      lng: locationData.lng,
      unitNumber: locationData.unitNumber,
    });
    setStep(2); // Go to next step (PropertyDetails)
  };

  const handleChangeLocation = () => {
    console.log('User wants to change location on map');
  };

  useEffect(() => {
    getUser();
  }, []);

  // Scroll to top whenever step changes
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll('.scrollable, [data-scrollable]').forEach(el => {
      if ('scrollTop' in el) (el as HTMLElement).scrollTop = 0;
    });
    console.log('Desktop wizard: ScrollToTop triggered for step', step);
  }, [step]);

  const getUser = async () => {
    const response = await api.get('/common/profile-subscription/');
    if(response?.data?.status_code === 200){
        if(response?.data?.data?.profile){
            setUserData(response?.data?.data?.profile);   
            setPropertyInfoData({
              ...propertyInfoData,
              builder: response?.data?.data?.profile
            })
        }
    }
  }

  const handleSelectOnMap = (lat: number, lng: number) => {
    console.log('Desktop handleSelectOnMap: Updating coordinates to:', { lat, lng });
    handleLocationDataChange({ lat, lng });
  };

  // Helper function to map unit configurations to API format
  const mapUnitConfigurationsToAPI = (unitConfigurations: any[], unitInventories: any) => {
    return unitConfigurations.map((config: any) => {
      // Parse carpet area range (e.g., "500 - 800")
      const carpetRange = config.carpetAreaRange?.split(' - ').map((s: string) => parseFloat(s.trim())) || [];
      const carpetAreaMin = carpetRange[0] || null;
      const carpetAreaMax = carpetRange[1] || null;

      // Parse built-up area (e.g., "600 - 900")
      const builtUpRange = config.builtUpArea?.split(' - ').map((s: string) => parseFloat(s.trim())) || [];
      const builtUpArea = builtUpRange[0] || parseFloat(config.builtUpArea) || null;

      // Parse price (e.g., "3.96 Cr" -> 39600000)
      const parsePrice = (priceStr: string) => {
        if (!priceStr) return null;
        const cleaned = priceStr.replace(/[^\d.]/g, '');
        const num = parseFloat(cleaned);
        if (priceStr.toLowerCase().includes('cr') || priceStr.toLowerCase().includes('crore')) {
          return num * 10000000;
        } else if (priceStr.toLowerCase().includes('l') || priceStr.toLowerCase().includes('lakh')) {
          return num * 100000;
        }
        return num;
      };

      // Get unit details from inventory
      const inventory = unitInventories[config.id] || [];
      const unitDetails = inventory.map((unit: any) => ({
        tower: unit.tower || '',
        floor_no: parseInt(unit.floorNo) || null,
        unit_no: unit.unitNo || '',
        price: parsePrice(unit.exactPrice) || parsePrice(config.price),
        status: unit.status?.toLowerCase() || 'available',
        facing: unit.facing || null,
      }));

      // Parse towers (can be string or array)
      let towers: string[] = [];
      if (Array.isArray(config.towers)) {
        towers = config.towers;
      } else if (typeof config.towers === 'string') {
        towers = [config.towers];
      }

      return {
        configuration_name: config.name || '',
        carpet_area_min: carpetAreaMin,
        carpet_area_max: carpetAreaMax,
        built_up_area: builtUpArea,
        total_sqft: parseFloat(config.totalSqft) || null,
        units_to_configure: parseInt(config.totalUnits) || null,
        towers: towers,
        price: parsePrice(config.price),
        bedrooms: config.bedrooms ? parseInt(config.bedrooms) : null,
        full_bathrooms: config.fullBathrooms ? parseInt(config.fullBathrooms) : null,
        half_bathrooms: config.halfBathrooms ? parseInt(config.halfBathrooms) : null,
        unit_details: unitDetails.length > 0 ? unitDetails : undefined,
      };
    });
  };

  // Add saveProperty function here
  const saveProperty = async (values: any, status: string) => {
    setIsLoadingProperty(true);
    try {
      // For multiple units, use the new API endpoint
      if (isMultipleUnits) {

        // --- PHOTO SORTING LOGIC ---
        let property_photos = Array.isArray(values.property_photos) ? [...values.property_photos] : [];
        const mainIndex = property_photos.findIndex((p: any) => p.isMain || p.main_photo);
        if (mainIndex !== -1) {
          property_photos[mainIndex] = { ...property_photos[mainIndex], main_photo: true, sort_order: 1 };
          let sort = 2;
          for (let i = 0; i < property_photos.length; i++) {
            if (i !== mainIndex) {
              property_photos[i] = { ...property_photos[i], main_photo: false, sort_order: sort++ };
            }
          }
        } else {
          property_photos = property_photos.map((p: any, i: number) => ({ ...p, main_photo: false, sort_order: i + 1 }));
        }

        // Map unit configurations
        const unitConfigurations = values.unitConfigurations || [];
        const unitInventories = values.unitInventories || {};
        const mappedUnitConfigurations = mapUnitConfigurationsToAPI(unitConfigurations, unitInventories);

        // Build the API payload
        // Ensure we use IDs from detail objects (API expects IDs, not names)
        const countryId = locationData.country_detail?.id;
        const stateId = locationData.state_detail?.id;
        const cityId = locationData.city_detail?.id;
        const propertyTypeId = locationData.propertyType_detail?.id || values.propertyType?.id;

        // Validate required location fields
        if (!countryId || !stateId || !cityId) {
          showToastMessage('Please ensure country, state, and city are properly selected in the Location step.', 5000);
          return;
        }

        const propertyData = {
          status: status,
          agent: builderId,
          property_type: propertyTypeId,
          name: projectName || values.name || locationData.address || 'Project',
          address: locationData.address || '',
          country: countryId,
          state: stateId,
          city: cityId,
          postal_code: locationData.postalCode || values.postalCode || '',
          latitude: locationData.lat ? parseFloat(locationData.lat) : 18.5601,
          longitude: locationData.lng ? parseFloat(locationData.lng) : -68.3725,

          // Project Details
          project_rera_id: values.projectReraId || '',
          construction_status: values.constructionStatus?.toLowerCase().replace(' ', '_') || 'under_construction',
          possession_date: values.possessionDate || null,
          total_land_area: values.totalLandArea ? parseFloat(values.totalLandArea) : null,
          land_area_uom: values.totalLandAreaUnit?.toLowerCase().replace(' ', '_') || 'sqft',
          basement_sqft: values.basementSqft ? parseFloat(values.basementSqft) : null,
          total_units: values.totalUnits ? parseInt(values.totalUnits) : null,
          units_uom: values.totalTowersUnit || 'Towers',
          details: values.details || '',

          // Building Details
          total_rooms: values.buildingDetails?.totalRooms || values.totalRooms || null,
          parking_spaces: values.buildingDetails?.parkingSpaces || values.parkingSpaces || null,
          num_stories: values.stories ? parseInt(values.stories) : null,
          other_features: values.otherFeatures || [],

          // Master data inputs
          room_types_input: (values.buildingDetails?.buildingRooms || values.buildingRooms || []).map((item: any) => typeof item === 'object' ? item.id : item),
          basement_types_input: (values.buildingDetails?.basement || values.basementTypes || []).map((item: any) => typeof item === 'object' ? item.id : item),
          floor_coverings_input: (values.buildingDetails?.floorCovering || values.floorCoverings || []).map((item: any) => typeof item === 'object' ? item.id : item),
          architectural_styles_input: (values.buildingDetails?.architecturalStyle || values.architecturalStyles || []).map((item: any) => typeof item === 'object' ? item.id : item),
          exterior_types_input: (values.buildingDetails?.exterior || values.exteriors || []).map((item: any) => typeof item === 'object' ? item.id : item),
          roof_types_input: (values.buildingDetails?.roof || values.roofs || []).map((item: any) => typeof item === 'object' ? item.id : item),
          parking_types_input: (values.buildingDetails?.parking || values.parkings || []).map((item: any) => typeof item === 'object' ? item.id : item),
          appliance_types_input: (values.appliances || []).filter(Boolean),
          indoor_features_input: (values.indoorFeatures || []).filter(Boolean),
          outdoor_amenities_input: (values.outdoorAmenities || []).filter(Boolean),
          view_types_input: (values.view || []).filter(Boolean),
          community_types_input: (values.community || []).filter(Boolean),
          property_statuses_input: (values.buildingDetails?.propertyStatus || values.propertyStatus || []).filter(Boolean),
          mortgage_types_input: values.buildingDetails?.mortgageType || values.mortgageType ? [values.buildingDetails?.mortgageType || values.mortgageType] : [],
          listing_types_input: (values.buildingDetails?.listingType || values.listingType || []).filter(Boolean),

          // Unit Configurations
          unit_configurations: mappedUnitConfigurations.map((config: any, index: number) => {
            const originalConfig = unitConfigurations[index];
            // Add media to each configuration if available
            const configPhotos = originalConfig?.property_photos || [];
            const configVideos = originalConfig?.property_videos || [];
            const configFloorplans = originalConfig?.property_floorplans || [];
            const configVirtualTours = originalConfig?.property_virtual_tours || [];

            return {
              ...config,
              property_photos: configPhotos.length > 0 ? configPhotos : undefined,
              property_videos: configVideos.length > 0 ? configVideos : undefined,
              property_floorplans: configFloorplans.length > 0 ? configFloorplans : undefined,
              property_virtual_tours: configVirtualTours.length > 0 ? configVirtualTours : undefined,
            };
          }),
        };

        // Remove undefined/null fields
        Object.keys(propertyData).forEach(key => {
          if (propertyData[key as keyof typeof propertyData] === undefined || propertyData[key as keyof typeof propertyData] === null) {
            delete propertyData[key as keyof typeof propertyData];
          }
        });

        // Use fetch with agent API base URL
        const getAuthToken = () => {
          const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
          return token ? `Bearer ${token}` : '';
        };

        let response;
        if (values.id) {
          // Update - use PUT endpoint if available
          response = await fetch(`${AGENT_API_BASE_URL}/api/v1/agent/multiple-unit-properties/${values.id}/`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': getAuthToken(),
            },
            body: JSON.stringify(propertyData),
          });
        } else {
          // Create - use POST endpoint
          response = await fetch(`${AGENT_API_BASE_URL}/api/v1/agent/multiple-unit-properties/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': getAuthToken(),
            },
            body: JSON.stringify(propertyData),
          });
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ message: 'Failed to save property' }));
          throw new Error(errorData.message || errorData.detail || 'Failed to save property');
        }

        const responseData = await response.json();
        const action = values.id ? 'updated' : 'saved';
        showToastMessage(`Property ${action} successfully`, 3000);
        if (status === 'published') {
          setShowPublishSuccess(true);
        } else {
          navigate('/builder/properties/listings');
        }
        setIsLoadingProperty(false);
        return;
      }

      // Single unit flow - use existing logic
      // --- PHOTO SORTING LOGIC ---
      let property_photos = Array.isArray(values.property_photos) ? [...values.property_photos] : [];
      const mainIndex = property_photos.findIndex((p: any) => p.isMain || p.main_photo);
      if (mainIndex !== -1) {
        property_photos[mainIndex] = { ...property_photos[mainIndex], main_photo: true, sort_order: 1 };
        let sort = 2;
        for (let i = 0; i < property_photos.length; i++) {
          if (i !== mainIndex) {
            property_photos[i] = { ...property_photos[i], main_photo: false, sort_order: sort++ };
          }
        }
      } else {
        property_photos = property_photos.map((p: any, i: number) => ({ ...p, main_photo: false, sort_order: i + 1 }));
      }

      const propertyData = {
        status: status,
        name: values.name,
        builder: builderId,
        property_type: values.propertyType?.id,
        home_type: values.homeType,
        address: values.address,
        unit_number: values.unitNumber,
        country: values.country,
        state: values.state,
        city: values.city,
        postal_code: values.postalCode,
        latitude: values.lat ? parseFloat(values.lat) : 18.5601,
        longitude: values.lng ? parseFloat(values.lng) : -68.3725,
        lot_size: values.lotSize,
        lot_size_uom: values.lotSizeUnit,
        total_sqft: values.totalSqft,
        basement_sqft: values.basementSqft,
        year_built: values.yearBuilt,
        bedrooms: values.bedrooms,
        full_bathrooms: values.fullBathrooms,
        half_bathrooms: values.halfBathrooms,
        selling_price: values.sellingPrice,
        details: values.details,
        total_rooms: values.totalRooms,
        parking_spaces: values.parkingSpaces,
        stories: values.stories,
        property_statuses: Array.isArray(values.propertyStatus) ? values.propertyStatus : [],
        listing_types: Array.isArray(values.listingType) ? values.listingType : [],
        mortgage_types: values.mortgageType ? [values.mortgageType] : [],
        max_hoa_fees: values.max_hoa_fees ? Number(values.max_hoa_fees) : undefined,
        room_types_input: (values.buildingRooms || []).map((item: any) => item.id),
        basement_types_input: (values.basementTypes || []).map((item: any) => item.id),
        floor_coverings_input: (values.floorCoverings || []).map((item: any) => item.id),
        architectural_styles_input: (values.architecturalStyles || []).map((item: any) => item.id),
        exterior_types_input: (values.exteriors || []).map((item: any) => item.id),
        roof_types_input: (values.roofs || []).map((item: any) => item.id),
        parking_types_input: (values.parkings || []).map((item: any) => item.id),
        appliance_types_input: (values.appliances || []).filter(Boolean),
        indoor_features_input: (values.indoorFeatures || []).filter(Boolean),
        outdoor_amenities_input: (values.outdoorAmenities || []).filter(Boolean),
        view_types_input: (values.view || []).filter(Boolean),
        community_types_input: (values.community || []).filter(Boolean),
        property_photos: property_photos,
        property_videos: (values.property_videos || []).map((item: any) => item),
        property_floorplans: (values.property_floorplans || []).map((item: any) => item),
        property_virtual_tours: (values.property_virtual_tours || []).map((item: any) => item),
        vr_request_id: values.vr_request_id || (values.property_virtual_tours && values.property_virtual_tours.length > 0 ? values.property_virtual_tours[0] : null),
        other_features: Array.isArray(values.otherFeatures) ? values.otherFeatures : [],
      };

      // Use agent properties endpoint with property base URL for single unit properties
      const getAuthToken = () => {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        return token ? `Bearer ${token}` : '';
      };

      let response;
      if (values.id) {
        // Update existing property - use agent endpoint with property base URL
        response = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/${values.id}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': getAuthToken(),
          },
          body: JSON.stringify(propertyData),
        });
      } else {
        // Create new property - use agent endpoint with property base URL
        response = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': getAuthToken(),
          },
          body: JSON.stringify(propertyData),
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to save property' }));
        throw new Error(errorData.message || errorData.detail || 'Failed to save property');
      }

      const responseData = await response.json();
      const action = values.id ? 'updated' : 'saved';
      showToastMessage(`Property ${action} successfully`, 3000);
      if (status === 'published') {
        setShowPublishSuccess(true);
      } else {
        navigate('/builder/properties/listings');
      }
    } catch (error: any) {
      const action = values.id ? 'updating' : 'saving';
      const errorMessage = error?.message || error?.response?.data?.message || `Error ${action} property`;
      showToastMessage(errorMessage);
    } finally {
      setIsLoadingProperty(false);
    }
  };

  // Property Info step handlers
  const handlePropertyInfoBack = (values: any) => {
    const merged = {
      ...propertyInfoData,
      ...values,
      buildingRooms: values.buildingRooms,
      basementTypes: values.basement,
      floorCoverings: values.floorCovering,
      architecturalStyles: values.architecturalStyle,
      exteriors: values.exterior,
      roofs: values.roof,
      parkings: values.parking,
      propertyStatus: values.propertyStatus,
      listingType: values.listingType,
      mortgageType: values.mortgageType,
      max_hoa_fees: values.max_hoa_fees,
      property_virtual_tours: (propertyInfoData as any).property_virtual_tours || [],
      vr_request_id: (propertyInfoData as any).vr_request_id || null,
      arvr_photos: (propertyInfoData as any).arvr_photos || {},
    };
    setPropertyInfoData(merged);
    setStep(step - 1);
  };
  const handlePropertyInfoSaveDraft = (values: any) => {
    const merged = {
      ...propertyInfoData,
      ...values,
      buildingRooms: values.buildingRooms,
      basementTypes: values.basement,
      floorCoverings: values.floorCovering,
      architecturalStyles: values.architecturalStyle,
      exteriors: values.exterior,
      roofs: values.roof,
      parkings: values.parking,
      propertyStatus: values.propertyStatus,
      listingType: values.listingType,
      mortgageType: values.mortgageType,
      max_hoa_fees: values.max_hoa_fees,
    };
    setPropertyInfoData(merged);
    saveProperty(merged, "draft");
  };

  const handleBuilderProjectDetailsNext = (values: any) => {
    // Save Builder & Project Details data
    const merged = {
      ...propertyInfoData,
      projectReraId: values.projectReraId,
      reraVerified: values.reraVerified,
      constructionStatus: values.constructionStatus,
      possessionDate: values.possessionDate,
      totalLandArea: values.totalLandArea,
      totalLandAreaUnit: values.totalLandAreaUnit,
      basementSqft: values.basementSqft,
      basementSqftUnit: values.basementSqftUnit,
      totalTowers: values.totalTowers,
      totalTowersUnit: values.totalTowersUnit,
      totalUnits: values.totalUnits,
      totalUnitsUnit: values.totalUnitsUnit,
      details: values.details,
    };
    setPropertyInfoData(merged);
    setStep(3); // Go to Unit Configurations
  };

  const handlePropertyInfoNext = (values: any) => {
    setPropertyInfoData({
      ...propertyInfoData,
      ...values,
      buildingRooms: values.buildingRooms,
      basementTypes: values.basement,
      floorCoverings: values.floorCovering,
      architecturalStyles: values.architecturalStyle,
      exteriors: values.exterior,
      roofs: values.roof,
      parkings: values.parking,
      propertyStatus: values.propertyStatus,
      listingType: values.listingType,
      mortgageType: values.mortgageType,
      max_hoa_fees: values.max_hoa_fees,
      property_virtual_tours: (propertyInfoData as any).property_virtual_tours || [],
      vr_request_id: (propertyInfoData as any).vr_request_id || null,
      arvr_photos: (propertyInfoData as any).arvr_photos || {},
    });
    // For multiple units, go to step 3 (Unit Configurations), for single unit go to step 3 (Media)
    setStep(3);
  };

  // Property Media step handlers
  const handlePropertyMediaBack = (photos: any, videos: any, floorplans: any, arvrRequestId?: any, arvrPhotos?: any) => {
    setPropertyInfoData({
      ...propertyInfoData,
      property_photos: photos,
      property_videos: videos,
      property_floorplans: floorplans,
      property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
      vr_request_id: arvrRequestId || null,
      arvr_photos: arvrPhotos || {},
    });
    // For multiple units, go back to step 4 (Amenities), for single unit go back to step 2 (Property Info)
    if (isMultipleUnits) {
      setStep(4);
    } else {
      setStep(2);
    }
  };
  const handlePropertyMediaSaveDraft = async (photos: any, videos: any, floorplans: any, arvrRequestId?: any, arvrPhotos?: any) => {
    // Check if this is media array format (for multiple units)
    if (Array.isArray(photos) && photos.length > 0 && photos[0].id) {
      // Multiple units: photos is an array of config media objects
      const updatedConfigurations = (propertyInfoData.unitConfigurations || []).map((config: any) => {
        const configMedia = photos.find((cm: any) => cm.id === config.id);
        return {
          ...config,
          property_photos: configMedia?.property_photos || config.property_photos || [],
          property_videos: configMedia?.property_videos || config.property_videos || [],
          property_floorplans: configMedia?.property_floorplans || config.property_floorplans || [],
        };
      });
      const merged = {
        ...propertyInfoData,
        unitConfigurations: updatedConfigurations,
        property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
        vr_request_id: arvrRequestId || null,
        arvr_photos: arvrPhotos || {},
      };
      setPropertyInfoData(merged);
      await saveProperty(merged, "draft");
    } else {
      // Single unit: normal format
      const merged = {
        ...propertyInfoData,
        property_photos: photos,
        property_videos: videos,
        property_floorplans: floorplans,
        property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
        vr_request_id: arvrRequestId || null,
        arvr_photos: arvrPhotos || {},
      };
      setPropertyInfoData(merged);
      await saveProperty(merged, "draft");
    }
    navigate('/builder/properties/listings');
  };
  const handlePropertyMediaNext = (photos: any, videos: any, floorplans: any, arvrRequestId?: any, arvrPhotos?: any) => {
    // For multiple units flow, always go to step 6 (Pricing & Sales)
    // Check if this is multiple units by checking current step and isMultipleUnits flag
    if (isMultipleUnits && step === 5) {
      // Multiple units: photos is an array of config media objects
      if (Array.isArray(photos) && photos.length > 0 && photos[0] && typeof photos[0] === 'object' && 'id' in photos[0]) {
        const updatedConfigurations = (propertyInfoData.unitConfigurations || []).map((config: any) => {
          const configMedia = photos.find((cm: any) => cm.id === config.id);
          return {
            ...config,
            property_photos: configMedia?.property_photos || config.property_photos || [],
            property_videos: configMedia?.property_videos || config.property_videos || [],
            property_floorplans: configMedia?.property_floorplans || config.property_floorplans || [],
          };
        });
        setPropertyInfoData({
          ...propertyInfoData,
          unitConfigurations: updatedConfigurations,
          property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
          vr_request_id: arvrRequestId || null,
          arvr_photos: arvrPhotos || {},
        });
      } else {
        // If media format is not array, still update propertyInfoData
        setPropertyInfoData({
          ...propertyInfoData,
          property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
          vr_request_id: arvrRequestId || null,
          arvr_photos: arvrPhotos || {},
        });
      }
      // For multiple units, go to step 6 (Pricing & Sales)
      setStep(6);
    } else {
      // Single unit: normal format
      setPropertyInfoData({
        ...propertyInfoData,
        property_photos: photos,
        property_videos: videos,
        property_floorplans: floorplans,
        property_virtual_tours: arvrRequestId ? [arvrRequestId] : [],
        vr_request_id: arvrRequestId || null,
        arvr_photos: arvrPhotos || {},
      });
      // For single unit, go to step 4 (Amenities)
      setStep(4);
    }
  };

  // Property Amenities step handlers
  const handlePropertyAmenitiesBack = (values: any) => {
    // Save current amenities data before going back
    if (values) {
      const merged = {
        ...propertyInfoData,
        appliances: values.appliances,
        indoorFeatures: values.indoorFeatures,
        outdoorAmenities: values.outdoorAmenities,
        view: values.view,
        community: values.community,
        stories: values.stories,
        otherFeatures: values.otherFeatures,
      };
      setPropertyInfoData(merged);
    }
    setStep(3);
  };
  const handlePropertyAmenitiesSaveDraft = async (values: any) => {
    const merged = {
      ...propertyInfoData,
      appliances: values.appliances,
      indoorFeatures: values.indoorFeatures,
      outdoorAmenities: values.outdoorAmenities,
      view: values.view,
      community: values.community,
      stories: values.stories,
      otherFeatures: values.otherFeatures,
    };
    setPropertyInfoData(merged);
    await saveProperty(merged, "draft");
    navigate('/builder/properties/listings');
  };
  const handlePropertyAmenitiesNext = (values: any) => {
    const merged = {
      ...propertyInfoData,
      appliances: values.appliances,
      indoorFeatures: values.indoorFeatures,
      outdoorAmenities: values.outdoorAmenities,
      view: values.view,
      community: values.community,
      stories: values.stories,
      otherFeatures: values.otherFeatures,
    };
    setPropertyInfoData(merged);
    // For multiple units, go to step 5 (Media), for single unit go to step 5 (Contact Info)
    if (isMultipleUnits) {
      setStep(5);
    } else {
      setStep(5);
    }
  };

  // Contact Info step handlers
  const handleContactInfoBack = () => {
    setStep(4);
  };
  const handleContactInfoSaveDraft = async () => {
    try {
      await saveProperty(propertyInfoData, "draft");
      setStep(4);
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  };
  const handleContactInfoNext = () => {
    console.log(propertyInfoData);
    setStep(6);
  };

  // Property Review step handlers
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const handlePropertyReviewBack = () => {
    if (isMultipleUnits) {
      setStep(6); // Go back to Pricing & Sales
    } else {
      setStep(5); // Go back to Contact Info
    }
  };
  const handlePropertyReviewSaveDraft = async () => {
    await saveProperty(propertyInfoData, "draft");
    navigate('/builder/properties/listings');
  };
  const handlePropertyReviewPublish = () => {
    saveProperty(propertyInfoData, "published");
  };
  const handlePropertyReviewUnpublish = () => {
    saveProperty(propertyInfoData, "inactive");
  };
  const handlePublishSuccessClose = () => {
    setShowPublishSuccess(false);
    navigate('/builder/properties/listings');
  };

  // Handle back button click - supports both flows
  const handleBackClick = () => {
    if (step === 2) {
      handlePropertyInfoBack(propertyInfoData);
    } else if (step === 3) {
      if (isMultipleUnits) {
        // Unit Configurations - go back to Builder & Project Details
        handleUnitConfigurationsBack(propertyInfoData);
      } else {
        // Single unit - go back to Property Info
        const photos = (propertyInfoData as any)?.property_photos || [];
        const videos = (propertyInfoData as any)?.property_videos || [];
        const floorplans = (propertyInfoData as any)?.property_floorplans || [];
        const arvrRequestId = (propertyInfoData as any)?.property_virtual_tours?.[0] || null;
        const arvrPhotos = (propertyInfoData as any)?.arvr_photos || {};
        handlePropertyMediaBack(photos, videos, floorplans, arvrRequestId, arvrPhotos);
      }
    } else if (step === 4) {
      if (isMultipleUnits) {
        // Amenities - go back to Unit Configurations
        // Save amenities data before going back
        handlePropertyAmenitiesBack(propertyInfoData);
      } else {
        // Single unit - go back to Media
        handlePropertyAmenitiesBack(propertyInfoData);
      }
    } else if (step === 5) {
      if (isMultipleUnits) {
        // Media - go back to Amenities
        handlePropertyMediaBack(
          (propertyInfoData as any)?.property_photos || [],
          (propertyInfoData as any)?.property_videos || [],
          (propertyInfoData as any)?.property_floorplans || [],
          (propertyInfoData as any)?.property_virtual_tours?.[0] || null,
          (propertyInfoData as any)?.arvr_photos || {}
        );
        setStep(4);
      } else {
        // Single unit - go back to Amenities
        handleContactInfoBack();
      }
    } else if (step === 6) {
      if (isMultipleUnits) {
        // Pricing & Sales - go back to Media
        setStep(5);
      } else {
        // Single unit - go back to Contact Info
        handlePropertyReviewBack();
      }
    } else if (step === 7 && isMultipleUnits) {
      // Review - go back to Pricing & Sales
      handlePropertyReviewBack();
    }
  };

  // Handlers for Unit Configurations step (Multiple Units only)
  const handleBuilderProjectDetailsBack = (values: any) => {
    // Save current project details before going back
    if (values) {
      const merged = {
        ...propertyInfoData,
        projectReraId: values.projectReraId,
        reraVerified: values.reraVerified,
        constructionStatus: values.constructionStatus,
        possessionDate: values.possessionDate,
        totalLandArea: values.totalLandArea,
        totalLandAreaUnit: values.totalLandAreaUnit,
        basementSqft: values.basementSqft,
        basementSqftUnit: values.basementSqftUnit,
        totalTowers: values.totalTowers,
        totalTowersUnit: values.totalTowersUnit,
        totalUnits: values.totalUnits,
        totalUnitsUnit: values.totalUnitsUnit,
        details: values.details,
      };
      setPropertyInfoData(merged);
    }
    setStep(1);
  };

  const handleUnitConfigurationsBack = (values: any) => {
    // Save current unit configurations before going back
    if (values) {
      const merged = {
        ...propertyInfoData,
        unitConfigurations: values.unitConfigurations || propertyInfoData.unitConfigurations || [],
        buildingDetails: values.buildingDetails || propertyInfoData.buildingDetails || {},
        unitInventories: values.unitInventories || propertyInfoData.unitInventories || {},
      };
      setPropertyInfoData(merged);
    }
    setStep(2);
  };

  const handleUnitConfigurationsNext = (values: any) => {
    // Save unit configurations before going to next step
    if (values) {
      const merged = {
        ...propertyInfoData,
        unitConfigurations: values.unitConfigurations || propertyInfoData.unitConfigurations || [],
        buildingDetails: values.buildingDetails || propertyInfoData.buildingDetails || {},
        unitInventories: values.unitInventories || propertyInfoData.unitInventories || {},
      };
      setPropertyInfoData(merged);
    }
    setStep(4); // Go to Amenities
  };
  
  const handleUnitConfigurationsSaveDraft = (values: any) => {
    const merged = {
      ...propertyInfoData,
      unitConfigurations: values.unitConfigurations || propertyInfoData.unitConfigurations || [],
      buildingDetails: values.buildingDetails || propertyInfoData.buildingDetails || {},
      unitInventories: values.unitInventories || propertyInfoData.unitInventories || {},
    };
    setPropertyInfoData(merged);
    saveProperty(merged, "draft");
    navigate('/builder/properties/listings');
  };

  // Handlers for Pricing & Sales step (Multiple Units only)
  const handlePricingSalesNext = () => {
    setStep(7); // Go to Review
  };
  const handlePricingSalesBack = () => {
    setStep(5); // Go back to Media
  };

  // Function to map multiple unit property API data to component format
  const mapMultipleUnitApiToPropertyDetails = (apiData: any) => {
    // Transform unit_configurations_output to match form structure
    const unitConfigurations = (apiData.unit_configurations_output || []).map((config: any) => {
      // Format carpet area range
      let carpetAreaRange = '';
      if (config.carpet_area_min && config.carpet_area_max) {
        carpetAreaRange = `${config.carpet_area_min} - ${config.carpet_area_max}`;
      } else if (config.carpet_area_min) {
        carpetAreaRange = config.carpet_area_min.toString();
      }

      // Format price (convert to display format if needed)
      const price = config.price || '0';

      // Transform unit details to inventory format
      const unitInventories = (config.unit_details || []).map((unit: any) => ({
        tower: unit.tower || '',
        floorNo: unit.floor_no?.toString() || '',
        unitNo: unit.unit_no || '',
        exactPrice: unit.price?.toString() || price,
        status: unit.status || 'available',
        facing: unit.facing || '',
      }));

      // Transform photos
      const photos = (config.photos || []).map((photo: any) => ({
        id: photo.id,
        url: photo.url,
        type: 'photo',
        isMain: photo.main_photo || false,
        main_photo: photo.main_photo || false,
        name: photo.caption || 'Property Photo',
        caption: photo.caption || '',
        sort_order: photo.sort_order || 0,
      }));

      // Transform videos
      const videos = (config.videos || []).map((video: any) => ({
        id: video.id,
        url: video.url,
        type: 'video',
        name: video.caption || 'Property Video',
        caption: video.caption || '',
        sort_order: video.sort_order || 0,
      }));

      // Transform floorplans
      const floorplans = (config.floorplans || []).map((floorplan: any) => ({
        id: floorplan.id,
        url: floorplan.url,
        type: 'floorplan',
        name: floorplan.caption || 'Floor Plan',
        caption: floorplan.caption || '',
        sort_order: floorplan.sort_order || 0,
      }));

      // Transform virtual tours
      const virtualTours = (config.virtual_tours || []).map((tour: any) => tour.id || tour);

      return {
        id: config.id,
        name: config.configuration_name || '',
        carpetAreaRange: carpetAreaRange,
        builtUpArea: config.built_up_area?.toString() || '',
        totalSqft: config.total_sqft?.toString() || '',
        totalUnits: config.units_to_configure?.toString() || '',
        towers: config.towers || [],
        price: price,
        bedrooms: config.bedrooms?.toString() || '',
        halfBathrooms: config.half_bathrooms?.toString() || '',
        fullBathrooms: config.full_bathrooms?.toString() || '',
        property_photos: photos,
        property_videos: videos,
        property_floorplans: floorplans,
        property_virtual_tours: virtualTours,
        unitInventories: unitInventories,
      };
    });

    // Build unit inventories object keyed by config id
    const unitInventories: { [key: string]: any[] } = {};
    unitConfigurations.forEach((config: any) => {
      if (config.unitInventories) {
        unitInventories[config.id] = config.unitInventories;
      }
    });

    // Transform building details
    const buildingDetails = {
      buildingRooms: (apiData.room_types || []).map((item: any) => ({ id: item.id, value: item.name })),
      basement: (apiData.basement_types || []).map((item: any) => ({ id: item.id, value: item.name })),
      floorCovering: (apiData.floor_coverings || []).map((item: any) => ({ id: item.id, value: item.name })),
      architecturalStyle: (apiData.architectural_styles || []).map((item: any) => ({ id: item.id, value: item.name })),
      exterior: (apiData.exterior_types || []).map((item: any) => ({ id: item.id, value: item.name })),
      roof: (apiData.roof_types || []).map((item: any) => ({ id: item.id, value: item.name })),
      parking: (apiData.parking_types || []).map((item: any) => ({ id: item.id, value: item.name })),
      totalRooms: apiData.total_rooms || null,
      parkingSpaces: apiData.parking_spaces || null,
      propertyStatus: (apiData.property_statuses || []).map((item: any) => typeof item === 'object' ? item.id : item),
      listingType: (apiData.listing_types || []).map((item: any) => typeof item === 'object' ? item.id : item),
      mortgageType: (apiData.mortgage_types || [])[0]?.id || (apiData.mortgage_types || [])[0] || '',
    };

    const result = {
      locationData: {
        address: apiData.address || '',
        lat: parseFloat(apiData.latitude) || 18.5601,
        lng: parseFloat(apiData.longitude) || -68.3725,
        city: apiData.city_detail?.name || '',
        state: apiData.state_detail?.name || '',
        postalCode: apiData.postal_code || '',
        country: apiData.country_detail?.name || '',
        city_detail: apiData.city_detail,
        state_detail: apiData.state_detail,
        country_detail: apiData.country_detail,
        propertyType: apiData.property_type_detail,
        propertyType_detail: apiData.property_type_detail,
        unitNumber: '',
      },
      propertyInfoData: {
        id: apiData.id,
        name: apiData.name,
        status: apiData.status,
        listing_type: apiData.listing_type,
        propertyType: apiData.property_type_detail,
        address: apiData.address,
        country: apiData.country_detail?.id,
        state: apiData.state_detail?.id,
        city: apiData.city_detail?.id,
        postalCode: apiData.postal_code,
        lat: parseFloat(apiData.latitude) || 18.5601,
        lng: parseFloat(apiData.longitude) || -68.3725,
        country_detail: apiData.country_detail,
        state_detail: apiData.state_detail,
        city_detail: apiData.city_detail,
        
        // Project Details
        projectReraId: apiData.project_rera_id || '',
        constructionStatus: apiData.construction_status 
          ? apiData.construction_status.split('_').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
          : 'Under Construction',
        possessionDate: apiData.possession_date || '',
        totalLandArea: apiData.total_land_area?.toString() || '',
        totalLandAreaUnit: apiData.land_area_uom 
          ? apiData.land_area_uom.replace(/_/g, ' ').split(' ').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
          : 'Sq. Ft.',
        basementSqft: apiData.basement_sqft?.toString() || '',
        basementSqftUnit: 'Sq. Ft.',
        totalTowers: apiData.total_units?.toString() || '',
        totalTowersUnit: apiData.units_uom || 'Towers',
        totalUnits: apiData.total_units?.toString() || '',
        totalUnitsUnit: apiData.units_uom || 'Towers',
        details: apiData.details || '',
        
        // Building Details
        buildingDetails: buildingDetails,
        
        // Unit Configurations
        unitConfigurations: unitConfigurations,
        unitInventories: unitInventories,
        
        // Amenities
        appliances: (apiData.appliance_types || []).map((item: any) => typeof item === 'object' ? item.id : item),
        indoorFeatures: (apiData.indoor_features || []).map((item: any) => typeof item === 'object' ? item.id : item),
        outdoorAmenities: (apiData.outdoor_amenities || []).map((item: any) => typeof item === 'object' ? item.id : item),
        view: (apiData.view_types || []).map((item: any) => typeof item === 'object' ? item.id : item),
        community: (apiData.community_types || []).map((item: any) => typeof item === 'object' ? item.id : item),
        otherFeatures: apiData.other_features || [],
      }
    };
    return result;
  };

  // Function to map API data to component format (for single unit)
  const mapApiToPropertyDetails = (apiData: any) => {
    const result = {
      locationData: {
        address: apiData.address || '',
        lat: parseFloat(apiData.latitude) || 18.5601,
        lng: parseFloat(apiData.longitude) || -68.3725,
        city: apiData.city_detail?.name || '',
        state: apiData.state_detail?.name || '',
        postalCode: apiData.postal_code || '',
        country: apiData.country_detail?.name || '',
        city_detail: apiData.city_detail,
        state_detail: apiData.state_detail,
        country_detail: apiData.country_detail,
        propertyType: apiData.property_type_detail,
        propertyType_detail: apiData.property_type_detail,
        unitNumber: apiData.unit_number || '',
      },
      propertyInfoData: {
        id: apiData.id,
        name: apiData.name,
        status: apiData.status,
        listing_type: apiData.listing_type,
        propertyType: apiData.property_type_detail,
        homeType: apiData.home_type,
        address: apiData.address,
        unitNumber: apiData.unit_number,
        country: apiData.country_detail?.id,
        state: apiData.state_detail?.id,
        city: apiData.city_detail?.id,
        postalCode: apiData.postal_code,
        lat: parseFloat(apiData.latitude) || 18.5601,
        lng: parseFloat(apiData.longitude) || -68.3725,
        country_detail: apiData.country_detail,
        state_detail: apiData.state_detail,
        city_detail: apiData.city_detail,
        lotSize: apiData.lot_size,
        lotSizeUnit: apiData.lot_size_uom,
        totalSqft: apiData.total_sqft,
        basementSqft: apiData.basement_sqft,
        yearBuilt: apiData.year_built,
        bedrooms: apiData.bedrooms,
        fullBathrooms: apiData.full_bathrooms,
        halfBathrooms: apiData.half_bathrooms,
        sellingPrice: apiData.selling_price,
        details: apiData.details,
        totalRooms: apiData.total_rooms,
        parkingSpaces: apiData.parking_spaces,
        numStories: apiData.num_stories,
        buildingRooms: (apiData.room_types || []).map((item: any) => ({ id: item.id, value: item.name })),
        basementTypes: (apiData.basement_types || []).map((item: any) => ({ id: item.id, value: item.name })),
        floorCoverings: (apiData.floor_coverings || []).map((item: any) => ({ id: item.id, value: item.name })),
        architecturalStyles: (apiData.architectural_styles || []).slice(0, 1).map((item: any) => ({ id: item.id, value: item.name })),
        exteriors: (apiData.exterior_types || []).map((item: any) => ({ id: item.id, value: item.name })),
        roofs: (apiData.roof_types || []).map((item: any) => ({ id: item.id, value: item.name })),
        parkings: (apiData.parking_types || []).map((item: any) => ({ id: item.id, value: item.name })),
        appliances: (apiData.appliance_types || []).map((item: any) => item.id),
        indoorFeatures: (apiData.indoor_features || []).map((item: any) => item.id),
        outdoorAmenities: (apiData.outdoor_amenities || []).map((item: any) => item.id),
        view: (apiData.view_types || []).map((item: any) => item.id),
        community: (apiData.community_types || []).map((item: any) => item.id),
        otherFeatures: [],
        property_photos: apiData.photos?.results?.map((photo: any) => ({
          id: photo.id,
          url: photo.url,
          type: 'photo',
          isMain: photo.main_photo || false,
          name: photo.caption || 'Property Photo',
          sort_order: photo.sort_order || 0
        })) || [],
        property_videos: apiData.videos?.map((video: any) => ({
          id: video.id,
          url: video.url,
          type: 'video',
          name: video.caption || 'Property Video',
          sort_order: video.sort_order || 0
        })) || [],
        property_floorplans: apiData.floorplans?.map((floorplan: any) => ({
          id: floorplan.id,
          url: floorplan.url,
          type: 'floorplan',
          name: floorplan.caption || 'Floor Plan',
          sort_order: floorplan.sort_order || 0
        })) || [],
        property_virtual_tours: apiData.virtual_tours?.map((tour: any) => tour.id) || [],
        builder: apiData.builder,
        property_statuses: apiData.property_statuses || [],
        mortgage_types: apiData.mortgage_types || [],
        listing_types: apiData.listing_types || [],
        max_hoa_fees: apiData.max_hoa_fees || '',
        stories: apiData.stories || '',
        other_features: apiData.other_features || [],
        vr_submitted: apiData.vr_submitted || null,
      }
    };
    return result;
  };
  
  // Fetch property data when ID is present
  useEffect(() => {
    if (id) {
      console.log('Fetching property data for ID:', id);
      setIsLoadingProperty(true);
      
      // First, try multiple-unit-properties endpoint (for multiple unit properties)
      const getAuthToken = () => {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        return token ? `Bearer ${token}` : '';
      };

      fetch(`${AGENT_API_BASE_URL}/api/v1/agent/multiple-unit-properties/${id}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': getAuthToken(),
        },
      })
        .then(res => {
          if (res.ok) {
            return res.json();
          }
          throw new Error('Not a multiple unit property');
        })
        .then(data => {
          const apiData = data?.data || data;
          if (apiData && apiData.unit_configurations_output) {
            // This is a multiple unit property
            console.log('Multiple unit property detected');
            const mappedData = mapMultipleUnitApiToPropertyDetails(apiData);
            setLocationData(mappedData.locationData);
            setPropertyInfoData(mappedData.propertyInfoData);
            setListingType('Project (Multiple Units)');
            setProjectName(apiData.name || '');
            setIsLoadingProperty(false);
            return;
          }
          throw new Error('Not a multiple unit property');
        })
        .catch(() => {
          // Not a multiple unit property, use agent properties endpoint with property base URL
          console.log('Fetching single unit property from agent endpoint');
          
          const getAuthToken = () => {
            const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
            return token ? `Bearer ${token}` : '';
          };

          fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/${id}/`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': getAuthToken(),
            },
          })
            .then(res => {
              if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
              }
              return res.json();
            })
            .then(data => {
              const apiData = data?.data || data;
              if (apiData) {
                const mappedData = mapApiToPropertyDetails(apiData);
                setLocationData(mappedData.locationData);
                setPropertyInfoData(mappedData.propertyInfoData);
              }
              setIsLoadingProperty(false);
            })
            .catch(err => {
              console.error('Error fetching property details:', err);
              showToastMessage(err?.message || 'Failed to fetch property details');
              setIsLoadingProperty(false);
            });
        });
    }
  }, [id]);

  const handleBack = () => {
    if (step > 1) {
      handleBackClick();
    } else {
      navigate('/builder/properties/listings');
    }
  };

  return (
    <MasterDataProvider>
      {isLoadingProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className={`rounded-lg shadow-lg p-8 flex flex-col items-center ${isDarkMode ? 'bg-[#00382F] text-white' : 'bg-white'}`}>
            <ButtonLoader text="Processing..." />
          </div>
        </div>
      )}
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#004236] text-white' : 'bg-white text-gray-900'}`}>
        <Header />
        {/* Full width header section close to navbar */}
        <div className={`w-full pt-4 pb-6 ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}>
          <div className="w-full px-6 md:px-8 relative flex items-start">
            {/* Left side: Back Button and Property Information */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <button
                onClick={handleBack}
                className={`flex items-center gap-2 transition-colors w-fit px-3 py-1.5 rounded ${
                  isDarkMode
                    ? 'text-white bg-white/10 hover:bg-white/20'
                    : 'text-gray-700 bg-gray-200 hover:bg-gray-300 hover:text-[#16634a]'
                }`}
              >
                <ArrowLeft size={20} />
                <span>Back</span>
              </button>

              <div>
                <h2 className={`text-sm font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>Property Listing</h2>
                <p className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>List your property with more details & amenities to attract the buyer</p>
              </div>
            </div>

            {/* Main Title - Centered on same line */}
            <h1 className={`absolute left-1/2 transform -translate-x-1/2 text-2xl md:text-3xl font-bold whitespace-nowrap ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {id ? 'Edit Property' : 'Add New Property'}
            </h1>
            
            {/* Spacer to balance the layout */}
            <div className="flex-1"></div>
          </div>
        </div>

        {/* Centered content section */}
        <div className="w-full px-6 md:px-8 pb-8">
          <div className="max-w-[95%] mx-auto">
            {/* Dropdowns Section - Only shown on Location/Project Location step (step 1) */}
            {step === 1 && (
              <div className="mb-6 grid grid-cols-2 gap-4 max-w-4xl mx-auto">
                <div className="relative">
                  <label className={`block text-xl font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>What are you listing?</label>
                  <div className="relative" ref={listingTypeDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setShowListingTypeDropdown(!showListingTypeDropdown)}
                      className={`w-full border rounded-lg px-4 py-2 text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 ${
                        isDarkMode
                          ? 'border-white/20 bg-[#00382F] text-white focus:ring-[#F5EC9B]'
                          : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                      }`}
                    >
                      <span>{listingType}</span>
                      <ChevronDown size={18} className={isDarkMode ? 'text-white/70' : 'text-gray-400'} />
                    </button>
                    {showListingTypeDropdown && (
                      <div className={`absolute z-50 mt-1 w-full rounded-lg shadow-lg border ${isDarkMode ? 'bg-[#00382F] border-white/15' : 'bg-white border-gray-200'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setListingType('Project (Multiple Units)');
                            setShowListingTypeDropdown(false);
                            setStep(1); // Reset to first step when changing listing type
                          }}
                          className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-white hover:bg-white/10' : 'text-gray-800 hover:bg-[#f3fdfa]'}`}
                        >
                          Project (Multiple Units)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setListingType('Project (Single Unit)');
                            setShowListingTypeDropdown(false);
                            setStep(1); // Reset to first step when changing listing type
                          }}
                          className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-white hover:bg-white/10' : 'text-gray-800 hover:bg-[#f3fdfa]'}`}
                        >
                          Project (Single Unit)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className={`block text-xl font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>What is your project Name</label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Enter project name"
                    className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 ${
                      isDarkMode
                        ? 'border-white/20 bg-[#00382F] text-white placeholder:text-white/60 focus:ring-[#F5EC9B]'
                        : 'border-gray-300 bg-white text-gray-700 focus:ring-[#16634a]'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Progress Indicator - Centered and Wider */}
            <div className="mb-6">
              <div className="relative w-full max-w-[95%] mx-auto">
                {/* Continuous line behind all circles */}
                <div className="absolute top-4 h-0.5 flex z-0" style={{ 
                  left: `calc((100% / ${STEPS.length}) / 2 + 16px)`, 
                  right: `calc((100% / ${STEPS.length}) / 2 - 16px)`
                }}>
                  {STEPS.map((stepItem, index) => {
                    if (index === STEPS.length - 1) return null;
                    return (
                      <div
                        key={`line-${index}`}
                        className={`flex-1 ${isDarkMode ? 'bg-white/20' : 'bg-gray-300'}`}
                      />
                    );
                  })}
                </div>
                
                {/* Circles and labels - positioned on top of the line */}
                <div className="flex items-start relative z-10">
                  {STEPS.map((stepItem) => {
                    const isCompleted = step > stepItem.id;
                    const isCurrent = step === stepItem.id;

                    return (
                      <div key={stepItem.id} className="flex flex-col items-center flex-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors flex-shrink-0 ${
                            isCompleted
                              ? 'border-transparent'
                              : isCurrent
                              ? 'border-transparent'
                              : isDarkMode
                                ? 'bg-[#00382F] border-white/20'
                                : 'bg-white border-gray-300'
                          }`}
                          style={
                            isCompleted || isCurrent
                              ? {
                                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                                  border: 'none'
                                }
                              : {}
                          }
                        >
                          {isCompleted ? (
                            <Check size={16} className="text-white" />
                          ) : isCurrent ? (
                            <div 
                              className="w-2 h-2 rounded-full" 
                              style={{
                                background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)'
                              }}
                            />
                          ) : (
                            <div className="w-2 h-2 bg-gray-300 rounded-full" />
                          )}
                        </div>
                        <span
                          className={`text-xs mt-2 text-center ${
                            isCurrent
                              ? (isDarkMode ? 'text-[#F5EC9B] font-semibold' : 'text-[#16634a] font-semibold')
                              : (isDarkMode ? 'text-white/70' : 'text-gray-500')
                          }`}
                        >
                          {stepItem.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step Content - Full Width */}
            <div className={`rounded-lg p-6 md:p-8 mb-6 w-full -mt-2 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-white'}`}>
              {step === 1 && (
                <PropertyLocation
                  locationData={locationData}
                  onLocationDataChange={handleLocationDataChange}
                  onConfirm={handleLocationConfirm}
                  onChangeLocation={handleChangeLocation}
                  onSelectOnMap={handleSelectOnMap}
                  isLoading={isLoadingProperty}
                />
              )}
              
              {/* Multiple Units Flow */}
              {isMultipleUnits && (
                <>
                  {step === 2 && (
                    <BuilderProjectDetails
                      initialValues={propertyInfoData}
                      locationData={locationData}
                      userData={userData}
                      listingType={listingType}
                      projectName={projectName}
                      onBack={handleBuilderProjectDetailsBack}
                      onSaveDraft={handlePropertyInfoSaveDraft}
                      onNext={handleBuilderProjectDetailsNext}
                    />
                  )}
                  {step === 3 && (
                    <UnitConfigurations
                      initialValues={propertyInfoData}
                      locationData={locationData}
                      projectName={projectName}
                      onBack={() => setStep(2)}
                      onSaveDraft={(values) => {
                        const merged = { ...propertyInfoData, ...values };
                        setPropertyInfoData(merged);
                        saveProperty(merged, 'draft');
                      }}
                      onNext={(values) => {
                        setPropertyInfoData({ ...propertyInfoData, ...values });
                        handleUnitConfigurationsNext(values);
                      }}
                    />
                  )}
                  {step === 4 && (
                    <PropertyAmenities
                      initialValues={propertyInfoData}
                      locationData={locationData}
                      projectName={projectName}
                      onBack={handlePropertyAmenitiesBack}
                      onSaveDraft={handlePropertyAmenitiesSaveDraft}
                      onNext={handlePropertyAmenitiesNext}
                    />
                  )}
                  {step === 5 && (
                    <PropertyMedia
                      initialValues={propertyInfoData}
                      locationData={locationData}
                      projectName={projectName}
                      unitConfigurations={propertyInfoData.unitConfigurations || []}
                      step={5}
                      onBack={handlePropertyMediaBack}
                      onSaveDraft={handlePropertyMediaSaveDraft}
                      onNext={handlePropertyMediaNext}
                    />
                  )}
                  {step === 6 && (
                    <div className="p-6">
                      <div className={`text-2xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Pricing & Sales</div>
                      <div className="flex flex-col items-center justify-center py-20">
                        <div className={`text-xl mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-500'}`}>Yet to be designed</div>
                        <div className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-gray-400'}`}>This section is under development</div>
                      </div>
                      <div className="flex justify-end gap-4 mt-8">
                        <button
                          onClick={handlePricingSalesBack}
                          className={`px-6 py-2 border rounded-lg font-semibold ${
                            isDarkMode
                              ? 'border-[#F5EC9B] text-[#F5EC9B] hover:bg-white/5'
                              : 'border-[#16634a] text-[#16634a] hover:bg-gray-50'
                          }`}
                        >
                          Back
                        </button>
                        <button
                          onClick={handlePricingSalesNext}
                          className="px-6 py-2 text-white rounded-lg font-semibold"
                          style={{
                            background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                          }}
                        >
                          Continue
                        </button>
                      </div>
                    </div>
                  )}
                  {step === 7 && (
                    <MultipleUnitPropertyReview
                      initialValues={propertyInfoData}
                      locationData={locationData}
                      projectName={projectName}
                      onBack={handlePropertyReviewBack}
                      onSaveDraft={handlePropertyReviewSaveDraft}
                      onPublish={handlePropertyReviewPublish}
                      onUnpublish={handlePropertyReviewUnpublish}
                    />
                  )}
                </>
              )}

              {/* Single Unit Flow */}
              {!isMultipleUnits && (
                <>
                  {step === 2 && (
                    <PropertyInfo
                      initialValues={propertyInfoData}
                      onBack={() => {}}
                      onSaveDraft={handlePropertyInfoSaveDraft}
                      onNext={handlePropertyInfoNext}
                    />
                  )}
                  {step === 3 && (
                    <PropertyMedia
                      initialValues={propertyInfoData}
                      step={3}
                      onBack={handlePropertyMediaBack}
                      onSaveDraft={handlePropertyMediaSaveDraft}
                      onNext={handlePropertyMediaNext}
                    />
                  )}
                  {step === 4 && (
                    <PropertyAmenities
                      initialValues={propertyInfoData}
                      onBack={handlePropertyAmenitiesBack}
                      onSaveDraft={handlePropertyAmenitiesSaveDraft}
                      onNext={handlePropertyAmenitiesNext}
                    />
                  )}
                  {step === 5 && (
                    <PropertyContactInfo
                      initialValues={propertyInfoData}
                      userData={userData}
                      onBack={handleContactInfoBack}
                      onSaveDraft={handleContactInfoSaveDraft}
                      onNext={handleContactInfoNext}
                    />
                  )}
                  {step === 6 && (
                    <PropertyReview
                      initialValues={propertyInfoData}
                      onBack={handlePropertyReviewBack}
                      onSaveDraft={handlePropertyReviewSaveDraft}
                      onPublish={handlePropertyReviewPublish}
                      onUnpublish={handlePropertyReviewUnpublish}
                    />
                  )}
                </>
              )}
            </div>
            <PublishSuccessModal open={showPublishSuccess} onClose={handlePublishSuccessClose} />
          </div>
        </div>
      </div>
    </MasterDataProvider>
  );
};

export default AddOrUpdatePropertyWizard;

