// // // import React, { useEffect, useState } from 'react';
// // // import { useLocation, useNavigate } from 'react-router-dom';
// // // import PDFProcessingLoader from '../../../components/ui/PDFProcessingLoader';
// // // import ProjectPreview from '../../../components/ui/ProjectPreview';
// // // import ProjectDetailsEditor from '../../../components/ui/ProjectDetailsEditor';
// // // import { fetchPDFBrochureList } from '../../../utils/api';

// // // const PDFSummaryPage: React.FC = () => {
// // //   const location = useLocation();
// // //   const navigate = useNavigate();
// // //   // brochureId should be passed via navigate state or query
// // //   const state: any = (location.state as any) || {};
// // //   const brochureId = state?.brochureId || new URLSearchParams(location.search).get('id');

// // //   const [brochure, setBrochure] = useState<any | null>(null);
// // //   const [screen, setScreen] = useState<'loading' | 'preview' | 'editor'>('loading');
// // //   const [currentProcessingStep, setCurrentProcessingStep] = useState<string | undefined>(undefined);

// // //   useEffect(() => {
// // //     let cancelled = false;
// // //     let isProcessingComplete = false;

// // //     const poll = async () => {
// // //       if (isProcessingComplete) return; // Don't poll if already complete

// // //       try {
// // //         const res = await fetchPDFBrochureList();
// // //         const brochures = res?.data?.brochures || [];
// // //         const found = brochures.find((b: any) => String(b.id) === String(brochureId));
// // //         if (found && !cancelled) {
// // //           setBrochure(found);
// // //           // Extract the last processing log entry to show current step
// // //           const lastLog = found.processing_log?.[found.processing_log.length - 1];
// // //           if (lastLog?.step) {
// // //             setCurrentProcessingStep(lastLog.step);
// // //           }
          
// // //           // Only update screen if we're in loading mode - preserve editor/preview if user switched
// // //           setScreen((currentScreen) => {
// // //             if (currentScreen === 'loading') {
// // //               if (found.processing_status === 'completed' || found.processing_status === 'failed') {
// // //                 isProcessingComplete = true;
// // //                 return 'preview';
// // //               }
// // //               return 'loading';
// // //             }
// // //             return currentScreen; // Preserve current screen (preview/editor) if not loading
// // //           });
// // //         }
// // //       } catch (err) {
// // //         console.error(err);
// // //       }
// // //     };

// // //     // initial poll
// // //     poll();
// // //     // Polling interval - stops automatically once processing completes
// // //     const interval = setInterval(poll, 4000);
// // //     return () => { cancelled = true; clearInterval(interval); };
// // //   }, [brochureId]);

// // //   const mappedDetails = brochure ? ({
// // //     project_name: brochure.name?.replace(/\.pdf$/i, '') || '',
// // //     images: brochure.images || brochure.extracted_images || [],
// // //     rera_id: brochure.rera_id,
// // //     possession_date: brochure.possession_date,
// // //     listing_type: brochure.listing_type,
// // //     construction_status: brochure.construction_status,
// // //     property_type: brochure.property_type,
// // //     total_units: brochure.total_units,
// // //     total_towers: brochure.total_towers,
// // //     total_land_area: brochure.total_land_area,
// // //     floor_count: brochure.floor_count,
// // //     description: brochure.description,
// // //     builder_name: brochure.builder_name,
// // //     builder_gst: brochure.builder_gst,
// // //     builder_address: brochure.builder_address,
// // //     builder_email: brochure.builder_email,
// // //     builder_phone: brochure.builder_phone,
// // //     city: brochure.city,
// // //     state: brochure.state,
// // //     zipcode: brochure.zipcode,
// // //     amenities: brochure.amenities,
// // //     unit_configs: brochure.unit_configs,
// // //   }) : null;

// // //   if (!brochureId) {
// // //     return <div className="p-8">Invalid brochure id. Go back to listings.</div>;
// // //   }

// // //   if (screen === 'loading') {
// // //     return <PDFProcessingLoader currentProcessingStep={currentProcessingStep} />;
// // //   }

// // //   if (screen === 'preview' && mappedDetails) {
// // //     return (
// // //       <ProjectPreview projectName={mappedDetails.project_name} projectDetails={mappedDetails} onEdit={() => setScreen('editor')} onBack={() => navigate('/builder/properties/listings')} />
// // //     );
// // //   }

// // //   if (screen === 'editor' && mappedDetails) {
// // //     return (
// // //       <ProjectDetailsEditor projectName={mappedDetails.project_name} initialData={mappedDetails} onSave={() => navigate('/builder/properties/listings')} onClose={() => setScreen('preview')} />
// // //     );
// // //   }

// // //   return <div className="p-8">Preparing summary...</div>;
// // // };

// // // export default PDFSummaryPage;


// // ////API////WRITTEN/////

// // // import React, { useEffect, useState } from 'react';
// // // import { useLocation, useNavigate } from 'react-router-dom';
// // // import PDFProcessingLoader from '../../../components/ui/PDFProcessingLoader';
// // // import ProjectPreview from '../../../components/ui/ProjectPreview';
// // // import ProjectDetailsEditor from '../../../components/ui/ProjectDetailsEditor';
// // // import { fetchPDFBrochureList, fetchPropertyDetails } from '../../../utils/api';

// // // const PDFSummaryPage: React.FC = () => {
// // //   const location = useLocation();
// // //   const navigate = useNavigate();
// // //   const state: any = (location.state as any) || {};
// // //   const brochureId = state?.brochureId || new URLSearchParams(location.search).get('id');

// // //   const [brochure, setBrochure] = useState<any | null>(null);
// // //   const [propertyData, setPropertyData] = useState<any | null>(null);
// // //   const [propertyId, setPropertyId] = useState<string | null>(null);
// // //   const [screen, setScreen] = useState<'loading' | 'preview' | 'editor'>('loading');
// // //   const [currentProcessingStep, setCurrentProcessingStep] = useState<string | undefined>(undefined);


  

// // //   // Extract property ID from processing log
// // //   const extractPropertyId = (brochure: any): string | null => {
// // //     if (!brochure?.processing_log) return null;
    
// // //     // Look for the create_property step
// // //     const createStep = brochure.processing_log.find(
// // //       (log: any) => log.step === 'create_property'
// // //     );
    
// // //     if (createStep?.message) {
// // //       // Extract property ID from message like: "Multiple unit property created successfully: f6692b0b-6800-422a-af63-90d11948c6ce"
// // //       const match = createStep.message.match(/created successfully:\s*([a-f0-9-]+)/i);
// // //       return match ? match[1] : null;
// // //     }
    
// // //     return null;
// // //   };

// // //   // Fetch property data when property ID is available
// // //   useEffect(() => {
// // //     const fetchProperty = async () => {
// // //       if (!propertyId) return;
      
// // //       try {
// // //         const response = await fetchPropertyDetails(propertyId);
// // //         if (response?.status_code === 200) {
// // //           setPropertyData(response.data);
// // //         }
// // //       } catch (error) {
// // //         console.error('Error fetching property details:', error);
// // //       }
// // //     };

// // //     if (propertyId) {
// // //       fetchProperty();
// // //     }
// // //   }, [propertyId]);

// // //   useEffect(() => {
// // //     let cancelled = false;
// // //     let isProcessingComplete = false;

// // //     const poll = async () => {
// // //       if (isProcessingComplete) return;

// // //       try {
// // //         const res = await fetchPDFBrochureList();
// // //         const brochures = res?.data?.brochures || [];
// // //         const found = brochures.find((b: any) => String(b.id) === String(brochureId));
        
// // //         if (found && !cancelled) {
// // //           setBrochure(found);
          
// // //           // Extract the last processing log entry
// // //           const lastLog = found.processing_log?.[found.processing_log.length - 1];
// // //           if (lastLog?.step) {
// // //             setCurrentProcessingStep(lastLog.step);
// // //           }
          
// // //           // Extract property ID when processing is complete
// // //           if ((found.processing_status === 'completed' || found.processing_status === 'failed') && !propertyId) {
// // //             const extractedPropertyId = extractPropertyId(found);
// // //             if (extractedPropertyId) {
// // //               setPropertyId(extractedPropertyId);
// // //             }
// // //           }

// // //           // Update screen state
// // //           setScreen((currentScreen) => {
// // //             if (currentScreen === 'loading') {
// // //               if (found.processing_status === 'completed' || found.processing_status === 'failed') {
// // //                 isProcessingComplete = true;
// // //                 // Don't switch to preview until we have property data
// // //                 return propertyData ? 'preview' : 'loading';
// // //               }
// // //               return 'loading';
// // //             }
// // //             return currentScreen;
// // //           });
// // //         }
// // //       } catch (err) {
// // //         console.error(err);
// // //       }
// // //     };

// // //     // Initial poll
// // //     poll();
    
// // //     // Polling interval
// // //     const interval = setInterval(poll, 4000);
// // //     return () => { 
// // //       cancelled = true; 
// // //       clearInterval(interval); 
// // //     };
// // //   }, [brochureId, propertyId, propertyData]);

// // //   // Update screen when property data is loaded
// // //   useEffect(() => {
// // //     if (propertyData && screen === 'loading') {
// // //       setScreen('preview');
// // //     }
// // //   }, [propertyData, screen]);

// // //   // Map property data for the editor/preview
// // //   const mappedDetails = propertyData ? ({
// // //     project_name: propertyData.project_name || brochure?.name?.replace(/\.pdf$/i, '') || '',
// // //     images: propertyData.images || propertyData.extracted_images || [],
// // //     rera_id: propertyData.rera_id,
// // //     possession_date: propertyData.possession_date,
// // //     listing_type: propertyData.listing_type,
// // //     construction_status: propertyData.construction_status,
// // //     property_type: propertyData.property_type,
// // //     total_units: propertyData.total_units,
// // //     total_towers: propertyData.total_towers,
// // //     total_land_area: propertyData.total_land_area,
// // //     floor_count: propertyData.floor_count,
// // //     description: propertyData.description,
// // //     builder_name: propertyData.builder_name,
// // //     builder_gst: propertyData.builder_gst,
// // //     builder_address: propertyData.builder_address,
// // //     builder_email: propertyData.builder_email,
// // //     builder_phone: propertyData.builder_phone,
// // //     city: propertyData.city,
// // //     state: propertyData.state,
// // //     zipcode: propertyData.zipcode,
// // //     amenities: propertyData.amenities || [],
// // //     unit_configs: propertyData.unit_configs || [],
// // //     pricing_details: propertyData.pricing_details || [],
// // //   }) : null;

// // //   if (!brochureId) {
// // //     return <div className="p-8">Invalid brochure id. Go back to listings.</div>;
// // //   }

// // //   if (screen === 'loading') {
// // //     return <PDFProcessingLoader currentProcessingStep={currentProcessingStep} />;
// // //   }

// // //   if (screen === 'preview' && mappedDetails) {
// // //     return (
// // //       <ProjectPreview 
// // //         projectName={mappedDetails.project_name} 
// // //         projectDetails={mappedDetails} 
// // //         onEdit={() => setScreen('editor')} 
// // //         onBack={() => navigate('/builder/properties/listings')} 
// // //       />
// // //     );
// // //   }

// // //   if (screen === 'editor' && mappedDetails) {
// // //     return (
// // //       <ProjectDetailsEditor 
// // //         projectName={mappedDetails.project_name} 
// // //         initialData={mappedDetails} 
// // //         onSave={() => navigate('/builder/properties/listings')} 
// // //         onClose={() => setScreen('preview')} 
// // //       />
// // //     );
// // //   }

// // //   return <div className="p-8">Preparing summary...</div>;
// // // };

// // // export default PDFSummaryPage;

// // ////API////WRITTEN/////

// // import React, { useEffect, useState } from 'react';
// // import { useLocation, useNavigate } from 'react-router-dom';
// // import PDFProcessingLoader from '../../../components/ui/PDFProcessingLoader';
// // import ProjectPreview from '../../../components/ui/ProjectPreview';
// // import ProjectDetailsEditor from '../../../components/ui/ProjectDetailsEditor';

// // const PDFSummaryPage: React.FC = () => {
// //   const location = useLocation();
// //   const navigate = useNavigate();
  
// //   // Debug logs
// //   console.log('PDFSummaryPage mounted');
// //   console.log('location.state:', location.state);
  
// //   const state: any = (location.state as any) || {};
// //   const brochureId = state?.brochureId || new URLSearchParams(location.search).get('id');
// //   console.log('brochureId:', brochureId);

// //   const [screen, setScreen] = useState<'loading' | 'preview' | 'editor'>('loading');
// //   const [currentProcessingStep, setCurrentProcessingStep] = useState<string>('Extracting data from PDF...');

// //   // Mock property data - replace with real API call later
// //   const mockPropertyData = {
// //     id: "f6692b0b-6800-422a-af63-90d11948c6ce",
// //     project_name: "Prime E Luxury Apartments",
// //     rera_id: "P123456789",
// //     possession_date: "2025-12-31",
// //     listing_type: "Project (Multiple Units)",
// //     construction_status: "Under Construction",
// //     property_type: "Apartment",
// //     total_units: 150,
// //     total_towers: 3,
// //     total_land_area: "5 acres",
// //     floor_count: 15,
// //     basement_area: "5000 sq.ft",
// //     description: "Premium luxury apartments with world-class amenities...",
// //     builder_name: "Prime Developers Ltd",
// //     builder_gst: "GST123456789",
// //     builder_address: "123 Main Street, Hyderabad",
// //     builder_email: "contact@primedevelopers.com",
// //     builder_phone: "+91 9876543210",
// //     city: "Hyderabad",
// //     state: "Telangana",
// //     zipcode: "500001",
// //     street_address: "123 Main Street, Banjara Hills",
// //     amenities: ["Swimming Pool", "Gym", "Clubhouse", "24/7 Security", "Park"],
// //     unit_configs: [
// //       { type: "2BHK", count: 50, area: "1200 sq.ft" },
// //       { type: "3BHK", count: 70, area: "1500 sq.ft" }
// //     ],
// //     images: [
// //       "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600",
// //       "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=600"
// //     ],
// //     pricing_details: [
// //       { unit_type: "2BHK", starting_price: "₹1.2 Cr", price_per_sqft: "₹10,000" },
// //       { unit_type: "3BHK", starting_price: "₹1.8 Cr", price_per_sqft: "₹12,000" }
// //     ]
// //   };

// //   // Simulate loading process
// //   useEffect(() => {
// //     console.log('Starting loading simulation');
    
// //     const steps = [
// //       "Extracting text from PDF...",
// //       "Analyzing document structure...",
// //       "Identifying project details...",
// //       "Extracting images...",
// //       "Processing complete!"
// //     ];

// //     let stepIndex = 0;
    
// //     // Show progress steps
// //     const progressInterval = setInterval(() => {
// //       if (stepIndex < steps.length) {
// //         setCurrentProcessingStep(steps[stepIndex]);
// //         console.log('Step:', steps[stepIndex]);
// //         stepIndex++;
// //       } else {
// //         clearInterval(progressInterval);
// //       }
// //     }, 1500);

// //     // Auto-switch to preview after steps complete
// //     const switchTimeout = setTimeout(() => {
// //       console.log('Switching to preview screen');
// //       setScreen('preview');
// //       clearInterval(progressInterval);
// //     }, steps.length * 1500 + 1000);

// //     return () => {
// //       clearInterval(progressInterval);
// //       clearTimeout(switchTimeout);
// //     };
// //   }, []);

// //   // Map the data for components
// //   const mappedDetails = mockPropertyData ? {
// //     project_name: mockPropertyData.project_name,
// //     images: mockPropertyData.images || [],
// //     rera_id: mockPropertyData.rera_id,
// //     possession_date: mockPropertyData.possession_date,
// //     listing_type: mockPropertyData.listing_type,
// //     construction_status: mockPropertyData.construction_status,
// //     property_type: mockPropertyData.property_type,
// //     total_units: mockPropertyData.total_units,
// //     total_towers: mockPropertyData.total_towers,
// //     total_land_area: mockPropertyData.total_land_area,
// //     floor_count: mockPropertyData.floor_count,
// //     basement_area: mockPropertyData.basement_area,
// //     description: mockPropertyData.description,
// //     builder_name: mockPropertyData.builder_name,
// //     builder_gst: mockPropertyData.builder_gst,
// //     builder_address: mockPropertyData.builder_address,
// //     builder_email: mockPropertyData.builder_email,
// //     builder_phone: mockPropertyData.builder_phone,
// //     city: mockPropertyData.city,
// //     state: mockPropertyData.state,
// //     zipcode: mockPropertyData.zipcode,
// //     street_address: mockPropertyData.street_address,
// //     amenities: mockPropertyData.amenities || [],
// //     unit_configs: mockPropertyData.unit_configs || [],
// //     pricing_details: mockPropertyData.pricing_details || [],
// //   } : null;

// //   console.log('Current screen:', screen);
// //   console.log('Mapped details exists:', !!mappedDetails);

// //   if (screen === 'loading') {
// //     return <PDFProcessingLoader currentProcessingStep={currentProcessingStep} />;
// //   }

// //   if (screen === 'preview' && mappedDetails) {
// //     console.log('Rendering ProjectPreview with data');
// //     return (
// //       <ProjectPreview 
// //         projectName={mappedDetails.project_name} 
// //         projectDetails={mappedDetails} 
// //         onEdit={() => {
// //           console.log('Edit button clicked, switching to editor');
// //           setScreen('editor');
// //         }} 
// //         onBack={() => navigate('/builder/properties/listings')} 
// //       />
// //     );
// //   }

// //   if (screen === 'editor' && mappedDetails) {
// //     console.log('Rendering ProjectDetailsEditor with data');
// //     return (
// //       <ProjectDetailsEditor 
// //         projectName={mappedDetails.project_name} 
// //         initialData={mappedDetails} 
// //         onSave={() => {
// //           console.log('Save clicked, navigating to listings');
// //           navigate('/builder/properties/listings');
// //         }} 
// //         onClose={() => {
// //           console.log('Close clicked, switching to preview');
// //           setScreen('preview');
// //         }} 
// //       />
// //     );
// //   }

// //   return <div className="p-8">Preparing summary...</div>;
// // };

// // export default PDFSummaryPage;





















// import React, { useEffect, useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import PDFProcessingLoader from '../../../components/ui/PDFProcessingLoader';
// import ProjectPreview from '../../../components/ui/ProjectPreview';
// import ProjectDetailsEditor from '../../../components/ui/ProjectDetailsEditor';
// import { PROPERTY_API_BASE_URL } from '../../../config/api.config';


// const PDFSummaryPage: React.FC = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
  
//   const state: any = (location.state as any) || {};
//   const brochureId = state?.brochureId || new URLSearchParams(location.search).get('id');

//   const [screen, setScreen] = useState<'loading' | 'preview' | 'editor'>('loading');
//   const [currentProcessingStep, setCurrentProcessingStep] = useState<string>('Extracting data from PDF...');
//   const [propertyData, setPropertyData] = useState<any>(null);
//   const [error, setError] = useState<string | null>(null);

//   // Extract property ID from brochure processing log
//   const extractPropertyId = (brochure: any): string | null => {
//     if (!brochure?.processing_log) return null;
    
//     // Look for the create_property step
//     const createStep = brochure.processing_log.find(
//       (log: any) => log.step === 'create_property'
//     );
    
//     if (createStep?.message) {
//       // Extract property ID from message like: "Multiple unit property created successfully: f6692b0b-6800-422a-af63-90d11948c6ce"
//       const match = createStep.message.match(/created successfully:\s*([a-f0-9-]+)/i);
//       return match ? match[1] : null;
//     }
    
//     return null;
//   };

//   // Fetch brochure/property details
//   useEffect(() => {
//     if (!brochureId) {
//       setError('No brochure ID provided');
//       navigate('/builder/properties/listings');
//       return;
//     }

//     const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
//     if (!token) {
//       setError('Please log in to view details');
//       navigate('/builder/properties/listings');
//       return;
//     }

//     let progressInterval: any;

//     const loadData = async () => {
//       const steps = [
//         'Fetching brochure data...',
//         'Extracting property ID...',
//         'Loading property details...',
//         'Preparing preview...'
//       ];

//       let stepIndex = 0;
//       progressInterval = setInterval(() => {
//         if (stepIndex < steps.length) {
//           setCurrentProcessingStep(steps[stepIndex]);
//           stepIndex++;
//         }
//       }, 1000);

//       try {
//         // Step 1: Fetch brochure details
//         const brochureRes = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/common/pdf-brochure/${brochureId}/`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${token}`,
//           },
//         });

//         if (!brochureRes.ok) {
//           if (brochureRes.status === 404) throw new Error('Brochure not found');
//           if (brochureRes.status === 401) throw new Error('Unauthorized - please log in');
//           throw new Error(`Failed to fetch brochure: ${brochureRes.status}`);
//         }

//         const brochureJson = await brochureRes.json();
//         const brochureData = brochureJson.data;

//         if (!brochureData) throw new Error('Invalid brochure response');

//         if (brochureData.processing_status !== 'completed') {
//           throw new Error(`PDF processing ${brochureData.processing_status}. Please wait...`);
//         }

//         // Step 2: Extract property ID
//         const propertyId = extractPropertyId(brochureData);
//         if (!propertyId) throw new Error('Property ID not found in brochure data');

//         // Step 3: Fetch property details from agent endpoint
//         const propertyRes = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/${propertyId}/`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${token}`,
//           },
//         });

//         if (!propertyRes.ok) {
//           if (propertyRes.status === 401) throw new Error('Unauthorized - please log in');
//           throw new Error(`Failed to fetch property: ${propertyRes.status}`);
//         }

//         const propertyJson = await propertyRes.json();
//         const propertyDetails = propertyJson.data;

//         if (!propertyDetails) throw new Error('Invalid property response');

//         // Map the property data
//         const mappedData = {
//           id: propertyDetails.id,
//           project_name: propertyDetails.name || 'Untitled Project',
//           description: propertyDetails.details || '',
//           property_type: propertyDetails.property_type?.name || 'Apartment',
//           status: propertyDetails.status || 'draft',
//           street_address: propertyDetails.address || '',
//           city: propertyDetails.city?.name || '',
//           state: propertyDetails.state?.name || '',
//           zipcode: propertyDetails.postal_code || '',
//           bedrooms: propertyDetails.bedrooms || 0,
//           bathrooms: propertyDetails.full_bathrooms || 0,
//           total_sqft: propertyDetails.total_sqft || '',
//           selling_price: propertyDetails.selling_price || '',
//           images: propertyDetails.photos?.map((p: any) => p.url) || [],
//           builder_name: `${propertyDetails.agent?.first_name || ''} ${propertyDetails.agent?.last_name || ''}`.trim() || '',
//           builder_email: propertyDetails.agent?.email || '',
//           builder_phone: propertyDetails.agent?.mobile_number || '',
//         };

//         setPropertyData(mappedData);
//         clearInterval(progressInterval);
//         setScreen('preview');

//       } catch (err: any) {
//         clearInterval(progressInterval);
//         console.error('Error:', err);
//         setError(err?.message || 'Failed to load details');
//       }
//     };

//     loadData();

//     return () => clearInterval(progressInterval);
//   }, [brochureId, navigate]);

//   // Map the data for components
//   const mappedDetails = propertyData
//     ? {
//         project_name: propertyData.project_name,
//         images: propertyData.images || [],
//         description: propertyData.description,
//         property_type: propertyData.property_type,
//         city: propertyData.city,
//         state: propertyData.state,
//         zipcode: propertyData.zipcode,
//         street_address: propertyData.street_address,
//         bedrooms: propertyData.bedrooms,
//         bathrooms: propertyData.bathrooms,
//         total_sqft: propertyData.total_sqft,
//         selling_price: propertyData.selling_price,
//         builder_name: propertyData.builder_name,
//         builder_email: propertyData.builder_email,
//         builder_phone: propertyData.builder_phone,
//       }
//     : null;

//   if (error) {
//     return (
//       <div className="flex items-center justify-center min-h-screen">
//         <div className="text-center">
//           <div className="text-red-600 text-xl mb-4">{error}</div>
//           <button onClick={() => navigate('/builder/properties/listings')} className="text-blue-600 hover:underline">Go back to listings</button>
//         </div>
//       </div>
//     );
//   }

//   if (screen === 'loading') {
//     return <PDFProcessingLoader currentProcessingStep={currentProcessingStep} />;
//   }

//   if (screen === 'preview' && mappedDetails) {
//     return (
//       <ProjectPreview projectName={mappedDetails.project_name} projectDetails={mappedDetails} onEdit={() => setScreen('editor')} onBack={() => navigate('/builder/properties/listings')} />
//     );
//   }

//   if (screen === 'editor' && mappedDetails) {
//     return (
//       <ProjectDetailsEditor projectName={mappedDetails.project_name} initialData={mappedDetails} onSave={() => navigate('/builder/properties/listings')} onClose={() => setScreen('preview')} />
//     );
//   }

//   return <div className="p-8">Preparing summary...</div>;
// };

// export default PDFSummaryPage;



import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PDFProcessingLoader from '../../../components/ui/PDFProcessingLoader';
import ProjectPreview from '../../../components/ui/ProjectPreview';
import ProjectDetailsEditor from '../../../components/ui/ProjectDetailsEditor';
import PDFSummaryExtractor from '../../../components/ui/PDFSummaryExtractor';
import { PROPERTY_API_BASE_URL } from '../../../config/api.config';


const PDFSummaryPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const state: any = (location.state as any) || {};
  const brochureId = state?.brochureId || new URLSearchParams(location.search).get('id');
  const pdfFile = state?.pdfFile || null; // PDF file passed from previous screen

  const [screen, setScreen] = useState<'loading' | 'pdf-summary' | 'preview' | 'editor'>(pdfFile ? 'pdf-summary' : 'loading');
  const [currentProcessingStep, setCurrentProcessingStep] = useState<string>('Extracting data from PDF...');
  const [propertyData, setPropertyData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [pdfExtractionComplete, setPdfExtractionComplete] = useState(false);

  // Extract property ID from brochure processing log
  const extractPropertyId = (brochure: any): string | null => {
    if (!brochure?.processing_log) return null;
    
    // Look for the create_property step
    const createStep = brochure.processing_log.find(
      (log: any) => log.step === 'create_property'
    );
    
    if (createStep?.message) {
      // Extract property ID from message like: "Multiple unit property created successfully: f6692b0b-6800-422a-af63-90d11948c6ce"
      const match = createStep.message.match(/created successfully:\s*([a-f0-9-]+)/i);
      return match ? match[1] : null;
    }
    
    return null;
  };

  // Handle transition to preview when both PDF extraction and backend data are ready
  useEffect(() => {
    if (pdfExtractionComplete && propertyData && screen === 'pdf-summary') {
      setScreen('preview');
    }
  }, [pdfExtractionComplete, propertyData, screen]);

  // Fetch brochure/property details
  useEffect(() => {
    if (!brochureId) {
      setError('No brochure ID provided');
      navigate('/builder/properties/listings');
      return;
    }

    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    if (!token) {
      setError('Please log in to view details');
      navigate('/builder/properties/listings');
      return;
    }

    let progressInterval: any;

    const loadData = async () => {
      // Show PDF summary if file is available
      if (pdfFile) {
        setScreen('pdf-summary');
      }

      const steps = [
        'Fetching brochure data...',
        'Extracting property ID...',
        'Loading property details...',
        'Preparing preview...'
      ];

      let stepIndex = 0;
      progressInterval = setInterval(() => {
        if (stepIndex < steps.length) {
          setCurrentProcessingStep(steps[stepIndex]);
          stepIndex++;
        }
      }, 1000);

      try {
        // Step 1: Fetch brochure details
        const brochureRes = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/common/pdf-brochure/${brochureId}/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!brochureRes.ok) {
          if (brochureRes.status === 404) throw new Error('Brochure not found');
          if (brochureRes.status === 401) throw new Error('Unauthorized - please log in');
          throw new Error(`Failed to fetch brochure: ${brochureRes.status}`);
        }

        const brochureJson = await brochureRes.json();
        const brochureData = brochureJson.data;

        if (!brochureData) throw new Error('Invalid brochure response');

        if (brochureData.processing_status !== 'completed') {
          throw new Error(`PDF processing ${brochureData.processing_status}. Please wait...`);
        }

        // Step 2: Extract property ID
        const propertyId = extractPropertyId(brochureData);
        if (!propertyId) throw new Error('Property ID not found in brochure data');

        // Step 3: Fetch property details from agent endpoint
        const propertyRes = await fetch(`${PROPERTY_API_BASE_URL}/api/v1/agent/properties/${propertyId}/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!propertyRes.ok) {
          if (propertyRes.status === 401) throw new Error('Unauthorized - please log in');
          throw new Error(`Failed to fetch property: ${propertyRes.status}`);
        }

        const propertyJson = await propertyRes.json();
        const propertyDetails = propertyJson.data;

        if (!propertyDetails) throw new Error('Invalid property response');

        // Map the property data
        const mappedData = {
          id: propertyDetails.id,
          project_name: propertyDetails.name || 'Untitled Project',
          description: propertyDetails.details || '',
          property_type: propertyDetails.property_type?.name || 'Apartment',
          status: propertyDetails.status || 'draft',
          street_address: propertyDetails.address || '',
          city: propertyDetails.city?.name || '',
          state: propertyDetails.state?.name || '',
          zipcode: propertyDetails.postal_code || '',
          bedrooms: propertyDetails.bedrooms || 0,
          bathrooms: propertyDetails.full_bathrooms || 0,
          total_sqft: propertyDetails.total_sqft || '',
          selling_price: propertyDetails.selling_price || '',
          images: propertyDetails.photos?.map((p: any) => p.url) || [],
          builder_name: `${propertyDetails.agent?.first_name || ''} ${propertyDetails.agent?.last_name || ''}`.trim() || '',
          builder_email: propertyDetails.agent?.email || '',
          builder_phone: propertyDetails.agent?.mobile_number || '',
        };

        setPropertyData(mappedData);
        clearInterval(progressInterval);
        
        // If PDF extraction is complete (or no PDF file), transition to preview
        if (!pdfFile || pdfExtractionComplete) {
          setScreen('preview');
        }

      } catch (err: any) {
        clearInterval(progressInterval);
        console.error('Error:', err);
        setError(err?.message || 'Failed to load details');
      }
    };

    loadData();

    return () => clearInterval(progressInterval);
  }, [brochureId, navigate, pdfFile, pdfExtractionComplete]);

  // Map the data for components
  const mappedDetails = propertyData
    ? {
        project_name: propertyData.project_name,
        images: propertyData.images || [],
        description: propertyData.description,
        property_type: propertyData.property_type,
        city: propertyData.city,
        state: propertyData.state,
        zipcode: propertyData.zipcode,
        street_address: propertyData.street_address,
        bedrooms: propertyData.bedrooms,
        bathrooms: propertyData.bathrooms,
        total_sqft: propertyData.total_sqft,
        selling_price: propertyData.selling_price,
        builder_name: propertyData.builder_name,
        builder_email: propertyData.builder_email,
        builder_phone: propertyData.builder_phone,
      }
    : null;

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">{error}</div>
          <button onClick={() => navigate('/builder/properties/listings')} className="text-blue-600 hover:underline">Go back to listings</button>
        </div>
      </div>
    );
  }

  if (screen === 'loading') {
    return <PDFProcessingLoader currentProcessingStep={currentProcessingStep} />;
  }

  if (screen === 'pdf-summary' && pdfFile) {
    return (
      <PDFSummaryExtractor 
        pdfFile={pdfFile} 
        onProcessingComplete={() => {
          setPdfExtractionComplete(true);
          // Extraction complete - will transition to preview when backend is ready
        }}
      />
    );
  }

  if (screen === 'preview' && mappedDetails) {
    return (
      <ProjectPreview projectName={mappedDetails.project_name} projectDetails={mappedDetails} onEdit={() => setScreen('editor')} onBack={() => navigate('/builder/properties/listings')} />
    );
  }

  if (screen === 'editor' && mappedDetails) {
    return (
      <ProjectDetailsEditor projectName={mappedDetails.project_name} initialData={mappedDetails} onSave={() => navigate('/builder/properties/listings')} onClose={() => setScreen('preview')} />
    );
  }

  return <div className="p-8">Preparing summary...</div>;
};

export default PDFSummaryPage;