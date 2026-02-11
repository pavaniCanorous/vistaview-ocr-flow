import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Search, X, ChevronDown, Edit2, Share2, Menu, Bell, Trash2, Eye, CheckCircle, AlertCircle, Clock, FileText, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
          if (res.status === 401) {
            throw new Error('Authentication expired. Please log in again.');
          }
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        const results = data.data?.results || [];
        if (pageNum === 1) {
          setProperties(results);
        } else {
          setProperties(prev => [...prev, ...results]);
        }
        setHasMore(data.data?.has_more || !!data.data?.next || false);
        setError(null);
      })
      .catch((err) => {
        console.error('Error fetching properties:', err);
        if (pageNum === 1) {
          setError(err?.message || 'Failed to load properties. Please try again later.');
          setProperties([]);
        }
        throw err;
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

    const payload: any = {};

    // Property Types - use IDs, not names
    const propertyTypeIds = propertyTypeOptions
      .filter(opt => propertyTypes.includes(opt.value))
      .map(opt => opt.id);
    if (propertyTypeIds.length > 0) {
      payload.property_type = propertyTypeIds;
    }

    // Status mapping
    if (status.length > 0) {
      payload.status = status.map(s =>
        s === 'active' ? 'published' :
        s === 'inDraft' ? 'draft' :
        s === 'inActive' ? 'inactive' :
        s
      );
    }

    // Bedrooms/Bathrooms
    if (beds[0] > 0) payload.bedrooms_from = beds[0];
    if (beds[1] < 5) payload.bedrooms_to = beds[1];
    if (baths[0] > 0) payload.bathrooms_from = baths[0];
    if (baths[1] < 5) payload.bathrooms_to = baths[1];

    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');

    if (!token) {
      setError('Please log in to view properties');
      setLoading(false);
      return;
    }

    const authHeader = `Bearer ${token}`;

    fetch(`${PROPERTY_API_BASE_URL}/api/v1/builder/properties/list/?page=1`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify(payload),
    })
      .then(res => {
        if (!res.ok) {
          if (res.status === 401) {
            throw new Error('Authentication expired. Please log in again.');
          }
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setProperties(data.data?.results || []);
        setError(null);
      })
      .catch((err) => {
        console.error('Error applying filters:', err);
        setError(err?.message || 'Failed to apply filters');
        setProperties([]);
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
      return { label: 'Active', bg: 'bg-emerald-100', color: 'text-emerald-700', darkBg: 'dark:bg-emerald-900/30', darkColor: 'dark:text-emerald-400' };
    }
    if (normalized === 'draft' || normalized === 'indraft') {
      return { label: 'In-draft', bg: 'bg-amber-100', color: 'text-amber-700', darkBg: 'dark:bg-amber-900/30', darkColor: 'dark:text-amber-400' };
    }
    return { label: 'Inactive', bg: 'bg-red-100', color: 'text-red-700', darkBg: 'dark:bg-red-900/30', darkColor: 'dark:text-red-400' };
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

  // Stats
  const stats = {
    total: properties.length,
    published: properties.filter(p => p.status?.toLowerCase() === 'published').length,
    draft: properties.filter(p => p.status?.toLowerCase() === 'draft').length,
    inactive: properties.filter(p => p.status?.toLowerCase() === 'inactive').length,
  };

  // Render filter dropdowns
  const renderDropdown = () => {
    if (!activeFilter || !filterAnchor) return null;

    if (activeFilter === 'Status') {
      return (
        <div ref={dropdownRef} className="glass-card absolute top-full left-0 mt-2 z-50 p-6 rounded-2xl min-w-[240px]">
          <div className="font-bold text-foreground mb-4">Status</div>
          <div className="flex flex-col gap-3 mb-4">
            {STATUS_OPTIONS.map(opt => (
              <label key={opt.key} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-foreground">
                <input
                  type="checkbox"
                  checked={status.includes(opt.key)}
                  onChange={() => setStatus(s => s.includes(opt.key) ? s.filter(x => x !== opt.key) : [...s, opt.key])}
                  className="w-4 h-4 accent-primary border-border rounded"
                />
                {opt.label}
              </label>
            ))}
          </div>
          <hr className="my-4 border-border" />
          <div className="flex justify-between">
            <button className="text-primary text-sm font-medium hover:underline" onClick={() => setStatus([])}>Clear</button>
            <button className="border border-primary text-primary text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-primary/10" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    if (activeFilter === 'Beds & Bath') {
      return (
        <div ref={dropdownRef} className="glass-card absolute top-full left-0 mt-2 z-50 p-6 rounded-2xl w-96">
          <div className="font-bold text-foreground mb-4">Beds & Bath</div>
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium text-sm text-foreground">Bedrooms</span>
              <span className="text-sm text-muted-foreground">{beds[0] === 0 && beds[1] === 5 ? 'Any' : `${beds[0]}-${beds[1]}+`}</span>
            </div>
            <Slider value={beds} onChange={(_, value) => setBeds(value as [number, number])} min={0} max={5} step={1} />
          </div>
          <hr className="my-4 border-border" />
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium text-sm text-foreground">Bathrooms</span>
              <span className="text-sm text-muted-foreground">{baths[0] === 0 && baths[1] === 5 ? 'Any' : `${baths[0]}-${baths[1]}+`}</span>
            </div>
            <Slider value={baths} onChange={(_, value) => setBaths(value as [number, number])} min={0} max={5} step={1} />
          </div>
          <hr className="my-4 border-border" />
          <div className="flex justify-between">
            <button className="text-primary text-sm font-medium hover:underline" onClick={() => { setBeds([0, 5]); setBaths([0, 5]); }}>Clear</button>
            <button className="border border-primary text-primary text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-primary/10" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    if (activeFilter === 'Property Type') {
      return (
        <div ref={dropdownRef} className="glass-card absolute top-full left-0 mt-2 z-50 p-6 rounded-2xl w-80">
          <div className="font-bold text-foreground mb-3">Property Type</div>
          <input
            className="w-full border border-border rounded-lg px-3 py-2 mb-3 text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search property types..."
            value={propertyTypeSearch}
            onChange={e => setPropertyTypeSearch(e.target.value)}
          />
          <div className="max-h-40 overflow-y-auto mb-3 flex flex-col gap-2">
            {propertyTypeOptions.filter(type => type.value.toLowerCase().includes(propertyTypeSearch.toLowerCase())).map(type => (
              <label key={type.id} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-foreground">
                <input
                  type="checkbox"
                  checked={propertyTypes.includes(type.value)}
                  onChange={() => setPropertyTypes(s => s.includes(type.value) ? s.filter(x => x !== type.value) : [...s, type.value])}
                  className="w-4 h-4 accent-primary border-border rounded"
                />
                {type.value}
              </label>
            ))}
          </div>
          <div className="flex justify-between">
            <button className="text-primary text-sm font-medium hover:underline" onClick={() => { setPropertyTypes([]); setPropertyTypeSearch(''); }}>Clear</button>
            <button className="border border-primary text-primary text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-primary/10" onClick={() => { setActiveFilter(null); applyFilters(); }}>Apply</button>
          </div>
        </div>
      );
    }

    return null;
  };

  // Property Card Component
  const PropertyCard = ({ property, i }: { property: any; i: number }) => {
    const statusBadge = getStatusBadgeConfig(property?.status);
    const addedDate = formatDate(property.posted_date || property.created_at);
    const daysOnVistaview = getDaysAgo(property.posted_date || property.created_at);
    const viewCount = property.view_count || 0;
    const saveCount = property.save_count || 0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.05 }}
        className="group glass-card rounded-2xl overflow-hidden hover:glow transition-all duration-500 h-full"
      >
        {/* Thumbnail */}
        <div className="relative h-48 bg-muted overflow-hidden">
          {property.main_photo_url ? (
            <img
              src={property.main_photo_url}
              alt={property.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <FileText className="w-16 h-16 text-muted-foreground opacity-20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/0 to-background/0" />
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Status Badge */}
          <div className="mb-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusBadge.bg} ${statusBadge.color} ${statusBadge.darkBg} ${statusBadge.darkColor}`}>
              {statusBadge.label === 'Active' && <CheckCircle className="w-3.5 h-3.5" />}
              {statusBadge.label === 'In-draft' && <Clock className="w-3.5 h-3.5" />}
              {statusBadge.label === 'Inactive' && <AlertCircle className="w-3.5 h-3.5" />}
              {statusBadge.label}
            </span>
          </div>

          {/* Property Name */}
          <h3 className="font-display text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {property.name}
          </h3>

          {/* Location */}
          <p className="text-xs text-muted-foreground mb-3 line-clamp-1 font-mono">
            {property.address}
          </p>

          {/* Details */}
          <p className="text-sm text-foreground font-sans font-medium mb-4">
            {property.property_type?.name || property.property_type || 'Apartment'} • {property.status || 'N/A'}
          </p>

          {/* Stats */}
          <div className="border-t border-border pt-3 mb-4 text-xs text-muted-foreground font-sans space-y-1">
            <p className="flex justify-between"><span>Published:</span> <span>{addedDate}</span></p>
            <p className="flex justify-between"><span>Views:</span> <span className="text-accent font-semibold">{viewCount}</span></p>
            <p className="flex justify-between"><span>Saves:</span> <span className="text-accent font-semibold">{saveCount}</span></p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/builder/properties/${property.property_id}`)}
              className="flex-1 px-3 py-2 text-sm font-semibold text-primary bg-accent hover:bg-accent/80 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            {property.status?.toLowerCase() === 'inactive' ? (
              <button
                onClick={() => handleRepublish(property)}
                disabled={republishLoadingId === property.property_id}
                className="flex-1 px-3 py-2 text-sm font-semibold text-foreground border-2 border-primary rounded-lg hover:bg-primary/10 transition-all"
              >
                {republishLoadingId === property.property_id ? '...' : 'Re-publish'}
              </button>
            ) : (
              <ShareButton url={`${window.location.origin}/property/${property.property_id}`} title={property.name} text={property.address} variant="default" className="flex-1" />
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex">
      <input ref={fileInputRef} type="file" accept=".pdf" onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          showGlobalToast('Please select a PDF file', 3000);
          return;
        }
        const maxSize = 50 * 1024 * 1024;
        if (file.size > maxSize) {
          showGlobalToast('File size exceeds 50MB limit', 3000);
          return;
        }
        try {
          setUploadingBrochure(true);
          const response = await uploadPDFBrochure(file);
          if (response?.status_code === 200 || response?.status === true) {
            showGlobalToast('PDF brochure uploaded successfully!', 3000);
            setActiveTab(1);
            setPdfRefreshTrigger(prev => prev + 1);
            if (fileInputRef.current) fileInputRef.current.value = '';
          } else {
            showGlobalToast(response?.message || 'Failed to upload PDF brochure', 3000);
          }
        } catch (error: any) {
          showGlobalToast(error?.message || 'Failed to upload PDF brochure', 3000);
        } finally {
          setUploadingBrochure(false);
        }
      }} className="hidden" />

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 glass-card-strong border-r border-border/30 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold font-display text-lg">V</span>
            </div>
            <span className="font-display text-lg font-bold text-foreground">Vista View</span>
          </div>
          <button className="md:hidden text-foreground" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm bg-accent text-primary font-medium transition-all">
            <FileText className="w-5 h-5" />
            Properties
          </button>
          <button onClick={() => navigate('/builder/properties/pdf-upload')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all">
            <Upload className="w-5 h-5" />
            PDF Upload
          </button>
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-background/50 backdrop-blur-sm z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="glass-card-strong border-b border-border/30 px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-foreground" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">{activeTab === 0 ? 'My Properties' : 'PDF Projects'}</h1>
              <p className="text-muted-foreground text-sm">Manage your listings</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative w-10 h-10 rounded-xl glass-card flex items-center justify-center text-foreground hover:text-primary transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/builder/properties/pdf-upload')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold bg-gradient-to-br from-amber-500 to-orange-500 text-white">
              <Upload className="w-4 h-4" />
              Upload PDF
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/builder/properties/add')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold bg-gradient-to-br from-primary via-primary to-accent text-white">
              <Plus className="w-4 h-4" />
              Add Property
            </motion.button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-8 space-y-8">
          {activeTab === 0 ? (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
                {[
                  { label: 'Total', value: stats.total, icon: FileText, color: 'from-blue-500 to-cyan-500' },
                  { label: 'Published', value: stats.published, icon: CheckCircle, color: 'from-emerald-500 to-teal-500' },
                  { label: 'Draft', value: stats.draft, icon: Clock, color: 'from-amber-500 to-orange-500' },
                  { label: 'Inactive', value: stats.inactive, icon: AlertCircle, color: 'from-red-500 to-pink-500' },
                ].map((stat, i) => (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-6 rounded-2xl hover:glow transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                        <stat.icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold font-display gold-text">{stat.value}</div>
                    <div className="text-muted-foreground text-sm mt-1">{stat.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Search & Filter */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input type="text" placeholder="Search properties..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="w-full pl-12 pr-4 py-3 border border-border rounded-xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="flex gap-2">
                    {['Property Type', 'Status', 'Beds & Bath'].map(filter => (
                      <button key={filter} onClick={e => { setActiveFilter(filter); setFilterAnchor(e.currentTarget); }} className="glass-card px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 hover:glow transition-all relative">
                        <Filter className="w-4 h-4" />
                        {filter}
                        <ChevronDown className="w-4 h-4" />
                        {activeFilter === filter && renderDropdown()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Properties Grid */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-foreground">Your Properties</h2>
                    <p className="text-muted-foreground text-sm mt-1">{properties.length} properties found</p>
                  </div>
                </div>
                {loading ? (
                  <div className="text-center py-12 text-muted-foreground">Loading properties...</div>
                ) : properties.length === 0 ? (
                  <div className="glass-card rounded-2xl p-12 text-center">
                    <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground text-lg">No properties found</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {properties.map((property, i) => <PropertyCard key={property.property_id} property={property} i={i} />)}
                    </div>
                    {loadingMore && <div className="text-center py-4 text-muted-foreground">Loading more...</div>}
                  </>
                )}
              </div>
            </>
          ) : (
            <ProjectPDFs key={activeTab} refreshTrigger={pdfRefreshTrigger} />
          )}
        </main>
      </div>
    </div>
  );
};

export default BuilderMyPropertyListingsDesktop;

