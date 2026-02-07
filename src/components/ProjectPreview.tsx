// import React from 'react';
// import { FiArrowLeft, FiEdit } from 'react-icons/fi';

// interface ProjectPreviewProps {
//   projectName: string;
//   projectDetails: {
//     rera_id?: string;
//     possession_date?: string;
//     listing_type?: string;
//     construction_status?: string;
//     property_type?: string;
//     total_land_area?: string;
//     total_towers?: string;
//     total_units?: string;
//     basement_area?: string;
//     builder_name?: string;
//     builder_gst?: string;
//     builder_address?: string;
//     description?: string;
//     amenities?: string[];
//     [key: string]: any;
//   };
//   onEdit: () => void;
//   onBack: () => void;
// }

// const ProjectPreview: React.FC<ProjectPreviewProps> = ({
//   projectName,
//   projectDetails,
//   onEdit,
//   onBack,
// }) => {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
//       {/* Header */}
//       <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
//           >
//             <FiArrowLeft className="w-5 h-5" />
//             <span>Back</span>
//           </button>
//           <button
//             onClick={onEdit}
//             className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
//           >
//             <FiEdit className="w-5 h-5" />
//             <span>Edit project details</span>
//           </button>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Project Title */}
//         <div className="mb-8">
//           <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
//             {projectName}
//           </h1>
//           <p className="text-slate-600 dark:text-slate-400">Project overview</p>
//         </div>

//         {/* Info Alert */}
//         <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 mb-8">
//           <p className="text-emerald-800 dark:text-emerald-200 text-sm">
//             ✓ This is the head-only overview for the project. When you click the Edit button, all sections (Overview, Project Location, Builder & Details, Unit Configurations, Amenities, Media, Pricing & Sales) will be available for full edit access.
//           </p>
//         </div>

//         {/* Two Column Layout */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Left Column - Project Details */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Key Project Stats */}
//             <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//               <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
//                 Key project stats
//               </h2>
//               <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
//                 Snapshot of the configuration from the listing
//               </p>
//               <div className="grid grid-cols-3 gap-6">
//                 <div>
//                   <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">RERA ID</p>
//                   <p className="text-lg font-bold text-slate-900 dark:text-white mt-2">
//                     {projectDetails.rera_id || 'P92480005981'}
//                   </p>
//                 </div>
//                 <div>
//                   <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">Possession date</p>
//                   <p className="text-lg font-bold text-slate-900 dark:text-white mt-2">
//                     {projectDetails.possession_date || '01 Dec 2024'}
//                   </p>
//                 </div>
//                 <div>
//                   <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">Listing type</p>
//                   <p className="text-lg font-bold text-slate-900 dark:text-white mt-2">
//                     {projectDetails.listing_type || 'Project (Multiple Units)'}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Project Details */}
//             <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//               <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                 Project details
//               </h2>
//               <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
//                 High-level configuration only
//               </p>
//               <div className="space-y-4">
//                 <div className="flex justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
//                   <span className="text-slate-600 dark:text-slate-400">Construction status</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.construction_status || 'Under Construction'}
//                   </span>
//                 </div>
//                 <div className="flex justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
//                   <span className="text-slate-600 dark:text-slate-400">Property type</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.property_type || 'Apartment'}
//                   </span>
//                 </div>
//                 <div className="flex justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
//                   <span className="text-slate-600 dark:text-slate-400">Total land area</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.total_land_area || '2.5 Acres'}
//                   </span>
//                 </div>
//                 <div className="flex justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
//                   <span className="text-slate-600 dark:text-slate-400">Total towers</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.total_towers || '4 Towers'}
//                   </span>
//                 </div>
//                 <div className="flex justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
//                   <span className="text-slate-600 dark:text-slate-400">Total units</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.total_units || '128 Units'}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-slate-600 dark:text-slate-400">Basement area</span>
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.basement_area || '15,000 Sq. Ft.'}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Project Description */}
//             {projectDetails.description && (
//               <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                   Project description
//                 </h2>
//                 <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
//                   How this project appears to buyers
//                 </p>
//                 <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
//                   {projectDetails.description}
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* Right Column - Builder & Amenities */}
//           <div className="space-y-6">
//             {/* Builder & Details */}
//             <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//               <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                 Builder & details
//               </h2>
//               <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
//                 Pulled from the Builder section
//               </p>
//               <div className="space-y-3">
//                 <div>
//                   <p className="font-semibold text-slate-900 dark:text-white">
//                     {projectDetails.builder_name || 'E-Infra Constructions LLP'}
//                   </p>
//                   <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
//                     {projectDetails.builder_gst || 'GST: 36-TEYV3486/87SJ54'}
//                   </p>
//                 </div>
//                 <p className="text-sm text-slate-600 dark:text-slate-400 mt-4">
//                   {projectDetails.builder_address || 'Plot No. 32, G Floor, Brndhavan Colony, NP Rajasunagta Regalia, Gandipt Road, K.V. Rangareddy, Rajendra Nagar, Telangana, India, 500075'}
//                 </p>
//                 <p className="text-xs text-slate-600 dark:text-slate-400 mt-4">
//                   Listing available in "Builder & Details" after clicking Edit project details.
//                 </p>
//               </div>
//             </div>

//             {/* Amenities */}
//             {projectDetails.amenities && projectDetails.amenities.length > 0 && (
//               <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                   Amenities
//                 </h2>
//                 <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
//                   Top amenities configured for this project
//                 </p>
//                 <div className="flex flex-wrap gap-2">
//                   {projectDetails.amenities.map((amenity: string, index: number) => (
//                     <span
//                       key={index}
//                       className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-full"
//                     >
//                       {amenity}
//                     </span>
//                   ))}
//                 </div>
//                 <p className="text-xs text-slate-600 dark:text-slate-400 mt-4">
//                   Amenities can be managed from the Amenities section in edit mode.
//                 </p>
//               </div>
//             )}

//             {/* Media Gallery */}
//             <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
//               <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                 Media gallery
//               </h2>
//               <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
//                 Key visuals from the Media section
//               </p>
//               <div className="bg-slate-200 dark:bg-slate-700 rounded-lg h-40 flex items-center justify-center">
//                 <p className="text-slate-500 dark:text-slate-400 text-sm">
//                   Media uploads available in edit mode
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProjectPreview;



import React from 'react';
import { 
  FiArrowLeft, FiEdit, FiMapPin, FiBriefcase, FiHome, 
  FiCalendar, FiCheckCircle, FiStar, FiImage 
} from 'react-icons/fi';

interface ProjectPreviewProps {
  projectName: string;
  projectDetails: any;
  onEdit: () => void;
  onBack: () => void;
}

const ProjectPreview: React.FC<ProjectPreviewProps> = ({
  projectName,
  projectDetails,
  onEdit,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/20 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      {/* Header */}
      <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Dashboard</span>
          </button>
          <button
            onClick={onEdit}
            className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
          >
            <FiEdit className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span>Edit Project Details</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Project Title */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 dark:from-white dark:via-blue-100 dark:to-indigo-100 bg-clip-text text-transparent mb-3">
            {projectDetails.project_name || projectName}
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">AI-extracted project overview</p>
        </div>

        {/* Info Alert */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-2 border-emerald-200 dark:border-emerald-800 rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-800 rounded-xl">
              <FiCheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900 dark:text-emerald-100 mb-1">PDF Analysis Complete</h3>
              <p className="text-emerald-800 dark:text-emerald-200 text-sm leading-relaxed">
                This is a preview of the data extracted from your PDF. Click "Edit Project Details" to review all sections, 
                make changes, and save your project.
              </p>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key Stats */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-lg">
                  <FiHome className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Key Project Stats</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Overview of the project configuration</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { label: 'RERA ID', value: projectDetails.rera_id || 'Not available', icon: '🏷️' },
                  { label: 'Possession', value: projectDetails.possession_date || 'Not available', icon: '📅' },
                  { label: 'Listing Type', value: projectDetails.listing_type || 'Project', icon: '📋' },
                  { label: 'Status', value: projectDetails.construction_status || 'Under Construction', icon: '🏗️' },
                  { label: 'Property Type', value: projectDetails.property_type || 'Apartment', icon: '🏠' },
                  { label: 'Total Units', value: projectDetails.total_units || 'N/A', icon: '📊' },
                ].map((stat, idx) => (
                  <div key={idx} className="group relative bg-gradient-to-br from-slate-50 to-white dark:from-slate-700 dark:to-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:shadow-lg">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.label}</p>
                      <span className="text-xl opacity-60 group-hover:scale-110 transition-transform">{stat.icon}</span>
                    </div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Details */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
                  <FiBriefcase className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project Details</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Additional configuration info</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {[
                  { label: 'Total Land Area', value: projectDetails.total_land_area },
                  { label: 'Total Towers', value: projectDetails.total_towers },
                  { label: 'Floor Count', value: projectDetails.floor_count },
                  { label: 'Basement Area', value: projectDetails.basement_area },
                ].filter(item => item.value).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700 last:border-0 last:pb-0">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">{item.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Unit Configurations */}
            {projectDetails.unit_configs && projectDetails.unit_configs.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl shadow-lg">
                    <FiHome className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Unit Configurations</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Available unit types</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {projectDetails.unit_configs.map((config: any, idx: number) => (
                    <div key={idx} className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-xl p-5 border-2 border-teal-200 dark:border-teal-800">
                      <p className="font-bold text-slate-900 dark:text-white text-lg mb-2">{config.type}</p>
                      <div className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
                        {config.count && <span>• {config.count} units</span>}
                        {config.area && <span>• {config.area}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {projectDetails.description && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl shadow-lg">
                    <FiEdit className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project Description</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">About this project</p>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {projectDetails.description}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Builder & Additional Info */}
          <div className="space-y-6">
            {/* Builder Details */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg">
                  <FiBriefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Builder Details</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Developer information</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {projectDetails.builder_name && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Builder Name</p>
                    <p className="font-bold text-slate-900 dark:text-white">{projectDetails.builder_name}</p>
                  </div>
                )}
                
                {projectDetails.builder_gst && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">GST Number</p>
                    <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{projectDetails.builder_gst}</p>
                  </div>
                )}
                
                {projectDetails.builder_address && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Address</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{projectDetails.builder_address}</p>
                  </div>
                )}
                
                {projectDetails.builder_email && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Email</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">{projectDetails.builder_email}</p>
                  </div>
                )}
                
                {projectDetails.builder_phone && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Phone</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{projectDetails.builder_phone}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Location */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl shadow-lg">
                  <FiMapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Location</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Project address</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {projectDetails.city && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🏙️</span>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">City</p>
                      <p className="font-semibold text-slate-900 dark:text-white">{projectDetails.city}</p>
                    </div>
                  </div>
                )}
                
                {projectDetails.state && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📍</span>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">State</p>
                      <p className="font-semibold text-slate-900 dark:text-white">{projectDetails.state}</p>
                    </div>
                  </div>
                )}
                
                {projectDetails.zipcode && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🔢</span>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Zipcode</p>
                      <p className="font-semibold text-slate-900 dark:text-white">{projectDetails.zipcode}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Amenities */}
            {projectDetails.amenities && projectDetails.amenities.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl shadow-lg">
                    <FiStar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Amenities</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{projectDetails.amenities.length} facilities</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {projectDetails.amenities.map((amenity: string, index: number) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full"
                    >
                      <FiCheckCircle className="w-3.5 h-3.5" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Media Gallery */}
            {projectDetails.images && projectDetails.images.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl shadow-lg">
                    <FiImage className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Media Gallery</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{projectDetails.images.length} images</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {projectDetails.images.slice(0, 4).map((img: string, idx: number) => (
                    <div key={idx} className="group relative aspect-video rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-600 transition-all shadow-md">
                      <img src={img} alt={`Media ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  ))}
                </div>
                
                {projectDetails.images.length > 4 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
                    +{projectDetails.images.length - 4} more images
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Banner */}
        <div className="mt-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-8 text-white shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Ready to finalize your project?</h3>
              <p className="text-blue-100">Review and edit all details before publishing.</p>
            </div>
            <button
              onClick={onEdit}
              className="px-8 py-4 bg-white text-blue-600 hover:bg-blue-50 font-bold rounded-xl transition-all hover:shadow-2xl hover:-translate-y-1"
            >
              Edit All Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPreview;