// import React, { useState } from 'react';
// import { FiChevronDown, FiSave, FiX, FiCheck, FiEdit2, FiMapPin, FiBriefcase, FiBox, FiStar, FiImage, FiDollarSign, FiCheckCircle, FiArrowLeft, FiArrowRight } from 'react-icons/fi';

// type DetailSection = 'overview' | 'location' | 'builder' | 'units' | 'amenities' | 'media' | 'pricing' | 'review';

// interface ProjectDetailsEditorProps {
//   projectName?: string;
//   onClose?: () => void;
// }


// const ProjectDetailsEditor: React.FC<ProjectDetailsEditorProps> = ({ 
//   projectName = 'Skyven - 755 feet Luxury Apartments',
//   onClose 
// }) => {
//   const [activeSection, setActiveSection] = useState<DetailSection>('overview');
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);

//   const sections: { id: DetailSection; label: string; icon: React.ReactNode; description: string }[] = [
//     { id: 'overview', label: 'Overview', icon: <FiEdit2 className="w-4 h-4" />, description: 'Basic project info' },
//     { id: 'location', label: 'Location', icon: <FiMapPin className="w-4 h-4" />, description: 'Project address' },
//     { id: 'builder', label: 'Builder', icon: <FiBriefcase className="w-4 h-4" />, description: 'Builder details' },
//     { id: 'units', label: 'Units', icon: <FiBox className="w-4 h-4" />, description: 'Unit config' },
//     { id: 'amenities', label: 'Amenities', icon: <FiStar className="w-4 h-4" />, description: 'Facilities' },
//     { id: 'media', label: 'Media', icon: <FiImage className="w-4 h-4" />, description: 'Images & videos' },
//     { id: 'pricing', label: 'Pricing', icon: <FiDollarSign className="w-4 h-4" />, description: 'Price details' },
//     { id: 'review', label: 'Review', icon: <FiCheckCircle className="w-4 h-4" />, description: 'Final check' },
//   ];

//   const currentSectionIndex = sections.findIndex(s => s.id === activeSection);
//   const progress = ((currentSectionIndex + 1) / sections.length) * 100;

//   // Overview Section
//   const OverviewSection = () => (
//     <div className="space-y-6">
//       <div>
//         <div className="flex items-center gap-3 mb-6">
//           <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
//             <FiEdit2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//           </div>
//           <div>
//             <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Project Summary</h2>
//             <p className="text-sm text-gray-600 dark:text-gray-400">High level details of the project at a glance</p>
//           </div>
//         </div>
        
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {[
//             { label: 'RERA ID', value: 'P92480009501', icon: '🏷️' },
//             { label: 'Listing Type', value: 'Project (Multiple Units)', icon: '📋' },
//             { label: 'Possession Date', value: '01 Dec 2026', icon: '📅' },
//             { label: 'Construction Status', value: 'Under Construction', icon: '🏗️' },
//             { label: 'Property Type', value: 'Apartment', icon: '🏢' },
//             { label: 'Total Units', value: '120 Units', icon: '📊' },
//           ].map((item, idx) => (
//             <div key={idx} className="group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850 rounded-xl p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300">
//               <div className="flex items-start justify-between">
//                 <div className="flex-1">
//                   <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 block">{item.label}</label>
//                   <p className="text-lg font-bold text-gray-900 dark:text-white">{item.value}</p>
//                 </div>
//                 <span className="text-2xl opacity-60 group-hover:opacity-100 transition-opacity">{item.icon}</span>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>

//       <div>
//         <div className="flex items-center gap-3 mb-4">
//           <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
//             <FiBriefcase className="w-5 h-5 text-purple-600 dark:text-purple-400" />
//           </div>
//           <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Builder Information</h3>
//         </div>
//         <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800/50 space-y-4">
//           <div>
//             <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2 block">Builder Name</label>
//             <p className="text-lg font-bold text-gray-900 dark:text-white">E-Infra Constructions LLP</p>
//           </div>
//           <div>
//             <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2 block">GST</label>
//             <p className="text-base font-mono text-gray-900 dark:text-white">36LVE354578V5Z4</p>
//           </div>
//         </div>
//       </div>

//       <div>
//         <div className="flex items-center gap-3 mb-4">
//           <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
//             <FiStar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
//           </div>
//           <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Key Amenities</h3>
//         </div>
//         <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800/50">
//           <div className="flex flex-wrap gap-2">
//             {['Swimming Pool', 'Gymnasium', 'Clubhouse', '24/7 Security', "Children's Play Area"].map((amenity) => (
//               <div key={amenity} className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-800 rounded-full hover:shadow-md transition-shadow">
//                 <FiCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
//                 <span className="text-sm font-medium text-gray-900 dark:text-white">{amenity}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   // Location Section
//   const LocationSection = () => (
//     <div className="space-y-6">
//       <div className="flex items-center gap-3 mb-6">
//         <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
//           <FiMapPin className="w-6 h-6 text-red-600 dark:text-red-400" />
//         </div>
//         <div>
//           <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Project Location</h2>
//           <p className="text-sm text-gray-600 dark:text-gray-400">Set the exact location of your project</p>
//         </div>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg space-y-6">
//         <div className="grid grid-cols-2 gap-4">
//           <div className="col-span-2 md:col-span-1">
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Property Type</label>
//             <select className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all">
//               <option>Select property type</option>
//               <option>Apartment</option>
//               <option>Villa</option>
//               <option>Commercial</option>
//             </select>
//           </div>
//           <div className="col-span-2 md:col-span-1">
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Street Address</label>
//             <input type="text" placeholder="Enter street number and address..." className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all" />
//           </div>
//         </div>

//         <div className="grid grid-cols-3 gap-4">
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">City</label>
//             <select className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all">
//               <option>Select City</option>
//             </select>
//           </div>
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">State</label>
//             <select className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all">
//               <option>Select State code</option>
//             </select>
//           </div>
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Zipcode</label>
//             <input type="text" placeholder="Enter code" className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all" />
//           </div>
//         </div>

//         <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
//           <p className="text-sm text-red-600 dark:text-red-400 font-semibold mb-4">Is this your property accurate location?</p>
//           <div className="bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-700 dark:to-gray-800 rounded-lg h-48 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
//             <div className="text-center">
//               <FiMapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
//               <p className="text-gray-500 dark:text-gray-400">Map preview will appear here</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   // Builder Details Section
//   const BuilderSection = () => (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Builder & Project Details</h2>
//         <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Legal entity and contact details</p>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg p-6 space-y-4">
//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Builder Name</label>
//             <input type="text" defaultValue="E-Infra Constructions LLP" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//           </div>
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">GST</label>
//             <input type="text" defaultValue="36LVE354578V5Z4" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//           </div>
//         </div>

//         <div>
//           <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Address</label>
//           <textarea className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" rows={3} defaultValue="Plot No. 32, G Floor, Bindhaavayn Colony, Rajapakshapura, Ganjelpet Road, K.V. Rangareddy, Telangana, India, 500075"></textarea>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Email</label>
//             <input type="email" placeholder="builder@example.com" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//           </div>
//           <div>
//             <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Phone</label>
//             <input type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   // Units Section
//   const UnitsSection = () => (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Unit Configurations</h2>
//         <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Define unit types and configurations</p>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
//         <div className="space-y-3">
//           {['1 BHK', '2 BHK', '3 BHK', '4 BHK'].map((unit) => (
//             <div key={unit} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
//               <span className="font-medium text-gray-900 dark:text-white">{unit}</span>
//               <input type="number" placeholder="Units" className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );

//   // Amenities Section
//   const AmenitiesSection = () => (
//     <div className="space-y-6">
//       <div className="flex items-center gap-3 mb-6">
//         <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
//           <FiStar className="w-6 h-6 text-amber-600 dark:text-amber-400" />
//         </div>
//         <div>
//           <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Amenities</h2>
//           <p className="text-sm text-gray-600 dark:text-gray-400">Select amenities available in the project</p>
//         </div>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
//         <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
//           {['Swimming Pool', 'Gymnasium', 'Clubhouse', '24/7 Security', "Children's Play Area", 'Parking', 'Garden', 'Elevator', 'Intercom'].map((amenity) => (
//             <label key={amenity} className="group relative flex items-center p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:border-amber-400 dark:hover:border-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-all duration-200">
//               <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500 cursor-pointer" />
//               <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">{amenity}</span>
//             </label>
//           ))}
//         </div>
//       </div>
//     </div>
//   );

//   // Media Section
//   const MediaSection = () => (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Media</h2>
//         <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Upload project images and videos</p>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
//         <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
//           <div className="text-4xl mb-2">📷</div>
//           <p className="text-gray-900 dark:text-white font-medium mb-1">Click to upload or drag and drop</p>
//           <p className="text-sm text-gray-600 dark:text-gray-400">PNG, JPG, GIF up to 10MB</p>
//         </div>
//       </div>
//     </div>
//   );

//   // Pricing Section
//   const PricingSection = () => (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Pricing & Sales</h2>
//         <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Configure pricing for different unit types</p>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg p-6 space-y-4">
//         {['1 BHK', '2 BHK', '3 BHK'].map((unit) => (
//           <div key={unit} className="grid grid-cols-3 gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
//             <div>
//               <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Unit Type</label>
//               <p className="text-gray-900 dark:text-white font-medium">{unit}</p>
//             </div>
//             <div>
//               <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Starting Price</label>
//               <input type="number" placeholder="₹" className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//             </div>
//             <div>
//               <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Price per Sqft</label>
//               <input type="number" placeholder="₹" className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );

//   // Review Section
//   const ReviewSection = () => (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Review</h2>
//         <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Review all project details before publishing</p>
//       </div>

//       <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
//         <p className="text-green-800 dark:text-green-200">✓ All required information has been filled. Click Save Changes to publish your project.</p>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
//         <div className="space-y-4">
//           <div className="flex justify-between">
//             <span className="text-gray-600 dark:text-gray-400">Project Name:</span>
//             <span className="font-semibold text-gray-900 dark:text-white">Skyven - 755 feet Luxury Apartments</span>
//           </div>
//           <div className="flex justify-between">
//             <span className="text-gray-600 dark:text-gray-400">Total Units:</span>
//             <span className="font-semibold text-gray-900 dark:text-white">120 Units</span>
//           </div>
//           <div className="flex justify-between">
//             <span className="text-gray-600 dark:text-gray-400">Builder:</span>
//             <span className="font-semibold text-gray-900 dark:text-white">E-Infra Constructions LLP</span>
//           </div>
//           <div className="flex justify-between">
//             <span className="text-gray-600 dark:text-gray-400">Location:</span>
//             <span className="font-semibold text-gray-900 dark:text-white">Kokapet, Hyderabad</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const renderSection = () => {
//     switch (activeSection) {
//       case 'overview':
//         return <OverviewSection />;
//       case 'location':
//         return <LocationSection />;
//       case 'builder':
//         return <BuilderSection />;
//       case 'units':
//         return <UnitsSection />;
//       case 'amenities':
//         return <AmenitiesSection />;
//       case 'media':
//         return <MediaSection />;
//       case 'pricing':
//         return <PricingSection />;
//       case 'review':
//         return <ReviewSection />;
//       default:
//         return null;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900">
//       {/* Progress Bar */}
//       <div className="fixed top-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 z-50">
//         <div 
//           className="h-full bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 transition-all duration-500"
//           style={{ width: `${progress}%` }}
//         />
//       </div>

//       {/* Header */}
//       <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-1 z-40">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
//           <div>
//             <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{projectName}</h1>
//             <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
//               <span className="font-semibold">{currentSectionIndex + 1}</span> of <span className="font-semibold">{sections.length}</span> — <span className="text-blue-600 dark:text-blue-400">{sections[currentSectionIndex]?.label}</span>
//             </p>
//           </div>
//           <div className="flex gap-3">
//             <button 
//               onClick={onClose}
//               className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
//             >
//               Cancel
//             </button>
//             <button className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl">
//               <FiSave className="w-4 h-4" />
//               Save changes
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="flex relative">
//         {/* Sidebar */}
//         <div className={`${isSidebarOpen ? 'w-72' : 'w-0'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 overflow-hidden overflow-y-auto max-h-[calc(100vh-80px)]`}>
//           <div className="p-4 space-y-1">
//             <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-3 py-3 mb-2">
//               Edit Sections
//             </div>
//             {sections.map((section, idx) => (
//               <button
//                 key={section.id}
//                 onClick={() => setActiveSection(section.id)}
//                 className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 group relative ${
//                   activeSection === section.id
//                     ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400'
//                     : 'text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
//                 }`}
//               >
//                 <div className={`p-2 rounded-lg transition-colors ${
//                   activeSection === section.id
//                     ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
//                     : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 group-hover:bg-gray-200 dark:group-hover:bg-gray-600'
//                 }`}>
//                   {section.icon}
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <div className="text-sm font-semibold">{section.label}</div>
//                   <div className="text-xs opacity-70">{section.description}</div>
//                 </div>
//                 {idx + 1 <= currentSectionIndex + 1 && (
//                   <FiCheck className="w-4 h-4 flex-shrink-0 text-green-600 dark:text-green-400" />
//                 )}
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="flex-1 overflow-auto max-h-[calc(100vh-80px)]">
//           <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//             {renderSection()}

//             {/* Bottom Navigation */}
//             <div className="flex gap-3 mt-12 sticky bottom-0 bg-gradient-to-t from-slate-50 to-transparent dark:from-gray-900 pt-6 pb-4">
//               <button
//                 onClick={() => {
//                   if (currentSectionIndex > 0) {
//                     setActiveSection(sections[currentSectionIndex - 1].id);
//                   }
//                 }}
//                 className={`inline-flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
//                   currentSectionIndex === 0
//                     ? 'opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-500'
//                     : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 hover:shadow-lg'
//                 }`}
//                 disabled={currentSectionIndex === 0}
//               >
//                 <FiArrowLeft className="w-4 h-4" />
//                 Previous
//               </button>
//               <button
//                 onClick={() => {
//                   if (currentSectionIndex < sections.length - 1) {
//                     setActiveSection(sections[currentSectionIndex + 1].id);
//                   }
//                 }}
//                 className={`ml-auto inline-flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
//                   currentSectionIndex === sections.length - 1
//                     ? 'opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-500'
//                     : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
//                 }`}
//                 disabled={currentSectionIndex === sections.length - 1}
//               >
//                 Next
//                 <FiArrowRight className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProjectDetailsEditor;


import React, { useState, useEffect } from 'react';
import { 
  FiChevronDown, FiSave, FiX, FiCheck, FiEdit2, FiMapPin, 
  FiBriefcase, FiBox, FiStar, FiImage, FiDollarSign, 
  FiCheckCircle, FiArrowLeft, FiArrowRight, FiAlertCircle 
} from 'react-icons/fi';

type DetailSection = 'overview' | 'location' | 'builder' | 'units' | 'amenities' | 'media' | 'pricing' | 'review';

interface ProjectDetailsEditorProps {
  projectName?: string;
  initialData?: any;
  onSave?: (data: any) => void;
  onClose?: () => void;
}

const ProjectDetailsEditor: React.FC<ProjectDetailsEditorProps> = ({ 
  projectName = 'New Project',
  initialData = {},
  onSave,
  onClose 
}) => {
  const [activeSection, setActiveSection] = useState<DetailSection>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Form state - initialized from extracted data
  const [formData, setFormData] = useState({
    // Overview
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
    
    // Location
    property_address: initialData.property_address || '',
    street_address: initialData.street_address || '',
    city: initialData.city || '',
    state: initialData.state || '',
    zipcode: initialData.zipcode || '',
    
    // Builder
    builder_name: initialData.builder_name || '',
    builder_gst: initialData.builder_gst || '',
    builder_address: initialData.builder_address || '',
    builder_email: initialData.builder_email || '',
    builder_phone: initialData.builder_phone || '',
    
    // Units
    unit_configs: initialData.unit_configs || [],
    
    // Amenities
    amenities: initialData.amenities || [],
    
    // Media
    images: initialData.images || [],
    
    // Pricing
    pricing_details: initialData.pricing_details || [],
    
    // Description
    description: initialData.description || '',
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setHasChanges(true);
  }, [formData]);

  const sections: { id: DetailSection; label: string; icon: React.ReactNode; description: string }[] = [
    { id: 'overview', label: 'Overview', icon: <FiEdit2 className="w-4 h-4" />, description: 'Basic info' },
    { id: 'location', label: 'Location', icon: <FiMapPin className="w-4 h-4" />, description: 'Address' },
    { id: 'builder', label: 'Builder', icon: <FiBriefcase className="w-4 h-4" />, description: 'Builder details' },
    { id: 'units', label: 'Units', icon: <FiBox className="w-4 h-4" />, description: 'Config' },
    { id: 'amenities', label: 'Amenities', icon: <FiStar className="w-4 h-4" />, description: 'Facilities' },
    { id: 'media', label: 'Media', icon: <FiImage className="w-4 h-4" />, description: 'Images' },
    { id: 'pricing', label: 'Pricing', icon: <FiDollarSign className="w-4 h-4" />, description: 'Prices' },
    { id: 'review', label: 'Review', icon: <FiCheckCircle className="w-4 h-4" />, description: 'Final check' },
  ];

  const currentSectionIndex = sections.findIndex(s => s.id === activeSection);
  const progress = ((currentSectionIndex + 1) / sections.length) * 100;

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (onSave) {
      onSave(formData);
    }
  };

  // Overview Section
  const OverviewSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl shadow-lg">
          <FiEdit2 className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Project Overview</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Key details extracted from your PDF</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { label: 'Project Name', field: 'project_name', icon: '🏢', type: 'text' },
          { label: 'RERA ID', field: 'rera_id', icon: '🏷️', type: 'text' },
          { label: 'Listing Type', field: 'listing_type', icon: '📋', type: 'text' },
          { label: 'Possession Date', field: 'possession_date', icon: '📅', type: 'text' },
          { label: 'Construction Status', field: 'construction_status', icon: '🏗️', type: 'select', options: ['Not Started', 'Under Construction', 'Ready to Move', 'Completed'] },
          { label: 'Property Type', field: 'property_type', icon: '🏠', type: 'select', options: ['Apartment', 'Villa', 'Plot', 'Commercial', 'Mixed Use'] },
          { label: 'Total Units', field: 'total_units', icon: '📊', type: 'text' },
          { label: 'Total Towers', field: 'total_towers', icon: '🏢', type: 'text' },
          { label: 'Total Land Area', field: 'total_land_area', icon: '📐', type: 'text' },
          { label: 'Floor Count', field: 'floor_count', icon: '🔢', type: 'text' },
        ].map((item, idx) => (
          <div key={idx} className="group relative bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 transition-all duration-300 hover:shadow-xl">
            <div className="flex items-start justify-between mb-3">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {item.label}
              </label>
              <span className="text-2xl opacity-60 group-hover:scale-110 transition-transform">{item.icon}</span>
            </div>
            {item.type === 'select' ? (
              <select
                value={formData[item.field as keyof typeof formData] as string}
                onChange={(e) => updateField(item.field, e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                {item.options?.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={formData[item.field as keyof typeof formData] as string}
                onChange={(e) => updateField(item.field, e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder={`Enter ${item.label.toLowerCase()}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Description */}
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-2xl p-8 border-2 border-purple-200 dark:border-purple-800/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl shadow-lg">
            <FiEdit2 className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Project Description</h3>
        </div>
        <textarea
          value={formData.description}
          onChange={(e) => updateField('description', e.target.value)}
          rows={6}
          className="w-full px-4 py-3 border-2 border-purple-200 dark:border-purple-800 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
          placeholder="Enter a detailed description of your project..."
        />
      </div>
    </div>
  );

  // Location Section
  const LocationSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl shadow-lg">
          <FiMapPin className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Project Location</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Set the exact location of your property</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Street Address</label>
            <input
              type="text"
              value={formData.street_address}
              onChange={(e) => updateField('street_address', e.target.value)}
              placeholder="Enter street address..."
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">City</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => updateField('city', e.target.value)}
              placeholder="Enter city"
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">State</label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => updateField('state', e.target.value)}
              placeholder="Enter state"
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Zipcode</label>
            <input
              type="text"
              value={formData.zipcode}
              onChange={(e) => updateField('zipcode', e.target.value)}
              placeholder="Enter zipcode"
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
            />
          </div>
        </div>

        <div className="pt-6 border-t-2 border-slate-200 dark:border-slate-700">
          <div className="bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-700 dark:to-slate-800 rounded-xl h-64 border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center">
            <div className="text-center">
              <FiMapPin className="w-16 h-16 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-600 dark:text-slate-400 font-medium">Map preview will appear here</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Location: {formData.city || 'Not set'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Builder Section
  const BuilderSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl shadow-lg">
          <FiBriefcase className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Builder Details</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Information about the developer/builder</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Builder Name</label>
            <input
              type="text"
              value={formData.builder_name}
              onChange={(e) => updateField('builder_name', e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">GST Number</label>
            <input
              type="text"
              value={formData.builder_gst}
              onChange={(e) => updateField('builder_gst', e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Builder Address</label>
            <textarea
              value={formData.builder_address}
              onChange={(e) => updateField('builder_address', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Email</label>
            <input
              type="email"
              value={formData.builder_email}
              onChange={(e) => updateField('builder_email', e.target.value)}
              placeholder="builder@example.com"
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3">Phone</label>
            <input
              type="tel"
              value={formData.builder_phone}
              onChange={(e) => updateField('builder_phone', e.target.value)}
              placeholder="+91 XXXXX XXXXX"
              className="w-full px-4 py-3 border-2 border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Units Section
  const UnitsSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl shadow-lg">
          <FiBox className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Unit Configurations</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Types and quantities of units available</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl">
        {formData.unit_configs.length > 0 ? (
          <div className="space-y-4">
            {formData.unit_configs.map((config: any, idx: number) => (
              <div key={idx} className="flex items-center gap-4 p-5 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 border-2 border-teal-200 dark:border-teal-800 rounded-xl">
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white text-lg">{config.type}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {config.count && `${config.count} units`} {config.area && `• ${config.area}`}
                  </p>
                </div>
                <input
                  type="number"
                  value={config.count || ''}
                  onChange={(e) => {
                    const updated = [...formData.unit_configs];
                    updated[idx].count = e.target.value;
                    updateField('unit_configs', updated);
                  }}
                  placeholder="Count"
                  className="w-24 px-3 py-2 border-2 border-teal-300 dark:border-teal-700 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FiBox className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No unit configurations extracted</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">You can manually add them later</p>
          </div>
        )}
      </div>
    </div>
  );

  // Amenities Section
  const AmenitiesSection = () => {
    const toggleAmenity = (amenity: string) => {
      const current = formData.amenities || [];
      if (current.includes(amenity)) {
        updateField('amenities', current.filter((a: string) => a !== amenity));
      } else {
        updateField('amenities', [...current, amenity]);
      }
    };

    const allAmenities = [
      'Swimming Pool', 'Gymnasium', 'Clubhouse', '24/7 Security', "Children's Play Area",
      'Parking', 'Garden', 'Elevator', 'Power Backup', 'Intercom', 'CCTV',
      'Jogging Track', 'Tennis Court', 'Badminton Court', 'Basketball Court',
      'Yoga Center', 'Spa', 'Library', 'Indoor Games', 'Amphitheater'
    ];

    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl shadow-lg">
            <FiStar className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Amenities</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Select all facilities available in your project</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {allAmenities.map((amenity) => {
              const isSelected = formData.amenities?.includes(amenity);
              return (
                <button
                  key={amenity}
                  onClick={() => toggleAmenity(amenity)}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                    isSelected
                      ? 'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border-emerald-500 dark:border-emerald-600 shadow-lg'
                      : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 hover:border-emerald-300 dark:hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`text-sm font-semibold ${isSelected ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {amenity}
                    </span>
                    {isSelected && (
                      <FiCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
            <p className="text-sm text-emerald-800 dark:text-emerald-200">
              <FiCheckCircle className="inline w-4 h-4 mr-2" />
              <strong>{formData.amenities?.length || 0}</strong> amenities selected
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Media Section
  const MediaSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl shadow-lg">
          <FiImage className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Media Gallery</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Images extracted from your PDF</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl">
        {formData.images && formData.images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {formData.images.map((img: string, idx: number) => (
              <div key={idx} className="group relative aspect-video rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-600 transition-all shadow-lg">
                <img src={img} alt={`Project ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 text-white text-sm font-semibold">
                    Image {idx + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FiImage className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">No images extracted from PDF</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">You can upload images manually later</p>
          </div>
        )}
      </div>
    </div>
  );

  // Pricing Section
  const PricingSection = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg">
          <FiDollarSign className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Pricing Details</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Configure pricing for different unit types</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border-2 border-slate-200 dark:border-slate-700 shadow-xl">
        {formData.pricing_details && formData.pricing_details.length > 0 ? (
          <div className="space-y-4">
            {formData.pricing_details.map((pricing: any, idx: number) => (
              <div key={idx} className="grid grid-cols-3 gap-4 p-5 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Unit Type</label>
                  <p className="text-slate-900 dark:text-white font-bold mt-1">{pricing.unit_type}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Starting Price</label>
                  <input
                    type="text"
                    value={pricing.starting_price}
                    onChange={(e) => {
                      const updated = [...formData.pricing_details];
                      updated[idx].starting_price = e.target.value;
                      updateField('pricing_details', updated);
                    }}
                    className="w-full px-3 py-2 border-2 border-green-300 dark:border-green-700 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Price/Sqft</label>
                  <input
                    type="text"
                    value={pricing.price_per_sqft || ''}
                    onChange={(e) => {
                      const updated = [...formData.pricing_details];
                      updated[idx].price_per_sqft = e.target.value;
                      updateField('pricing_details', updated);
                    }}
                    placeholder="₹"
                    className="w-full px-3 py-2 border-2 border-green-300 dark:border-green-700 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white mt-1"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FiDollarSign className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No pricing data extracted</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">You can add pricing details manually</p>
          </div>
        )}
      </div>
    </div>
  );

  // Review Section
  const ReviewSection = () => {
    const completionScore = [
      formData.project_name,
      formData.rera_id,
      formData.builder_name,
      formData.city,
      formData.amenities?.length > 0,
    ].filter(Boolean).length;
    const totalFields = 5;
    const percentage = Math.round((completionScore / totalFields) * 100);

    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl shadow-lg">
            <FiCheckCircle className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Review & Save</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Final check before publishing</p>
          </div>
        </div>

        {/* Completion Status */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-2 border-indigo-200 dark:border-indigo-800 rounded-2xl p-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-700 dark:text-slate-300 font-semibold">Profile Completion</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {percentage}%
            </span>
          </div>
          <div className="w-full h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 rounded-full"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-lg">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FiEdit2 className="w-5 h-5 text-blue-600" />
              Project Overview
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Name:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.project_name || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">RERA ID:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.rera_id || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Property Type:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.property_type}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-lg">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FiBriefcase className="w-5 h-5 text-amber-600" />
              Builder Info
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Builder:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.builder_name || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">GST:</span>
                <span className="font-semibold text-slate-900 dark:text-white font-mono text-xs">{formData.builder_gst || '-'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-lg">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FiMapPin className="w-5 h-5 text-red-600" />
              Location
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">City:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.city || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">State:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formData.state || '-'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-lg">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FiStar className="w-5 h-5 text-emerald-600" />
              Amenities
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-white">{formData.amenities?.length || 0}</strong> amenities configured
            </p>
          </div>
        </div>

        {percentage === 100 ? (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <FiCheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <p className="text-emerald-800 dark:text-emerald-200 font-semibold">
                ✓ All required information completed! Ready to save.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <FiAlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              <p className="text-amber-800 dark:text-amber-200 font-semibold">
                Some fields are incomplete. Review the sections above.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'overview': return <OverviewSection />;
      case 'location': return <LocationSection />;
      case 'builder': return <BuilderSection />;
      case 'units': return <UnitsSection />;
      case 'amenities': return <AmenitiesSection />;
      case 'media': return <MediaSection />;
      case 'pricing': return <PricingSection />;
      case 'review': return <ReviewSection />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-slate-200 dark:bg-slate-800 z-50">
        <div 
          className="h-full bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 transition-all duration-500 shadow-lg shadow-blue-500/50"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700 sticky top-1.5 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              {formData.project_name || projectName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-semibold">
                Step {currentSectionIndex + 1}/{sections.length}
              </span>
              <span>•</span>
              <span className="font-medium text-blue-600 dark:text-blue-400">{sections[currentSectionIndex]?.label}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-5 py-2.5 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="group px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40"
            >
              <FiSave className="w-4 h-4 group-hover:scale-110 transition-transform" />
              Save Changes
            </button>
          </div>
        </div>
      </div>

      <div className="flex relative">
        {/* Sidebar */}
        <div className={`${isSidebarOpen ? 'w-80' : 'w-0'} bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700 transition-all duration-300 overflow-hidden max-h-[calc(100vh-90px)] overflow-y-auto`}>
          <div className="p-6 space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-3 py-2 mb-4">
              Sections
            </div>
            {sections.map((section, idx) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-4 py-4 rounded-xl transition-all duration-300 flex items-center gap-4 group relative overflow-hidden ${
                  activeSection === section.id
                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border-2 border-blue-400 dark:border-blue-600 text-blue-700 dark:text-blue-300 shadow-lg'
                    : 'text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 border-2 border-transparent'
                }`}
              >
                <div className={`p-2.5 rounded-xl transition-all ${
                  activeSection === section.id
                    ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shadow-md'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-600'
                }`}>
                  {section.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold">{section.label}</div>
                  <div className="text-xs opacity-70">{section.description}</div>
                </div>
                {idx <= currentSectionIndex && (
                  <FiCheck className="w-5 h-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto max-h-[calc(100vh-90px)]">
          <div className="max-w-5xl mx-auto px-6 py-10">
            {renderSection()}

            {/* Navigation */}
            <div className="flex gap-4 mt-12 sticky bottom-0 bg-gradient-to-t from-slate-50/95 via-slate-50/90 to-transparent dark:from-gray-950/95 dark:via-gray-950/90 pt-8 pb-6 backdrop-blur-sm">
              <button
                onClick={() => {
                  if (currentSectionIndex > 0) {
                    setActiveSection(sections[currentSectionIndex - 1].id);
                  }
                }}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  currentSectionIndex === 0
                    ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-500'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 hover:shadow-xl hover:-translate-y-0.5'
                }`}
                disabled={currentSectionIndex === 0}
              >
                <FiArrowLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={() => {
                  if (currentSectionIndex < sections.length - 1) {
                    setActiveSection(sections[currentSectionIndex + 1].id);
                  } else {
                    handleSave();
                  }
                }}
                className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-200 hover:-translate-y-0.5"
              >
                {currentSectionIndex === sections.length - 1 ? (
                  <>
                    <FiSave className="w-4 h-4" />
                    Save Project
                  </>
                ) : (
                  <>
                    Next
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style tsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ProjectDetailsEditor;