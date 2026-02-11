import React, { useState, useEffect } from 'react';
import { ChevronDown, Save, X, Check, Edit2, MapPin, Briefcase, Box, Star, Image as ImageIcon, DollarSign, CheckCircle, ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

type DetailSection = 'overview' | 'location' | 'builder' | 'units' | 'amenities' | 'media' | 'pricing' | 'review';

interface ProjectDetailsEditorProps {
  projectName?: string;
  initialData?: any;
  onSave?: (data: any) => void;
  onClose?: () => void;
}

const ProjectDetailsEditor: React.FC<ProjectDetailsEditorProps> = ({ projectName = 'New Project', initialData = {}, onSave, onClose }) => {
  const [activeSection, setActiveSection] = useState<DetailSection>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [formData, setFormData] = useState({
    project_name: initialData.project_name || projectName,
    rera_id: initialData.rera_id || '',
    possession_date: initialData.possession_date || '',
    listing_type: initialData.listing_type || 'Project (Multiple Units)',
    construction_status: initialData.construction_status || 'Under Construction',
    property_type: initialData.property_type || 'Apartment',
    total_units: initialData.total_units || '',
    total_towers: initialData.total_towers || '',
    total_land_area: initialData.total_land_area || '',
    basement_area: initialData.basement_area || '',
    floor_count: initialData.floor_count || '',
    property_address: initialData.property_address || '',
    street_address: initialData.street_address || '',
    city: initialData.city || '',
    state: initialData.state || '',
    zipcode: initialData.zipcode || '',
    builder_name: initialData.builder_name || '',
    builder_gst: initialData.builder_gst || '',
    builder_address: initialData.builder_address || '',
    builder_email: initialData.builder_email || '',
    builder_phone: initialData.builder_phone || '',
    unit_configs: initialData.unit_configs || [],
    amenities: initialData.amenities || [],
    images: initialData.images || [],
    pricing_details: initialData.pricing_details || [],
    description: initialData.description || '',
  });

  const [hasChanges, setHasChanges] = useState(false);
  useEffect(() => { setHasChanges(true); }, [formData]);

  const sections: { id: DetailSection; label: string; icon: React.ReactNode; description: string }[] = [
    { id: 'overview', label: 'Overview', icon: <Edit2 className="w-4 h-4" />, description: 'Basic info' },
    { id: 'location', label: 'Location', icon: <MapPin className="w-4 h-4" />, description: 'Address' },
    { id: 'builder', label: 'Builder', icon: <Briefcase className="w-4 h-4" />, description: 'Builder details' },
    { id: 'units', label: 'Units', icon: <Box className="w-4 h-4" />, description: 'Config' },
    { id: 'amenities', label: 'Amenities', icon: <Star className="w-4 h-4" />, description: 'Facilities' },
    { id: 'media', label: 'Media', icon: <ImageIcon className="w-4 h-4" />, description: 'Images' },
    { id: 'pricing', label: 'Pricing', icon: <DollarSign className="w-4 h-4" />, description: 'Prices' },
    { id: 'review', label: 'Review', icon: <CheckCircle className="w-4 h-4" />, description: 'Final check' },
  ];

  const currentSectionIndex = sections.findIndex(s => s.id === activeSection);
  const progress = ((currentSectionIndex + 1) / sections.length) * 100;

  const updateField = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleSave = () => { if (onSave) onSave(formData); };

  // Render small sections (Overview, Location, Builder, Units, Amenities, Media, Pricing, Review)
  const OverviewSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 gold-gradient rounded-2xl shadow-lg"><Edit2 className="w-7 h-7 text-primary-foreground" /></div>
        <div><h2 className="font-display text-3xl font-bold text-foreground">Project Overview</h2><p className="text-muted-foreground mt-1">Key details extracted from your PDF</p></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[{ label: 'Project Name', field: 'project_name' },{ label: 'RERA ID', field: 'rera_id' },{ label: 'Listing Type', field: 'listing_type' },{ label: 'Possession Date', field: 'possession_date' },{ label: 'Construction Status', field: 'construction_status' },{ label: 'Property Type', field: 'property_type' },{ label: 'Total Units', field: 'total_units' },{ label: 'Total Towers', field: 'total_towers' },{ label: 'Total Land Area', field: 'total_land_area' },{ label: 'Floor Count', field: 'floor_count' }].map((item, idx) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className="group relative glass-card rounded-2xl p-6 border border-border hover:border-primary/50 transition-all hover:shadow-lg hover:glow">
            <div className="flex items-start justify-between mb-3"><label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{item.label}</label></div>
            <input type="text" value={formData[item.field as keyof typeof formData] as string} onChange={(e) => updateField(item.field, e.target.value)} className="w-full px-4 py-3 border border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-8 border border-accent/30">
        <div className="flex items-center gap-3 mb-4"><div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl shadow-lg"><Edit2 className="w-5 h-5 text-white" /></div><h3 className="text-xl font-bold font-display text-foreground">Project Description</h3></div>
        <textarea value={formData.description} onChange={(e) => updateField('description', e.target.value)} rows={6} className="w-full px-4 py-3 border-2 border-accent/30 rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none" />
      </motion.div>
    </motion.div>
  );

  const LocationSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl shadow-lg"><MapPin className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Project Location</h2><p className="text-muted-foreground mt-1">Set the exact location of your property</p></div></div>

      <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2"><label className="block text-sm font-bold text-foreground mb-3">Street Address</label><input type="text" value={formData.street_address} onChange={(e) => updateField('street_address', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">City</label><input type="text" value={formData.city} onChange={(e) => updateField('city', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">State</label><input type="text" value={formData.state} onChange={(e) => updateField('state', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">Zipcode</label><input type="text" value={formData.zipcode} onChange={(e) => updateField('zipcode', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" /></div>
        </div>

        <div className="pt-6 border-t-2 border-border"><div className="glass-card rounded-xl h-64 border-2 border-dashed border-border flex items-center justify-center"><div className="text-center"><MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-3" /><p className="text-foreground font-medium">Map preview will appear here</p><p className="text-sm text-muted-foreground mt-2">Location: {formData.city || 'Not set'}</p></div></div></div>
      </motion.div>
    </motion.div>
  );

  // Simplified other sections for brevity
  const BuilderSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl shadow-lg"><Briefcase className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Builder Details</h2><p className="text-muted-foreground mt-1">Information about the developer/builder</p></div></div>
      <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div><label className="block text-sm font-bold text-foreground mb-3">Builder Name</label><input type="text" value={formData.builder_name} onChange={(e) => updateField('builder_name', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">GST Number</label><input type="text" value={formData.builder_gst} onChange={(e) => updateField('builder_gst', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-mono" /></div>
          <div className="md:col-span-2"><label className="block text-sm font-bold text-foreground mb-3">Builder Address</label><textarea value={formData.builder_address} onChange={(e) => updateField('builder_address', e.target.value)} rows={3} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">Email</label><input type="email" value={formData.builder_email} onChange={(e) => updateField('builder_email', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" /></div>
          <div><label className="block text-sm font-bold text-foreground mb-3">Phone</label><input type="tel" value={formData.builder_phone} onChange={(e) => updateField('builder_phone', e.target.value)} className="w-full px-4 py-3 border-2 border-border rounded-xl bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" /></div>
        </div>
      </motion.div>
    </motion.div>
  );

  const UnitsSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl shadow-lg"><Box className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Unit Configurations</h2><p className="text-muted-foreground mt-1">Types and quantities of units available</p></div></div>
      <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {formData.unit_configs.length > 0 ? <div className="space-y-4">{formData.unit_configs.map((config: any, idx: number) => (<div key={idx} className="flex items-center gap-4 p-5 glass-card rounded-xl border border-accent/30"><div className="flex-1"><p className="font-bold text-foreground text-lg">{config.type}</p><p className="text-sm text-muted-foreground mt-1">{config.count && `${config.count} units`} {config.area && `• ${config.area}`}</p></div><input type="number" value={config.count || ''} onChange={(e) => { const updated = [...formData.unit_configs]; updated[idx].count = e.target.value; updateField('unit_configs', updated); }} placeholder="Count" className="w-24 px-3 py-2 border-2 border-accent/30 rounded-lg bg-muted/50 text-foreground focus:ring-2 focus:ring-primary" /></div>))}</div> : <div className="text-center py-12"><Box className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" /><p className="text-muted-foreground">No unit configurations extracted</p><p className="text-sm text-muted-foreground mt-2">You can manually add them later</p></div>}
      </motion.div>
    </motion.div>
  );

  const AmenitiesSection = () => {
    const toggleAmenity = (amenity: string) => { const current = formData.amenities || []; if (current.includes(amenity)) updateField('amenities', current.filter((a: string) => a !== amenity)); else updateField('amenities', [...current, amenity]); };
    const allAmenities = ['Swimming Pool','Gymnasium','Clubhouse','24/7 Security',"Children's Play Area","Parking","Garden","Elevator","Power Backup","Intercom","CCTV","Jogging Track","Tennis Court","Badminton Court","Basketball Court","Yoga Center","Spa","Library","Indoor Games","Amphitheater"];
    return (
      <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl shadow-lg"><Star className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Amenities</h2><p className="text-muted-foreground mt-1">Select all facilities available in your project</p></div></div>
        <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{allAmenities.map((amenity, idx) => { const isSelected = formData.amenities?.includes(amenity); return (<button key={amenity} onClick={() => toggleAmenity(amenity)} className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-left ${isSelected ? 'glass-card-strong bg-accent/20 border-accent shadow-lg glow' : 'glass-card border-border hover:border-accent/50'}`}><div className="flex items-start justify-between"><span className={`text-sm font-semibold ${isSelected ? 'text-accent' : 'text-foreground'}`}>{amenity}</span>{isSelected && <Check className="w-5 h-5 text-accent flex-shrink-0" />}</div></button>); })}</div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6 p-4 glass-card rounded-xl border border-accent/30"><p className="text-sm text-foreground"><CheckCircle className="inline w-4 h-4 mr-2 text-accent" /><strong>{formData.amenities?.length || 0}</strong> amenities selected</p></motion.div>
        </motion.div>
      </motion.div>
    );
  };

  const MediaSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl shadow-lg"><ImageIcon className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Media Gallery</h2><p className="text-muted-foreground mt-1">Images extracted from your PDF</p></div></div>
      <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {formData.images && formData.images.length > 0 ? <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{formData.images.map((img: string, idx: number) => (<div key={idx} className="group relative aspect-video rounded-xl overflow-hidden border-2 border-border hover:border-primary/50 transition-all shadow-lg"><img src={img} alt={`Project ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" /></div>))}</div> : <div className="text-center py-16"><ImageIcon className="w-20 h-20 text-muted-foreground mx-auto mb-4 opacity-50" /><p className="text-muted-foreground text-lg font-medium">No images extracted from PDF</p></div>}
      </motion.div>
    </motion.div>
  );

  const PricingSection = () => (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg"><DollarSign className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Pricing Details</h2><p className="text-muted-foreground mt-1">Configure pricing for different unit types</p></div></div>
      <motion.div className="glass-card rounded-2xl p-8 border border-border shadow-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {formData.pricing_details && formData.pricing_details.length > 0 ? <div className="space-y-4">{formData.pricing_details.map((pricing: any, idx: number) => (<div key={idx} className="grid grid-cols-3 gap-4 p-5 glass-card rounded-xl border border-accent/30"><div><label className="text-xs font-bold text-muted-foreground uppercase">Unit Type</label><p className="text-foreground font-bold mt-1">{pricing.unit_type}</p></div><div><label className="text-xs font-bold text-muted-foreground uppercase">Starting Price</label><input type="text" value={pricing.starting_price} onChange={(e) => { const updated = [...formData.pricing_details]; updated[idx].starting_price = e.target.value; updateField('pricing_details', updated); }} className="w-full px-3 py-2 border-2 border-accent/30 rounded-lg bg-muted/50 text-foreground mt-1" /></div><div><label className="text-xs font-bold text-muted-foreground uppercase">Price/Sqft</label><input type="text" value={pricing.price_per_sqft || ''} onChange={(e) => { const updated = [...formData.pricing_details]; updated[idx].price_per_sqft = e.target.value; updateField('pricing_details', updated); }} placeholder="₹" className="w-full px-3 py-2 border-2 border-accent/30 rounded-lg bg-muted/50 text-foreground mt-1" /></div></div>))}</div> : <div className="text-center py-12"><DollarSign className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" /><p className="text-muted-foreground">No pricing data extracted</p></div>}
      </motion.div>
    </motion.div>
  );

  const ReviewSection = () => {
    const completionScore = [formData.project_name, formData.rera_id, formData.builder_name, formData.city, formData.amenities?.length > 0].filter(Boolean).length; const totalFields = 5; const percentage = Math.round((completionScore / totalFields) * 100);
    return (
      <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl shadow-lg"><CheckCircle className="w-7 h-7 text-white" /></div><div><h2 className="font-display text-3xl font-bold text-foreground">Review & Save</h2><p className="text-muted-foreground mt-1">Final check before publishing</p></div></div>
        <motion.div className="glass-card border border-accent/30 rounded-2xl p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center justify-between mb-4"><span className="text-foreground font-semibold">Profile Completion</span><span className="text-2xl font-bold text-accent">{percentage}%</span></div>
          <div className="w-full h-4 bg-muted rounded-full overflow-hidden"><motion.div className="h-full gold-gradient transition-all duration-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 1, ease: 'easeOut' }} /></div>
        </motion.div>
      </motion.div>
    );
  };

  const renderSection = () => { switch (activeSection) { case 'overview': return <OverviewSection />; case 'location': return <LocationSection />; case 'builder': return <BuilderSection />; case 'units': return <UnitsSection />; case 'amenities': return <AmenitiesSection />; case 'media': return <MediaSection />; case 'pricing': return <PricingSection />; case 'review': return <ReviewSection />; default: return null; } };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <motion.div className="fixed top-0 left-0 right-0 h-1.5 bg-muted z-50"><motion.div className="h-full gold-gradient shadow-lg" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} /></motion.div>

      <header className="glass-card-strong border-b border-border/30 sticky top-1.5 z-40 shadow-lg backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div><h1 className="font-display text-2xl font-bold text-foreground">{formData.project_name || projectName}</h1><p className="text-sm text-muted-foreground mt-1 flex items-center gap-2"><span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-accent/20 text-accent rounded-full text-xs font-semibold">Step {currentSectionIndex + 1}/{sections.length}</span><span>•</span><span className="font-medium text-accent">{sections[currentSectionIndex]?.label}</span></p></div>
          <div className="flex gap-3"><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="px-5 py-2.5 text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted/80 rounded-xl">Cancel</motion.button><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSave} className="group px-6 py-2.5 gold-gradient text-primary-foreground font-semibold rounded-xl flex items-center gap-2"><Save className="w-4 h-4" />Save Changes</motion.button></div>
        </div>
      </header>

      <div className="flex relative">
        <motion.div 
          animate={{ width: isSidebarOpen ? 320 : 0 }} 
          transition={{ duration: 0.3 }} 
          className="glass-card-strong border-r border-border/30 overflow-hidden max-h-[calc(100vh-90px)] overflow-y-auto"
        >
          <div className="p-6 space-y-2 w-80">
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-3 py-2 mb-4">
              Sections
            </div>
            {sections.map((section, idx) => (
              <motion.button
                key={section.id}
                whileHover={{ x: 4 }}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center gap-4 group relative overflow-hidden ${
                  activeSection === section.id
                    ? 'glass-card-strong bg-accent/20 border-2 border-accent text-accent shadow-lg glow'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border-2 border-transparent'
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl transition-all ${
                    activeSection === section.id
                      ? 'bg-accent/30 text-accent shadow-md'
                      : 'bg-muted text-muted-foreground group-hover:bg-muted/80'
                  }`}
                >
                  {section.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold">{section.label}</div>
                  <div className="text-xs opacity-70">{section.description}</div>
                </div>
                {idx <= currentSectionIndex && (
                  <Check className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>

        <div className="flex-1 overflow-auto max-h-[calc(100vh-90px)]">
        <div className="max-w-5xl mx-auto px-6 py-10">
            {renderSection()}

            <div className="flex gap-4 mt-12 sticky bottom-0 bg-gradient-to-t from-background/95 via-background/90 to-transparent pt-8 pb-6 backdrop-blur-sm">
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                if (currentSectionIndex > 0) {
                    setActiveSection(sections[currentSectionIndex - 1].id);
                }
                }}
                disabled={currentSectionIndex === 0}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold ${
                currentSectionIndex === 0
                    ? "opacity-40 cursor-not-allowed bg-muted text-muted-foreground"
                    : "glass-card text-foreground border-2 border-border hover:border-primary/50 hover:shadow-xl hover:-translate-y-0.5"
                }`}
            >
                <ArrowLeft className="w-4 h-4" />
                Previous
            </motion.button>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                if (currentSectionIndex < sections.length - 1) {
                    setActiveSection(sections[currentSectionIndex + 1].id);
                } else {
                    handleSave();
                }
                }}
                className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold gold-gradient text-primary-foreground shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
                {currentSectionIndex === sections.length - 1 ? (
                <>
                    <Save className="w-4 h-4" />
                    Save Project
                </>
                ) : (
                <>
                    Next
                    <ArrowRight className="w-4 h-4" />
                </>
                )}
            </motion.button>
            </div>
        </div>
        </div>

      </div>
    </div>
  );
};

export default ProjectDetailsEditor;
