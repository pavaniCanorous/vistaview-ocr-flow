// import React, { useState, useMemo, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FiSearch, FiUpload, FiFilter, FiEye, FiDownloadCloud, FiArrowLeft } from 'react-icons/fi';
// import { useTranslation } from 'react-i18next';
// import PDFProcessingLoader from './PDFProcessingLoader';
// import ProjectDetailsEditor from './ProjectDetailsEditor';
// import ProjectPreview from './ProjectPreview';

// interface Project {
//   id: string;
//   name: string;
//   fileName: string;
//   status: 'analyzed' | 'processing' | 'failed';
//   thumbnail: string;
//   uploadDate: string;
//   details: string;
//   lastUpdated: string;
//   projectType: string;
//   floors?: string;
//   waterfront?: string;
//   actionLabel: string;
// }

// type DashboardScreen = 'dashboard' | 'upload' | 'loading' | 'preview' | 'editor';

// interface UploadedProject {
//   name: string;
//   fileName: string;
//   projectType: string;
//   details: string;
// }

// const BuilderDashboard: React.FC = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();

//   // Mock data - Replace with API call
//   const mockProjects: Project[] = [
//     {
//       id: '1',
//       name: 'Skyven - 755 feet Luxury Apartments',
//       fileName: 'Skyven_Luxury_Apartments_Master.pdf',
//       status: 'analyzed',
//       thumbnail: 'https://is1-3.housingcdn.com/4f2250e8/f69632a4f8cf5d536718a1f5721c27a4/v0/fs/the_skyven_by_e_infra_and_pvr-kokapet-hyderabad-e_infra_and_pvr.png',
//       uploadDate: 'Today, 10:32 AM',
//       details: 'High-rise • 3 towers • 2, 3 & 4BHK',
//       lastUpdated: 'Today',
//       projectType: 'High-rise',
//       actionLabel: 'Open overview',
//     },
//     {
//       id: '2',
//       name: 'Green Meadows Phase 2',
//       fileName: 'GreenMeadows_Phase2_Layout.pdf',
//       status: 'processing',
//       thumbnail: 'https://newprojects.99acres.com/projects/projectHighlightStory/utswrur_1764175009_678248623_med.jpg',
//       uploadDate: 'Today, 9:05 AM',
//       details: 'Township • Phase 2',
//       lastUpdated: 'Yesterday',
//       projectType: 'Township',
//       actionLabel: 'View analysis',
//     },
//     {
//       id: '3',
//       name: 'Palm Heights Tower B',
//       fileName: 'Palm_Heights_Tower_B_Layout.pdf',
//       status: 'analyzed',
//       thumbnail: 'https://jhouse.vn/wp-content/uploads/2024/10/Palm-Heights-district-2.jpeg',
//       uploadDate: 'Yesterday, 4:22 PM',
//       details: 'Tower B • 28 floors',
//       lastUpdated: 'Yesterday',
//       projectType: 'Tower',
//       actionLabel: 'Open overview',
//     },
//     {
//       id: '4',
//       name: 'Lakefront Residences',
//       fileName: 'Lakefront_Residences_Brochure.pdf',
//       status: 'failed',
//       thumbnail: 'https://cdn-cms.pgimgs.com/property-review/2016/05/lakefrontresidence-featured-picture.jpg',
//       uploadDate: '2 days ago',
//       details: 'Waterfront • Premium',
//       lastUpdated: '2 days ago',
//       projectType: 'Waterfront',
//       actionLabel: 'Retry analysis',
//     },
//   ];

//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedStatus, setSelectedStatus] = useState<'all' | 'analyzed' | 'processing' | 'failed'>('all');
//   const [isUploadingPDF, setIsUploadingPDF] = useState(false);
//   const [currentScreen, setCurrentScreen] = useState<DashboardScreen>('dashboard');
//   const [uploadedProject, setUploadedProject] = useState<UploadedProject | null>(null);
//   const [isDragging, setIsDragging] = useState(false);
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [allProjects, setAllProjects] = useState<Project[]>(mockProjects);

//   // Handle file upload
//   const handleFileUpload = (file: File) => {
//     if (!file.type.includes('pdf')) {
//       alert('Please select a PDF file');
//       return;
//     }

//     if (file.size > 50 * 1024 * 1024) {
//       alert('File size exceeds 50MB limit');
//       return;
//     }

//     // Set project name from file name
//     const projectName = file.name.replace('.pdf', '');
//     const newUploadedProject = {
//       name: projectName,
//       fileName: file.name,
//       projectType: 'Commercial Project',
//       details: 'High-rise • Professional commercial building',
//     };
    
//     setUploadedProject(newUploadedProject);

//     // Show upload screen with file selected
//     setCurrentScreen('upload');
//   };

//   const handleDragOver = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(true);
//   };

//   const handleDragLeave = () => {
//     setIsDragging(false);
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//     const file = e.dataTransfer.files?.[0];
//     if (file) {
//       handleFileUpload(file);
//     }
//   };

//   const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       handleFileUpload(file);
//     }
//     if (fileInputRef.current) {
//       fileInputRef.current.value = '';
//     }
//   };

//   // Filter and search projects
//   const filteredProjects = useMemo(() => {
//     return allProjects.filter(project => {
//       const matchesSearch =
//         project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         project.fileName.toLowerCase().includes(searchTerm.toLowerCase());

//       const matchesStatus = selectedStatus === 'all' || project.status === selectedStatus;

//       return matchesSearch && matchesStatus;
//     });
//   }, [searchTerm, selectedStatus, allProjects]);

//   // Calculate statistics
//   const stats = {
//     total: allProjects.length,
//     processed: allProjects.filter(p => p.status === 'analyzed').length,
//     processing: allProjects.filter(p => p.status === 'processing').length,
//     failed: allProjects.filter(p => p.status === 'failed').length,
//   };

//   const getStatusBadgeColor = (status: string) => {
//     switch (status) {
//       case 'analyzed':
//         return 'bg-green-100 text-green-800';
//       case 'processing':
//         return 'bg-yellow-100 text-yellow-800';
//       case 'failed':
//         return 'bg-red-100 text-red-800';
//       default:
//         return 'bg-gray-100 text-gray-800';
//     }
//   };

//   const getStatusBadgeLabel = (status: string) => {
//     switch (status) {
//       case 'analyzed':
//         return 'Analysed';
//       case 'processing':
//         return 'Processing';
//       case 'failed':
//         return 'Failed';
//       default:
//         return status;
//     }
//   };

//   const handleUploadPDFClick = () => {
//     navigate('/builder/properties/pdf-upload-new');
//   };

//   return (
//     <>
//       <input
//         ref={fileInputRef}
//         type="file"
//         accept=".pdf"
//         onChange={handleFileInputChange}
//         className="hidden"
//       />

//       {/* LOADING SCREEN */}
//       {currentScreen === 'loading' && (
//         <PDFProcessingLoader />
//       )}

//       {/* EDITOR SCREEN */}
//       {currentScreen === 'editor' && (
//         <ProjectDetailsEditor 
//           projectName={uploadedProject?.name || 'Project'}
//           onClose={() => setCurrentScreen('preview')}
//         />
//       )}

//       {/* PREVIEW SCREEN */}
//       {currentScreen === 'preview' && uploadedProject && (
//         <ProjectPreview
//           projectName={uploadedProject.name}
//           projectDetails={{
//             rera_id: 'P92480005981',
//             possession_date: '01 Dec 2024',
//             listing_type: uploadedProject.projectType,
//             construction_status: 'Under Construction',
//             property_type: 'Apartment',
//             total_land_area: '2.5 Acres',
//             total_towers: '4 Towers',
//             total_units: '128 Units',
//             basement_area: '15,000 Sq. Ft.',
//             builder_name: 'E-Infra Constructions LLP',
//             builder_gst: '36-TEYV3486/87SJ54',
//             builder_address: 'Plot No. 32, G Floor, Brndhavan Colony, NP Rajasunagta Regalia, Gandipt Road, K.V. Rangareddy, Rajendra Nagar, Telangana, India, 500075',
//             description: 'Experience luxury living at Skyven Apartments. Located in the heart of Kokapet, this project offers state-of-the-art amenities and spacious living areas designed for modern families. With close proximity to the IT corridor, international schools, and healthcare, it is an ideal investment for both home buyers and investors.',
//             amenities: ['Swimming pool', 'Gymnasium', 'Clubhouse', '24/7 Security', "Children's play area"],
//           }}
//           onEdit={() => setCurrentScreen('editor')}
//           onBack={() => setCurrentScreen('dashboard')}
//         />
//       )}

//       {/* DASHBOARD SCREEN */}
//       {currentScreen === 'dashboard' && (
//         <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
//           <div className="max-w-7xl mx-auto">
//             {/* Header Section */}
//             <div className="mb-8">
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                 <div>
//                   <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
//                     Project PDF dashboard
//                   </h1>
//                   <p className="mt-2 text-gray-600 dark:text-gray-400">
//                     View all analysed PDFs or upload a new one for analysis.
//                   </p>
//                 </div>
//                 <button
//                   onClick={handleUploadPDFClick}
//                   className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg transition-colors whitespace-nowrap"
//                 >
//                   <FiUpload className="w-5 h-5" />
//                   Upload new PDF
//                 </button>
//               </div>
//             </div>

//             {/* Statistics Cards */}
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
//               <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
//                 <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total projects</p>
//                 <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-2">
//                   {stats.total}
//                 </p>
//               </div>
//               <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
//                 <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Processing</p>
//                 <p className="text-2xl sm:text-3xl font-bold text-yellow-600 mt-2">
//                   {stats.processing}
//                 </p>
//               </div>
//               <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
//                 <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Analysed</p>
//                 <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">
//                   {stats.processed}
//                 </p>
//               </div>
//               <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
//                 <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Failed</p>
//                 <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-2">
//                   {stats.failed}
//                 </p>
//               </div>
//             </div>

//             {/* Search and Filter Section */}
//             <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-8 p-4 sm:p-6">
//               <div className="flex flex-col sm:flex-row gap-4">
//                 {/* Search Bar */}
//                 <div className="flex-1 relative">
//                   <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//                   <input
//                     type="text"
//                     placeholder="Search by project or file name"
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
//                   />
//                 </div>

//                 {/* Filter Dropdown */}
//                 <div className="flex items-center gap-2">
//                   <FiFilter className="text-gray-600 dark:text-gray-400 w-5 h-5" />
//                   <select
//                     value={selectedStatus}
//                     onChange={(e) => setSelectedStatus(e.target.value as any)}
//                     className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
//                   >
//                     <option value="all">All statuses</option>
//                     <option value="analyzed">Analysed</option>
//                     <option value="processing">Processing</option>
//                     <option value="failed">Failed</option>
//                   </select>
//                 </div>
//               </div>
//             </div>

//             {/* Projects Grid */}
//             <div>
//               <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">
//                 Your analysed projects
//               </h2>
//               <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
//                 Each project appears as a card with a thumbnail preview of the uploaded PDF.
//               </p>

//               {filteredProjects.length === 0 ? (
//                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
//                   <p className="text-gray-600 dark:text-gray-400">No projects found matching your criteria.</p>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {filteredProjects.map((project) => (
//                     <div
//                       key={project.id}
//                       className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
//                     >
//                       {/* Thumbnail */}
//                       <div className="relative h-40 sm:h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden group">
//                         <img
//                           src={project.thumbnail}
//                           alt={project.name}
//                           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
//                         />
//                         <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
//                       </div>

//                       {/* Content */}
//                       <div className="p-4 sm:p-5">
//                         {/* Status Badge */}
//                         <div className="mb-3">
//                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeColor(project.status)}`}>
//                             {getStatusBadgeLabel(project.status)}
//                           </span>
//                         </div>

//                         {/* Project Name */}
//                         <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
//                           {project.name}
//                         </h3>

//                         {/* File Name */}
//                         <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-1">
//                           {project.fileName}
//                         </p>

//                         {/* Project Details */}
//                         <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-medium mb-1">
//                           {project.projectType}
//                         </p>
//                         <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">
//                           {project.details}
//                         </p>

//                         {/* Timestamps */}
//                         <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mb-4 text-xs text-gray-600 dark:text-gray-400 space-y-1">
//                           <p>Uploaded: {project.uploadDate}</p>
//                           <p>Updated: {project.lastUpdated}</p>
//                         </div>

//                         {/* Action Button */}
//                         <button className="w-full px-3 py-2 text-sm font-semibold text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-center gap-2 group">
//                           <FiEye className="w-4 h-4 group-hover:scale-110 transition-transform" />
//                           {project.actionLabel}
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* UPLOAD SCREEN */}
//       {currentScreen === 'upload' && uploadedProject && (
//         <div className="min-h-screen flex items-center justify-center px-4 py-8">
//           <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8">
//             <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
//               Upload New Project
//             </h1>
//             <p className="text-gray-600 dark:text-gray-400 mb-8">
//               Upload your project brochure or layout PDF for AI analysis.
//             </p>

//             {/* Upload Area */}
//             <div
//               onDragOver={handleDragOver}
//               onDragLeave={handleDragLeave}
//               onDrop={handleDrop}
//               className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors mb-6 ${
//                 isDragging
//                   ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
//                   : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50'
//               }`}
//             >
//               <FiDownloadCloud className="w-16 h-16 mx-auto text-gray-400 mb-4" />
//               <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
//                 Click to upload or drag and drop
//               </p>
//               <p className="text-sm text-gray-500 dark:text-gray-400">PDF up to 50MB</p>
//             </div>

//             {/* File Info */}
//             <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
//               <p className="text-sm text-gray-600 dark:text-gray-400">
//                 <span className="font-semibold text-gray-900 dark:text-white">File selected:</span> {uploadedProject.fileName}
//               </p>
//             </div>

//             {/* Project Name Input */}
//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
//                 Project Name (Optional)
//               </label>
//               <input
//                 type="text"
//                 defaultValue={uploadedProject.name}
//                 className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
//               />
//             </div>

//             {/* Info Box */}
//             <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
//               <p className="text-sm text-blue-800 dark:text-blue-200">
//                 ℹ️ Analysis typically takes 2-5 minutes depending on the file size. You will be notified once the process is complete.
//               </p>
//             </div>

//             {/* Action Buttons */}
//             <div className="flex gap-3 justify-end">
//               <button
//                 onClick={() => setCurrentScreen('dashboard')}
//                 className="px-6 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-semibold"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => {
//                   setCurrentScreen('loading');
                  
//                   // Simulate completion - show preview and add to projects after loading finishes
//                   setTimeout(() => {
//                     setCurrentScreen('preview');

//                     // Add the new project to the dashboard
//                     const newProject: Project = {
//                       id: String(allProjects.length + 1),
//                       name: uploadedProject.name,
//                       fileName: uploadedProject.fileName,
//                       status: 'analyzed',
//                       thumbnail: 'https://via.placeholder.com/280x160?text=' + encodeURIComponent(uploadedProject.name),
//                       uploadDate: 'Just now',
//                       details: uploadedProject.details,
//                       lastUpdated: 'Just now',
//                       projectType: uploadedProject.projectType,
//                       actionLabel: 'Open overview',
//                     };

//                     setAllProjects([newProject, ...allProjects]);
//                   }, 3500);
//                 }}
//                 className="inline-flex items-center gap-2 px-6 py-2 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg transition-colors"
//               >
//                 Start Analysis
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default BuilderDashboard;



import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiSearch, FiUpload, FiFilter, FiEye, FiDownloadCloud, 
  FiFileText, FiCheckCircle, FiAlertCircle, FiClock 
} from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import PDFProcessingLoader from './PDFProcessingLoader';
import ProjectDetailsEditor from './ProjectDetailsEditor';
import ProjectPreview from './ProjectPreview';

interface Project {
  id: string;
  name: string;
  fileName: string;
  status: 'analyzed' | 'processing' | 'failed';
  thumbnail: string;
  uploadDate: string;
  details: string;
  lastUpdated: string;
  projectType: string;
  extractedData?: any;
  actionLabel: string;
}

type DashboardScreen = 'dashboard' | 'upload' | 'loading' | 'preview' | 'editor';

const BuilderDashboard: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Mock initial data
  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Skyven - 755 feet Luxury Apartments',
      fileName: 'Skyven_Luxury_Apartments_Master.pdf',
      status: 'analyzed',
      thumbnail: 'https://is1-3.housingcdn.com/4f2250e8/f69632a4f8cf5d536718a1f5721c27a4/v0/fs/the_skyven_by_e_infra_and_pvr-kokapet-hyderabad-e_infra_and_pvr.png',
      uploadDate: 'Today, 10:32 AM',
      details: 'High-rise • 3 towers • 2, 3 & 4BHK',
      lastUpdated: 'Today',
      projectType: 'High-rise',
      actionLabel: 'Open overview',
    },
  ];

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'analyzed' | 'processing' | 'failed'>('all');
  const [currentScreen, setCurrentScreen] = useState<DashboardScreen>('dashboard');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [allProjects, setAllProjects] = useState<Project[]>(mockProjects);
  const [isUploading, setIsUploading] = useState(false);

  // Filter projects
  const filteredProjects = useMemo(() => {
    return allProjects.filter(project => {
      const matchesSearch =
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.fileName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || project.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, selectedStatus, allProjects]);

  // Statistics
  const stats = {
    total: allProjects.length,
    processed: allProjects.filter(p => p.status === 'analyzed').length,
    processing: allProjects.filter(p => p.status === 'processing').length,
    failed: allProjects.filter(p => p.status === 'failed').length,
  };

  // Handle PDF upload and extraction
  const handleFileUpload = async (file: File) => {
    if (!file.type.includes('pdf')) {
      alert('Please select a PDF file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('File size exceeds 50MB limit');
      return;
    }

    setUploadedFile(file);
    setCurrentScreen('loading');
    setIsUploading(true);

    try {
      // Create FormData for API call
      const formData = new FormData();
      formData.append('file', file);

      // Call Python backend API
      const response = await fetch('http://localhost:5000/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        const data = result.data;
        
        // Set project name from filename if not extracted
        if (!data.project_name) {
          data.project_name = file.name.replace('.pdf', '');
        }

        setExtractedData(data);
        
        // Simulate processing time (remove in production)
        setTimeout(() => {
          setIsUploading(false);
          setCurrentScreen('preview');
        }, 2000);
      } else {
        throw new Error(result.error || 'Extraction failed');
      }
    } catch (error) {
      console.error('Error extracting PDF:', error);
      alert('Failed to extract PDF data. Please try again.');
      setIsUploading(false);
      setCurrentScreen('dashboard');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveProject = (updatedData: any) => {
    // Create new project from saved data
    const newProject: Project = {
      id: String(allProjects.length + 1),
      name: updatedData.project_name || uploadedFile?.name.replace('.pdf', '') || 'New Project',
      fileName: uploadedFile?.name || 'unknown.pdf',
      status: 'analyzed',
      thumbnail: updatedData.images?.[0] || 'https://via.placeholder.com/280x160?text=No+Image',
      uploadDate: 'Just now',
      details: `${updatedData.property_type || 'Apartment'} • ${updatedData.total_towers || '0 Towers'}`,
      lastUpdated: 'Just now',
      projectType: updatedData.listing_type || 'Project',
      extractedData: updatedData,
      actionLabel: 'Open overview',
    };

    setAllProjects([newProject, ...allProjects]);
    setCurrentScreen('dashboard');
    setExtractedData(null);
    setUploadedFile(null);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'analyzed':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'processing':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'failed':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'analyzed':
        return <FiCheckCircle className="w-3.5 h-3.5" />;
      case 'processing':
        return <FiClock className="w-3.5 h-3.5" />;
      case 'failed':
        return <FiAlertCircle className="w-3.5 h-3.5" />;
      default:
        return null;
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* LOADING SCREEN */}
      {currentScreen === 'loading' && <PDFProcessingLoader />}

      {/* EDITOR SCREEN */}
      {currentScreen === 'editor' && extractedData && (
        <ProjectDetailsEditor 
          projectName={extractedData.project_name || uploadedFile?.name.replace('.pdf', '') || 'Project'}
          initialData={extractedData}
          onSave={handleSaveProject}
          onClose={() => setCurrentScreen('preview')}
        />
      )}

      {/* PREVIEW SCREEN */}
      {currentScreen === 'preview' && extractedData && (
        <ProjectPreview
          projectName={extractedData.project_name || uploadedFile?.name.replace('.pdf', '') || 'Project'}
          projectDetails={extractedData}
          onEdit={() => setCurrentScreen('editor')}
          onBack={() => {
            setCurrentScreen('dashboard');
            setExtractedData(null);
            setUploadedFile(null);
          }}
        />
      )}

      {/* DASHBOARD SCREEN */}
      {currentScreen === 'dashboard' && (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div>
                  <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 dark:from-white dark:via-blue-100 dark:to-indigo-100 bg-clip-text text-transparent mb-3">
                    Project PDF Dashboard
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-400">
                    View analyzed PDFs or upload new ones for AI-powered extraction
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
                >
                  <FiUpload className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>Upload New PDF</span>
                  <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Projects', value: stats.total, color: 'from-blue-500 to-cyan-500', icon: FiFileText },
                { label: 'Processing', value: stats.processing, color: 'from-amber-500 to-orange-500', icon: FiClock },
                { label: 'Analyzed', value: stats.processed, color: 'from-emerald-500 to-teal-500', icon: FiCheckCircle },
                { label: 'Failed', value: stats.failed, color: 'from-red-500 to-pink-500', icon: FiAlertCircle },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="group relative bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Search and Filter */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700/50 mb-8 p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by project or file name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="flex items-center gap-3 sm:min-w-[200px]">
                  <FiFilter className="text-slate-600 dark:text-slate-400 w-5 h-5" />
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as any)}
                    className="flex-1 px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-all"
                  >
                    <option value="all">All Statuses</option>
                    <option value="analyzed">Analyzed</option>
                    <option value="processing">Processing</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Projects Grid */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Your Projects
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                    {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'} found
                  </p>
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700/50 p-12 text-center">
                  <FiFileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400 text-lg">No projects found matching your criteria</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors"
                  >
                    <FiUpload className="w-4 h-4" />
                    Upload Your First PDF
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      className="group bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700/50 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                    >
                      {/* Thumbnail */}
                      <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 overflow-hidden">
                        <img
                          src={project.thumbnail}
                          alt={project.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        {/* Status Badge */}
                        <div className="mb-3">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(project.status)}`}>
                            {getStatusIcon(project.status)}
                            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                          </span>
                        </div>

                        {/* Project Name */}
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {project.name}
                        </h3>

                        {/* File Name */}
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-1 font-mono">
                          {project.fileName}
                        </p>

                        {/* Details */}
                        <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-4">
                          {project.details}
                        </p>

                        {/* Timestamps */}
                        <div className="border-t border-slate-200 dark:border-slate-700 pt-3 mb-4 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                          <p>Uploaded: {project.uploadDate}</p>
                          <p>Updated: {project.lastUpdated}</p>
                        </div>

                        {/* Action Button */}
                        <button className="w-full px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn">
                          <FiEye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                          {project.actionLabel}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BuilderDashboard;