import React from 'react';
import { ArrowLeft, Edit, MapPin, Briefcase, Home, CheckCircle, Star, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProjectPreviewProps {
  projectName: string;
  projectDetails: any;
  onEdit: () => void;
  onBack: () => void;
}

const ProjectPreview: React.FC<ProjectPreviewProps> = ({ projectName, projectDetails, onEdit, onBack }) => {
  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <header className="glass-card-strong border-b border-border/30 sticky top-0 z-10 shadow-lg backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onBack} className="flex items-center gap-2 px-4 py-2.5 text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted/80 rounded-xl transition-all font-medium">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onEdit} className="group flex items-center gap-2 px-6 py-3 gold-gradient text-primary-foreground font-semibold rounded-xl transition-all duration-200 shadow-lg">
            <Edit className="w-5 h-5" />
            <span>Edit Project Details</span>
          </motion.button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="font-display text-5xl font-bold text-foreground mb-3">{projectDetails.project_name || projectName}</h1>
            <p className="text-lg text-muted-foreground">AI-extracted project overview</p>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-card bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl p-6 mb-8 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-500/20 rounded-xl">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-900 mb-1">PDF Analysis Complete</h3>
                <p className="text-emerald-800 text-sm leading-relaxed">This is a preview of the data extracted from your PDF. Click "Edit Project Details" to review all sections, make changes, and save your project.</p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 gold-gradient rounded-xl shadow-lg"><Home className="w-6 h-6 text-primary-foreground" /></div>
                  <div>
                    <h2 className="text-2xl font-bold font-display text-foreground">Key Project Stats</h2>
                    <p className="text-sm text-muted-foreground">Overview of the project configuration</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {[
                    { label: 'RERA ID', value: projectDetails.rera_id || 'Not available' },
                    { label: 'Possession', value: projectDetails.possession_date || 'Not available' },
                    { label: 'Listing Type', value: projectDetails.listing_type || 'Project' },
                    { label: 'Status', value: projectDetails.construction_status || 'Under Construction' },
                    { label: 'Property Type', value: projectDetails.property_type || 'Apartment' },
                    { label: 'Total Units', value: projectDetails.total_units || 'N/A' },
                  ].map((stat, idx) => (
                    <motion.div key={idx} variants={itemVariants} className="group relative glass-card rounded-xl p-5 border border-border hover:border-primary/50 transition-all hover:shadow-lg hover:glow">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                      </div>
                      <p className="text-base font-bold text-foreground">{stat.value}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg"><Briefcase className="w-6 h-6 text-white" /></div>
                  <div>
                    <h2 className="text-2xl font-bold font-display text-foreground">Project Details</h2>
                    <p className="text-sm text-muted-foreground">Additional configuration info</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Total Land Area', value: projectDetails.total_land_area },
                    { label: 'Total Towers', value: projectDetails.total_towers },
                    { label: 'Floor Count', value: projectDetails.floor_count },
                    { label: 'Basement Area', value: projectDetails.basement_area },
                  ].filter(item => item.value).map((item, idx) => (
                    <motion.div key={idx} variants={itemVariants} className="flex justify-between items-center pb-4 border-b border-border last:border-0 last:pb-0">
                      <span className="text-muted-foreground font-medium">{item.label}</span>
                      <span className="font-bold text-foreground">{item.value}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {projectDetails.unit_configs && projectDetails.unit_configs.length > 0 && (
                <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl shadow-lg"><Home className="w-6 h-6 text-white" /></div>
                    <div>
                      <h2 className="text-2xl font-bold font-display text-foreground">Unit Configurations</h2>
                      <p className="text-sm text-muted-foreground">Available unit types</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {projectDetails.unit_configs.map((config: any, idx: number) => (
                      <motion.div key={idx} variants={itemVariants} className="glass-card rounded-xl p-5 border-2 border-accent/30 hover:border-accent/60 transition-all">
                        <p className="font-bold text-foreground text-lg mb-2">{config.type}</p>
                        <div className="flex gap-3 text-sm text-muted-foreground">{config.count && <span>• {config.count} units</span>}{config.area && <span>• {config.area}</span>}</div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {projectDetails.description && (
                <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl shadow-lg"><Edit className="w-6 h-6 text-white" /></div>
                    <div>
                      <h2 className="text-2xl font-bold font-display text-foreground">Project Description</h2>
                      <p className="text-sm text-muted-foreground">About this project</p>
                    </div>
                  </div>
                  <p className="text-foreground/80 leading-relaxed">{projectDetails.description}</p>
                </motion.div>
              )}
            </div>

            <div className="space-y-6">
              <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg"><Briefcase className="w-5 h-5 text-white" /></div>
                  <div>
                    <h2 className="text-xl font-bold font-display text-foreground">Builder Details</h2>
                    <p className="text-xs text-muted-foreground">Developer information</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {projectDetails.builder_name && (<div><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Builder Name</p><p className="font-bold text-foreground">{projectDetails.builder_name}</p></div>)}
                  {projectDetails.builder_gst && (<div><p className="text-xs font-bold text-muted-foreground uppercase mb-1">GST Number</p><p className="text-sm font-mono text-foreground/70">{projectDetails.builder_gst}</p></div>)}
                  {projectDetails.builder_address && (<div><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Address</p><p className="text-sm text-foreground/80 leading-relaxed">{projectDetails.builder_address}</p></div>)}
                  {projectDetails.builder_email && (<div><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Email</p><p className="text-sm text-primary">{projectDetails.builder_email}</p></div>)}
                  {projectDetails.builder_phone && (<div><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Phone</p><p className="text-sm text-foreground/80">{projectDetails.builder_phone}</p></div>)}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl shadow-lg"><MapPin className="w-5 h-5 text-white" /></div>
                  <div>
                    <h2 className="text-xl font-bold font-display text-foreground">Location</h2>
                    <p className="text-xs text-muted-foreground">Project address</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {projectDetails.city && (<div className="flex items-center gap-2"><span className="text-2xl">🏙️</span><div><p className="text-xs text-muted-foreground">City</p><p className="font-semibold text-foreground">{projectDetails.city}</p></div></div>)}
                  {projectDetails.state && (<div className="flex items-center gap-2"><span className="text-2xl">📍</span><div><p className="text-xs text-muted-foreground">State</p><p className="font-semibold text-foreground">{projectDetails.state}</p></div></div>)}
                  {projectDetails.zipcode && (<div className="flex items-center gap-2"><span className="text-2xl">🔢</span><div><p className="text-xs text-muted-foreground">Zipcode</p><p className="font-semibold text-foreground">{projectDetails.zipcode}</p></div></div>)}
                </div>
              </motion.div>

              {projectDetails.amenities && projectDetails.amenities.length > 0 && (
                <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl shadow-lg"><Star className="w-5 h-5 text-white" /></div>
                    <div>
                      <h2 className="text-xl font-bold font-display text-foreground">Amenities</h2>
                      <p className="text-xs text-muted-foreground">{projectDetails.amenities.length} facilities</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {projectDetails.amenities.map((amenity: string, index: number) => (
                      <motion.span key={index} variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/20 border border-accent/40 text-accent text-xs font-semibold rounded-full"><CheckCircle className="w-3.5 h-3.5" />{amenity}</motion.span>
                    ))}
                  </div>
                </motion.div>
              )}

              {projectDetails.images && projectDetails.images.length > 0 && (
                <motion.div variants={itemVariants} className="glass-card rounded-2xl shadow-xl p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl shadow-lg"><ImageIcon className="w-5 h-5 text-white" /></div>
                    <div>
                      <h2 className="text-xl font-bold font-display text-foreground">Media Gallery</h2>
                      <p className="text-xs text-muted-foreground">{projectDetails.images.length} images</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {projectDetails.images.slice(0, 4).map((img: string, idx: number) => (
                      <motion.div key={idx} variants={itemVariants} className="group relative aspect-video rounded-xl overflow-hidden border-2 border-border hover:border-primary/50 transition-all shadow-md">
                        <img src={img} alt={`Media ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                      </motion.div>
                    ))}
                  </div>

                  {projectDetails.images.length > 4 && (<p className="text-xs text-muted-foreground mt-3 text-center">+{projectDetails.images.length - 4} more images</p>)}
                </motion.div>
              )}
            </div>
          </div>

          <motion.div variants={itemVariants} className="mt-10 gold-gradient rounded-2xl p-8 text-primary-foreground shadow-2xl">
            <div className="flex items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl font-bold mb-2">Ready to finalize your project?</h3>
                <p className="text-primary-foreground/80">Review and edit all details before publishing.</p>
              </div>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onEdit} className="px-8 py-4 bg-primary-foreground text-accent hover:bg-primary-foreground/90 font-bold rounded-xl transition-all hover:shadow-2xl whitespace-nowrap">Edit All Details</motion.button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProjectPreview;
