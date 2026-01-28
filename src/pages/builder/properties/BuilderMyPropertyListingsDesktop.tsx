import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Search, X, ChevronDown, Edit2, Share2 } from 'lucide-react';
import api from '../../../utils/api';
import { uploadPDFBrochure } from '../../../utils/api';
import { showGlobalToast } from '../../../utils/toast';
import ShareButton from '../../../components/ShareButton';
import EditIcon from '../../../assets/images/edit-icon.svg';
import Slider from '@mui/material/Slider';
import Popover from '@mui/material/Popover';
import { PROPERTY_API_BASE_URL } from '../../../config/api.config';
import ProjectPDFs from './ProjectPDFs';
import { useDarkMode } from '../../../contexts/DarkModeContext';

const TABS = ['My Projects', 'Project PDFs'];

const STATUS_OPTIONS = [
  { key: 'active', label: 'Active' },
  { key: 'inDraft', label: 'In-draft' },
  { key: 'inActive', label: 'Inactive' },
];

const BuilderMyPropertyListingsDesktop: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();
  const [activeTab, setActiveTab] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [status, setStatus] = useState<string[]>([]);
  const [beds, setBeds] = useState([0, 5]);
  const [baths, setBaths] = useState([0, 5]);
  const [propertyTypes, setPropertyTypes] = useState<string[]>([]);
  const [propertyTypeSearch, setPropertyTypeSearch] = useState('');
  const [propertyTypeOptions, setPropertyTypeOptions] = useState<{id: string, value: string}[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [republishLoadingId, setRepublishLoadingId] = useState<string | null>(null);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [pdfRefreshTrigger, setPdfRefreshTrigger] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.post('/common/master/list/', { tables: ['propertytype'] })
      .then(res => {
        setPropertyTypeOptions(res.data.propertytype || []);
      })
      .catch(() => setPropertyTypeOptions([]));
  }, []);

  // Fetch properties function
  const fetchProperties = (pageNum: number = 1, showLoading: boolean = true): Promise<void> => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);
    if (pageNum === 1) {
      setPage(1);
      setHasMore(true);
    }
    const payload: any = { page: pageNum };
    if (searchInput) payload.search = searchInput;
    if (locationFilter) payload.location = locationFilter;
    
    // Use property service base URL
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    const authHeader = token ? `Bearer ${token}` : '';
    
    return fetch(`${PROPERTY_API_BASE_URL}/api/v1/builder/properties/list/?page=${pageNum}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(payload),
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (pageNum === 1) {
          setProperties(data.data?.results || data.data || data.results || []);
        } else {
          setProperties(prev => [...prev, ...(data.data?.results || data.data || data.results || [])]);
        }
        setHasMore(!!data.data?.next || !!data.next);
        setError(null);
      })
      .catch((err) => {
        // Fallback to agent endpoint if builder endpoint doesn't exist
        return fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/list/?page=${pageNum}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authHeader ? { Authorization: authHeader } : {}),
          },
          body: JSON.stringify(payload),
        })
          .then(res => {
            if (!res.ok) {
              throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
          })
          .then(data => {
            if (pageNum === 1) {
              setProperties(data.data?.results || data.data || data.results || []);
            } else {
              setProperties(prev => [...prev, ...(data.data?.results || data.data || data.results || [])]);
            }
            setHasMore(!!data.data?.next || !!data.next);
            setError(null);
          })
          .catch((fallbackErr) => {
            console.error('Error fetching properties:', fallbackErr);
            if (pageNum === 1) {
              setError(fallbackErr?.message || 'Failed to load properties. Please try again later.');
              setProperties([]);
            }
            throw fallbackErr;
          });
      })
      .finally(() => {
        if (showLoading) {
          setLoading(false);
        }
      });
  };

  // Fetch properties
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchProperties(1, true);
    }, searchInput ? 400 : 0);
    return () => clearTimeout(handler);
  }, [activeTab, searchInput, locationFilter]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (loading || loadingMore || !hasMore) return;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200) {
        loadMore();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, loadingMore, hasMore]);

  const loadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    fetchProperties(nextPage, false)
      .then(() => {
        setPage(nextPage);
      })
      .catch((err) => {
        console.error('Error loading more properties:', err);
        // Don't set error state for loadMore failures, just stop loading
      })
      .finally(() => setLoadingMore(false));
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveFilter(null);
        setFilterAnchor(null);
      }
    }
    if (activeFilter) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeFilter]);

  const applyFilters = () => {
    setLoading(true);
    setError(null);
    const propertyTypeIds = propertyTypeOptions
      .filter(opt => propertyTypes.includes(opt.value))
      .map(opt => opt.id);
    const payload: any = {};
    if (propertyTypeIds.length > 0) payload.property_type = propertyTypeIds;
    if (status.length > 0) {
      let apiStatus = status.map(s =>
        s === 'active' ? 'published' :
        s === 'inDraft' ? 'draft' :
        s === 'inActive' ? 'inactive' :
        s
      );
      apiStatus = Array.from(new Set(apiStatus));
      payload.status = apiStatus;
    }
    if (beds[0] > 0) payload.bedrooms_from = beds[0];
    if (beds[1] < 5) payload.bedrooms_to = beds[1];
    if (baths[0] > 0) payload.bathrooms_from = baths[0];
    if (baths[1] < 5) payload.bathrooms_to = baths[1];
    
    // Use property service base URL
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    const authHeader = token ? `Bearer ${token}` : '';
    
    fetch(`${PROPERTY_API_BASE_URL}/api/v1/builder/properties/list/?page=1`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(payload),
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setProperties(data.data?.results || data.data || data.results || []);
        setError(null);
      })
      .catch(() => {
        fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/list/?page=1`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authHeader ? { Authorization: authHeader } : {}),
          },
          body: JSON.stringify(payload),
        })
          .then(res => {
            if (!res.ok) {
              throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
          })
          .then(data => {
            setProperties(data.data?.results || data.data || data.results || []);
            setError(null);
          })
          .catch((err) => {
            console.error('Error applying filters:', err);
            setError(err?.message || 'Failed to load properties. Please try again later.');
            setProperties([]);
          });
      })
      .finally(() => setLoading(false));
  };

  const handleRepublish = async (property: any) => {
    setRepublishLoadingId(property.property_id);
    try {
      await api.patch(`/builder/properties/${property.property_id}/`, { status: 'published' })
        .catch(() => api.patch(`/agent/properties/${property.property_id}/`, { status: 'published' }));
      setProperties(prevProps => prevProps.map(p =>
        p.property_id === property.property_id ? { ...p, status: 'published' } : p
      ));
    } catch (error) {
      console.error('Error republishing property:', error);
    } finally {
      setRepublishLoadingId(null);
    }
  };

  const getStatusBadgeConfig = (status?: string | null) => {
    const normalized = status?.toLowerCase() || '';
    if (normalized === 'published' || normalized === 'active') {
      return { label: 'Active', bg: '#E6FAF2', color: '#007E67', border: '#A6F4C5' };
    }
    if (normalized === 'draft' || normalized === 'indraft') {
      return { label: 'In-draft', bg: '#FFF4DB', color: '#B88700', border: '#FFE4A3' };
    }
    return { label: 'Inactive', bg: '#FFEAEA', color: '#D92121', border: '#FFD3D3' };
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getDaysAgo = (dateString?: string) => {
    if (!dateString) return 0;
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Render filter dropdowns
  const renderDropdown = () => {
    if (!activeFilter || !filterAnchor) return null;
    const anchorRect = filterAnchor.getBoundingClientRect();
    const style = {
      position: 'absolute' as const,
      left: anchorRect.left - filterAnchor.offsetParent!.getBoundingClientRect().left,
      top: anchorRect.bottom - filterAnchor.offsetParent!.getBoundingClientRect().top + 8,
      zIndex: 30,
      minWidth: filterAnchor.offsetWidth,
    };

    if (activeFilter === 'Status') {
      return (
        <div ref={dropdownRef} style={style} className="bg-white border rounded-xl shadow-lg p-5 min-w-[220px]">
          <div className="font-bold text-[18px] mb-4 text-left">Status</div>
          <div className="flex flex-col gap-3 mb-4">
            {STATUS_OPTIONS.map(opt => (
              <label key={opt.key} className="flex items-center gap-3 cursor-pointer text-[15px] font-normal text-[#222]">
                <input
                  type="checkbox"
                  checked={status.includes(opt.key)}
                  onChange={() => setStatus(s => s.includes(opt.key) ? s.filter(x => x !== opt.key) : [...s, opt.key])}
                  className="w-4 h-4 accent-green-900 border-gray-300 rounded"
                />
                <span className="text-[15px] text-[#222] font-normal">{opt.label}</span>
              </label>
            ))}
          </div>
          <hr className="my-4 border-[#E0E0E0]" />
          <div className="flex justify-between items-center">
            <button className="text-[#004236] text-[15px] font-normal px-2 py-1 rounded hover:underline" onClick={() => setStatus([])}>Clear</button>
            <button className="border border-[#004236] text-[#004236] text-[15px] font-normal px-4 py-1 rounded transition-colors hover:bg-[#E6FAF2] bg-white" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    if (activeFilter === 'Beds & Bath') {
      return (
        <div ref={dropdownRef} style={style} className="bg-white border rounded shadow-lg p-4 w-80">
          <div className="font-bold mb-3 text-[15px] text-[#222]">Beds & Bath</div>
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-[13px] text-[#222]">Bedrooms</span>
              <span className="text-[13px] text-[#222] font-normal">{beds[0] === 0 && beds[1] === 5 ? 'Any' : `${beds[0]} - ${beds[1]}+`}</span>
            </div>
            <Slider
              value={beds}
              onChange={(_, value) => setBeds(value as [number, number])}
              min={0}
              max={5}
              step={1}
              sx={{
                mb: 1,
                height: 8,
                '& .MuiSlider-track': {
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  border: 'none',
                  height: 4,
                  borderRadius: 2,
                },
                '& .MuiSlider-rail': {
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  opacity: 0.3,
                  height: 4,
                  borderRadius: 2,
                },
                '& .MuiSlider-thumb': {
                  width: 24,
                  height: 24,
                  backgroundColor: '#007E67',
                  border: '3px solid #fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                },
              }}
            />
            <div className="flex justify-between text-[12px] font-semibold text-[#222]">
              <span>0+</span>
              <span>5+</span>
            </div>
          </div>
          <hr className="my-4 border-[#E5E7EB]" />
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-[13px] text-[#222]">Bathrooms</span>
              <span className="text-[13px] text-[#222] font-normal">{baths[0] === 0 && baths[1] === 5 ? 'Any' : `${baths[0]} - ${baths[1]}+`}</span>
            </div>
            <Slider
              value={baths}
              onChange={(_, value) => setBaths(value as [number, number])}
              min={0}
              max={5}
              step={1}
              sx={{
                mb: 1,
                height: 8,
                '& .MuiSlider-track': {
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  border: 'none',
                  height: 4,
                  borderRadius: 2,
                },
                '& .MuiSlider-rail': {
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  opacity: 0.3,
                  height: 4,
                  borderRadius: 2,
                },
                '& .MuiSlider-thumb': {
                  width: 24,
                  height: 24,
                  backgroundColor: '#007E67',
                  border: '3px solid #fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                },
              }}
            />
            <div className="flex justify-between text-[12px] font-semibold text-[#222]">
              <span>0+</span>
              <span>5+</span>
            </div>
          </div>
          <hr className="my-4 border-[#E5E7EB]" />
          <div className="flex justify-between items-center mt-3">
            <button className="text-[#007E67] text-[13px] font-medium px-2 py-1 rounded" onClick={() => { setBeds([0, 5]); setBaths([0, 5]); }}>Clear</button>
            <button className="border border-[#007E67] text-[#007E67] text-[13px] font-medium px-3 py-1 rounded transition-colors hover:bg-[#E6FAF2]" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    if (activeFilter === 'Property Type') {
      let dropdownLeft = style.left;
      const dropdownWidth = 320;
      const viewportWidth = window.innerWidth;
      if (dropdownLeft + dropdownWidth > viewportWidth - 16) {
        dropdownLeft = Math.max(16, viewportWidth - dropdownWidth - 16);
      }
      const adjustedStyle = { ...style, left: dropdownLeft };
      return (
        <div ref={dropdownRef} style={adjustedStyle} className="bg-white border border-[#E5E7EB] rounded-xl shadow-lg p-6 w-[320px]">
          <div className="font-bold text-[15px] text-[#222] mb-3">Property Type</div>
          <input
            className="w-full border border-[#E5E7EB] rounded px-3 py-2 mb-3 text-[13px] font-normal text-[#222] focus:outline-none focus:ring-2 focus:ring-green-900"
            placeholder="Property Type"
            value={propertyTypeSearch}
            onChange={e => setPropertyTypeSearch(e.target.value)}
          />
          <div className="max-h-40 overflow-y-auto mb-3 flex flex-col gap-2">
            {propertyTypeOptions.filter(type => type.value.toLowerCase().includes(propertyTypeSearch.toLowerCase())).map(type => (
              <label key={type.id} className="flex items-center gap-3 cursor-pointer text-[13px] font-normal text-[#222]">
                <input
                  type="checkbox"
                  checked={propertyTypes.includes(type.value)}
                  onChange={() => setPropertyTypes(s => s.includes(type.value) ? s.filter(x => x !== type.value) : [...s, type.value])}
                  className="w-4 h-4 accent-green-900 border-2 border-[#E5E7EB] rounded"
                />
                {type.value}
              </label>
            ))}
          </div>
          <div className="flex justify-between items-center mt-2">
            <button className="text-[#007E67] text-[13px] font-medium px-2 py-1 rounded hover:underline" onClick={() => { setPropertyTypes([]); setPropertyTypeSearch(''); }}>Clear</button>
            <button className="border border-[#007E67] text-[#007E67] text-[13px] font-medium px-3 py-1 rounded transition-colors hover:bg-[#E6FAF2]" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    return null;
  };

  // Property Card Component
  const PropertyCard = ({ property }: { property: any }) => {
    const [imageLoading, setImageLoading] = useState(true);
    const statusBadge = getStatusBadgeConfig(property?.status);
    const addedDate = formatDate(property.posted_date || property.created_at);
    const daysOnVistaview = getDaysAgo(property.posted_date || property.created_at);
    const viewCount = property.view_count || 0;
    const saveCount = property.save_count || 0;

    const cardBg = isDarkMode
      ? (property.status === 'inactive' ? 'rgba(255,255,255,0.06)' : '#00382F')
      : (property.status === 'inactive' ? '#F3F3F3' : '#FFFFFF');
    const cardBorder = isDarkMode ? 'rgba(255,255,255,0.15)' : '#E5E7EB';
    const titleColor = isDarkMode ? '#FFFFFF' : '#222';
    const metaColor = isDarkMode ? 'rgba(255,255,255,0.85)' : '#222';
    const subTextColor = isDarkMode ? 'rgba(255,255,255,0.60)' : '#7C7C7C';
    const dividerColor = isDarkMode ? 'rgba(255,255,255,0.30)' : '#C4C4C4';
    const chipBg = isDarkMode ? 'rgba(255,255,255,0.10)' : '#D0F2EBB2';
    const chipNumberColor = isDarkMode ? '#F5EC9B' : '#179381';
    const chipTextColor = isDarkMode ? 'rgba(255,255,255,0.85)' : '#222';

    return (
      <div
        className="flex mb-6 items-center border relative w-full"
        style={{
          minHeight: 200,
          borderRadius: 10,
          boxSizing: 'border-box',
          padding: 0,
          overflow: 'hidden',
          background: cardBg,
          borderColor: cardBorder,
        }}
      >
        {property.main_photo_url ? (
          <div style={{ position: 'relative', width: 233, height: 230, marginLeft: 4, marginRight: 36 }}>
            {imageLoading && (
              <div style={{
                position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, background: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F0F0F0', borderRadius: 10
              }}>
                <div className="w-10 h-10 border-4 border-t-4 border-t-[#007E67] border-gray-300 rounded-full animate-spin" />
              </div>
            )}
            <img
              src={property.main_photo_url}
              alt={property.name}
              style={{
                width: 233,
                height: 230,
                borderRadius: 10,
                objectFit: 'cover',
                padding: 6,
                flexShrink: 0,
                display: imageLoading ? 'none' : 'block',
                filter: property.status === 'inactive' ? 'grayscale(1)' : undefined,
              }}
              onLoad={() => setImageLoading(false)}
              onError={() => setImageLoading(false)}
            />
          </div>
        ) : (
          <div
            style={{
              width: 233,
              height: 230,
              borderRadius: 10,
              background: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F0F0F0',
              marginLeft: 4,
              marginRight: 36,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
        )}
        <div className="flex-1 flex flex-col justify-center h-full py-4" style={{ minWidth: 0, position: 'relative' }}>
          <div className="flex items-start mb-2" style={{ width: '100%' }}>
            <div className="flex-1 min-w-0" style={{ paddingRight: '16px' }}>
              <div
                className="truncate mb-2"
                style={{
                  fontWeight: 550,
                  fontSize: 24,
                  lineHeight: '30px',
                  letterSpacing: '-0.5px',
                  color: titleColor,
                  maxWidth: 600,
                }}
              >
                {property.name}
              </div>
              <div className={`text-[15px] mb-2 truncate ${isDarkMode ? 'text-white/60' : 'text-[#7C7C7C]'}`}>{property.address}</div>
              <div className="flex items-center gap-4 text-[15px] mb-2 font-medium" style={{ color: metaColor }}>
                <span>{property.property_type?.name || property.property_type || 'Apartment'}</span>
                <span style={{ color: dividerColor }}>|</span>
                <span>{property.status === 'published' ? 'Under Construction' : property.status || 'Under Construction'}</span>
                <span style={{ color: dividerColor }}>|</span>
                <span>{property.total_sqft ? `${(property.total_sqft / 1000).toFixed(1)} lakh Sq. Ft.` : '--'}</span>
                {property.floors && (
                  <>
                    <span style={{ color: dividerColor }}>|</span>
                    <span>{property.floors} Floors</span>
                  </>
                )}
                {property.total_units && (
                  <>
                    <span style={{ color: dividerColor }}>|</span>
                    <span>{property.total_units} Residencies</span>
                  </>
                )}
              </div>
              <div
                className="font-bold text-[25px] mb-2"
                style={{
                  background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                  display: 'inline-block',
                }}
              >
                {property.selling_price ? `Starts from Rs. ${(property.selling_price / 10000000).toFixed(2)} Cr` : '--'}
              </div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`italic text-[13px] ${isDarkMode ? 'text-white/80' : 'text-black'}`}>Added on {addedDate}</span>
                <span
                  style={{
                    background: chipBg,
                    padding: '4px 10px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    fontSize: '14px',
                    marginLeft: '8px',
                  }}
                >
                  <span style={{ color: chipNumberColor, fontWeight: 700 }}>{daysOnVistaview}</span>
                  <span style={{ color: chipTextColor, fontWeight: 400 }}> days on Vistaview</span>
                </span>
                <span
                  style={{
                    background: chipBg,
                    padding: '4px 10px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    fontSize: '14px',
                    marginLeft: '8px',
                  }}
                >
                  <span style={{ color: chipNumberColor, fontWeight: 700 }}>{viewCount}</span>
                  <span style={{ color: chipTextColor, fontWeight: 400 }}> views</span>
                </span>
                <span
                  style={{
                    background: chipBg,
                    padding: '4px 10px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    fontSize: '14px',
                    marginLeft: '8px',
                  }}
                >
                  <span style={{ color: chipNumberColor, fontWeight: 700 }}>{saveCount}</span>
                  <span style={{ color: chipTextColor, fontWeight: 400 }}> saves</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0" style={{ alignSelf: 'flex-start', marginRight: 0 }}>
              <span
                className="text-[13px] font-semibold px-3 py-1 rounded-full border"
                style={{
                  background: statusBadge.bg,
                  color: statusBadge.color,
                  borderColor: statusBadge.border,
                }}
              >
                {statusBadge.label}
              </span>
            </div>
          </div>
        </div>
        {/* Edit & Share buttons */}
        <div className="flex flex-col gap-4 min-w-[120px] items-center h-full justify-center pr-10">
          <button
            className={`flex items-center gap-2 border-[2px] px-2 py-2 rounded-lg transition-all text-[15px] font-normal w-[90px] justify-center ${
              isDarkMode
                ? 'border-white/20 text-white bg-white/10 hover:bg-white/15'
                : 'border-[#004236] text-black bg-white hover:bg-[#F0FDF4]'
            }`}
            onClick={() => navigate(`/builder/properties/${property.property_id}`)}
          >
            <img src={EditIcon} alt="Edit" className="w-5 h-5" />
            <span>Edit</span>
          </button>
          {property.status === 'inactive' ? (
            <button
              className={`flex items-center gap-2 border-[2px] px-2 py-2 rounded-lg transition-all text-[15px] font-normal w-[120px] justify-center whitespace-nowrap ${
                isDarkMode
                  ? 'border-white/20 text-white bg-white/10 hover:bg-white/15'
                  : 'border-[#004236] text-black bg-white hover:bg-[#F0FDF4]'
              }`}
              onClick={() => handleRepublish(property)}
              disabled={republishLoadingId === property.property_id}
            >
              {republishLoadingId === property.property_id ? (
                <span className="w-5 h-5 flex items-center justify-center">
                  <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke={isDarkMode ? '#F5EC9B' : '#004236'} strokeWidth="4" strokeDasharray="60 20" />
                  </svg>
                </span>
              ) : (
                <>
                  <img src={EditIcon} alt="Republish" className="w-5 h-5" />
                  <span>Re-publish</span>
                </>
              )}
            </button>
          ) : (
            <ShareButton
              url={`${window.location.origin}/property/${property.property_id}`}
              title={`${property.name || 'Property'} - ${property.price || 'Contact for price'}`}
              text={`Check out this ${property.property_type?.name || 'property'} at ${property.address || 'this location'}`}
              variant="edit-style"
              className="w-[90px]"
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`w-full flex flex-col items-center min-h-screen ${isDarkMode ? 'bg-[#004236]' : 'bg-white'}`}>
      <div className="w-full px-6 md:px-8">
        {/* Title and Action Buttons */}
        <div className="flex justify-between items-center mt-4 mb-2 relative">
          <div style={{ width: 320, height: 40, visibility: 'hidden' }}></div>
          <h1 className={`text-[30px] font-light text-center ${isDarkMode ? 'text-white' : 'text-[#222]'}`}>My Property Listings</h1>
          <div className="flex items-center gap-3" style={{ width: 320, justifyContent: 'flex-end' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                
                // Validate file type
                if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
                  showGlobalToast('Please select a PDF file', 3000);
                  return;
                }
                
                // Validate file size (e.g., 50MB max)
                const maxSize = 50 * 1024 * 1024; // 50MB
                if (file.size > maxSize) {
                  showGlobalToast('File size exceeds 50MB limit', 3000);
                  return;
                }
                
                try {
                  setUploadingBrochure(true);
                  const response = await uploadPDFBrochure(file);
                  
                  if (response?.status_code === 200 || response?.status === true) {
                    showGlobalToast('PDF brochure uploaded successfully!', 3000);
                    // Switch to Project PDFs tab
                    setActiveTab(1);
                    // Trigger refresh of PDF list
                    setPdfRefreshTrigger(prev => prev + 1);
                    // Reset file input
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  } else {
                    showGlobalToast(response?.message || 'Failed to upload PDF brochure', 3000);
                  }
                } catch (error: any) {
                  console.error('Error uploading PDF brochure:', error);
                  showGlobalToast(error?.message || 'Failed to upload PDF brochure', 3000);
                } finally {
                  setUploadingBrochure(false);
                }
              }}
            />
            <button
              onClick={() => navigate('/builder/properties/pdf-upload')}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-normal whitespace-nowrap ${
                isDarkMode
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-[#E5E7EB] text-[#222] hover:bg-gray-50'
              }`}
            >
              <Upload size={18} />
              <span>Upload Brochure</span>
            </button>
            <button
              onClick={() => navigate('/builder/properties/add')}
              className="flex items-center gap-2 px-4 py-2 text-white text-sm font-normal rounded-lg whitespace-nowrap"
              style={{
                background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
              }}
            >
              <Plus size={18} />
              <span>Add Property</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className={`flex gap-8 border-b mb-2 ${isDarkMode ? 'border-white/20' : 'border-[#E5E7EB]'}`}>
          {TABS.map((tab, idx) => (
            <button
              key={tab}
              className={`px-0 pb-3 text-lg font-normal border-b-2 transition-colors ${
                activeTab === idx
                  ? 'border-b-2 border-transparent bg-clip-text text-transparent'
                  : isDarkMode
                    ? 'border-transparent text-white/70 hover:text-white'
                    : 'border-transparent text-[#7C7C7C]'
              }`}
              onClick={() => setActiveTab(idx)}
              style={activeTab === idx
                ? {
                    minWidth: 160,
                    background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    borderBottom: '2px solid',
                    borderImage: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%) 1',
                  }
                : { minWidth: 160 }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search & Filters Row */}
        <div className="flex items-center gap-4 mb-3 relative">
          {/* Search bar with location filter */}
          <div className="w-[420px] flex items-center gap-2 h-10 relative ml-4">
            <Search size={20} className={isDarkMode ? 'text-white/80' : 'text-[#004236]'} />
            {locationFilter && (
              <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-sm">
                <span>{locationFilter}</span>
                <button
                  onClick={() => setLocationFilter('')}
                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <input
              className={`outline-none flex-1 text-base font-normal min-w-[80px] bg-transparent pl-1 ${isDarkMode ? 'text-white placeholder:text-white/60' : 'text-[#222]'}`}
              placeholder="Search properties..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              style={{fontFamily: 'Inter'}}
            />
            <div className={`absolute left-0 right-0 -bottom-2 h-[2px] w-full ${isDarkMode ? 'bg-white/20' : 'bg-[#E0E0E0]'}`} />
          </div>

          {/* Filter buttons */}
          <div className="flex gap-2 ml-6">
            {['Property Type', 'Status', 'Beds & Bath'].map(filter => (
              <button
                key={filter}
                className={`border px-4 py-2 rounded-lg text-sm font-normal flex-shrink-0 flex-grow-0 whitespace-nowrap flex items-center gap-1 ${
                  isDarkMode
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
                    : 'border-[#E5E7EB] bg-white text-green-900 hover:bg-green-50'
                }`}
                style={{ minWidth: 'max-content' }}
                onClick={e => {
                  setActiveFilter(filter);
                  setFilterAnchor(e.currentTarget);
                }}
              >
                {filter}
                <ChevronDown size={16} />
              </button>
            ))}
          </div>
          {/* Dropdowns */}
          {activeFilter && renderDropdown()}
        </div>

        {/* Listings Section */}
        {activeTab === 0 ? (
          <div className="mt-2 w-full mx-auto px-2">
            {loading ? (
              <div className={`text-center py-10 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Loading properties...</div>
            ) : properties.length === 0 ? (
              <div className={`text-center py-10 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No properties found.</div>
            ) : (
              <>
                {properties.map(property => (
                  <PropertyCard key={property.property_id || property.name + property.address} property={property} />
                ))}
                {loadingMore && <div className={`text-center py-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Loading more...</div>}
              </>
            )}
          </div>
        ) : (
          <ProjectPDFs key={activeTab} refreshTrigger={pdfRefreshTrigger} />
        )}
      </div>
    </div>
  );
};

export default BuilderMyPropertyListingsDesktop;

