import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { fetchPDFBrochureList } from '../../../utils/api';
import { showGlobalToast } from '../../../utils/toast';
import { useDarkMode } from '../../../contexts/DarkModeContext';

interface ProcessingLog {
  step: string;
  status: 'success' | 'info' | 'error' | 'warning';
  message: string;
  created_at: string;
}

interface ProjectPDF {
  id: string;
  title: string;
  propertyType: string;
  unitType: string;
  fileSize: string;
  totalPages: number;
  thumbnailUrl: string;
  progress: number;
  status: 'in-progress' | 'completed' | 'failed';
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  processingError?: string;
  propertyId?: string;
  uploadedDate: string;
  pdfUrl?: string;
  processingLog?: ProcessingLog[];
}

// Helper function to format file size (convert to MB for display)
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 MB';
  const k = 1024;
  // Convert bytes to MB
  const mb = bytes / (k * k);
  // If less than 1 MB, show in KB
  if (mb < 1) {
    const kb = bytes / k;
    return Math.round(kb * 100) / 100 + ' KB';
  }
  // Show in MB with 2 decimal places
  return Math.round(mb * 100) / 100 + ' MB';
};

// Helper function to format date
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month}, ${year}`;
  } catch {
    return dateString;
  }
};

// Helper function to calculate elapsed time
const getElapsedTime = (createdAt: string, currentTime: Date): string => {
  try {
    const logTime = new Date(createdAt).getTime();
    const now = currentTime.getTime();
    const elapsedSeconds = Math.floor((now - logTime) / 1000);
    
    if (elapsedSeconds < 60) {
      return `${elapsedSeconds}s`;
    } else if (elapsedSeconds < 3600) {
      const minutes = Math.floor(elapsedSeconds / 60);
      return `${minutes}m`;
    } else {
      const hours = Math.floor(elapsedSeconds / 3600);
      return `${hours}h`;
    }
  } catch {
    return '0s';
  }
};

// Map API response to ProjectPDF interface
const mapBrochureToProjectPDF = (brochure: any): ProjectPDF => {
  // Get processing_status from API response
  const processingStatus = brochure.processing_status || 'pending';
  
  // Determine overall status based on processing_status
  let status: 'in-progress' | 'completed' | 'failed' = 'completed';
  if (processingStatus === 'pending' || processingStatus === 'processing') {
    status = 'in-progress';
  } else if (processingStatus === 'failed') {
    status = 'failed';
  } else if (processingStatus === 'completed' && brochure.property_id) {
    status = 'completed';
  }
  
  // Extract name without extension for title
  const nameWithoutExt = brochure.name?.replace(/\.pdf$/i, '') || 'Untitled PDF';
  
  // Determine progress based on processing_status
  let progress = 0;
  if (processingStatus === 'pending') {
    progress = 10; // Just uploaded
  } else if (processingStatus === 'processing') {
    progress = 50; // Processing in progress
  } else if (processingStatus === 'completed') {
    progress = 100; // Completed
  } else if (processingStatus === 'failed') {
    progress = 0; // Failed
  }
  
  // Extract processing logs and reverse to show oldest first (most recent at bottom)
  const processingLog = Array.isArray(brochure.processing_log) 
    ? [...brochure.processing_log].reverse() // Reverse to show oldest first
    : [];

  return {
    id: brochure.id || '',
    title: nameWithoutExt,
    propertyType: 'Multiple Units', // Default or extract from API if available
    unitType: 'Apartment Type', // Default or extract from API if available
    fileSize: formatFileSize(brochure.file_size || 0),
    totalPages: brochure.total_pages || 0,
    thumbnailUrl: brochure.thumbnail_url || brochure.file_url || 'data:image/svg+xml,%3Csvg width="128" height="128" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="128" height="128" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="14" fill="%239ca3af" text-anchor="middle" dy=".3em"%3EPDF%3C/text%3E%3C/svg%3E',
    progress: progress,
    status: status,
    processingStatus: processingStatus as 'pending' | 'processing' | 'completed' | 'failed',
    processingError: brochure.processing_error || undefined,
    propertyId: brochure.property_id || undefined,
    uploadedDate: formatDate(brochure.created_at || new Date().toISOString()),
    pdfUrl: brochure.file_url,
    processingLog: processingLog,
  };
};

interface ProjectPDFsProps {
  refreshTrigger?: number;
  onRefreshComplete?: () => void;
}

const ProjectPDFs: React.FC<ProjectPDFsProps> = ({ refreshTrigger, onRefreshComplete }) => {
  const { isDarkMode } = useDarkMode();
  const [pdfs, setPdfs] = useState<ProjectPDF[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Fetch PDF brochures from API
  const loadBrochures = React.useCallback(async (showLoading: boolean = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await fetchPDFBrochureList();
      
      if (response?.status_code === 200 || response?.status === true) {
        const brochures = response?.data?.brochures || [];
        const mappedPDFs = brochures.map(mapBrochureToProjectPDF);
        setPdfs(mappedPDFs);
      } else {
        // Only show toast and clear data if it's the initial load
        if (showLoading) {
          showGlobalToast(response?.message || 'Failed to load PDF brochures', 3000);
          setPdfs([]);
        }
        // For auto-refresh, keep existing data on error
      }
    } catch (error: any) {
      console.error('Error loading PDF brochures:', error);
      // Only show toast and clear data if it's the initial load
      if (showLoading) {
        showGlobalToast(error?.message || 'Failed to load PDF brochures', 3000);
        setPdfs([]);
      }
      // For auto-refresh, keep existing data on error
    } finally {
      if (showLoading) {
        setLoading(false);
      }
      if (onRefreshComplete) {
        onRefreshComplete();
      }
    }
  }, [onRefreshComplete]);

  useEffect(() => {
    loadBrochures();
  }, [refreshTrigger, loadBrochures]);

  // Note: useImperativeHandle removed as it's not needed without a forwarded ref

  // Update current time every second for elapsed time calculation
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  // Auto-refresh for items that are pending or processing
  useEffect(() => {
    const hasProcessingItems = pdfs.some(pdf => 
      pdf.processingStatus === 'pending' || pdf.processingStatus === 'processing'
    );

    if (!hasProcessingItems) {
      return;
    }

    // Refresh every 5 seconds to get updated status (without showing loading state)
    const interval = setInterval(() => {
      loadBrochures(false); // Pass false to keep existing data visible
    }, 5000);

    return () => clearInterval(interval);
  }, [pdfs, loadBrochures]);

  const handleDownload = (pdf: ProjectPDF) => {
    if (pdf.pdfUrl) {
      window.open(pdf.pdfUrl, '_blank');
    } else {
      console.log('Download PDF:', pdf.id);
      // Implement download logic
    }
  };

  return (
    <div className={`w-full px-6 md:px-8 py-6 ${isDarkMode ? '' : 'bg-white'}`} style={isDarkMode ? { backgroundColor: '#004236', minHeight: '100vh' } : {}}>
      <div className="max-w-7xl mx-auto space-y-6">
        {loading && (
          <div className={`text-center py-12 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">Loading PDFs...</p>
          </div>
        )}
        {!loading && pdfs.map((pdf) => (
          <div
            key={pdf.id}
            className={`rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow ${isDarkMode ? '' : 'bg-white border border-gray-200'}`}
            style={isDarkMode ? { 
              backgroundColor: '#004236',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            } : {}}
          >
            <div className="flex gap-6">
              {/* Thumbnail */}
              <div className="flex-shrink-0 relative">
                <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 relative shadow-sm">
                  <img
                    src={pdf.thumbnailUrl}
                    alt={pdf.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg width="128" height="128" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="128" height="128" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="14" fill="%239ca3af" text-anchor="middle" dy=".3em"%3EPDF%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  {/* PDF Icon Overlay - Bottom Left */}
                  <div className="absolute bottom-1 left-1 bg-white/95 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1 shadow-sm">
                    <svg className="w-3 h-3 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-[9px] font-medium text-gray-800 truncate max-w-[90px]">
                      {pdf.title.length > 18 ? pdf.title.substring(0, 18) + '...' : pdf.title}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col gap-3">
                {/* Title and Property Type */}
                <div>
                  <h3 className={`text-lg font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {pdf.title}
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {pdf.propertyType} | {pdf.unitType}
                  </p>
                </div>

                {/* File Info */}
                <div className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                  PDF file size : {pdf.fileSize} | Total pages: {pdf.totalPages}
                </div>

                {/* Progress Section */}
                {(pdf.processingStatus === 'pending' || pdf.processingStatus === 'processing') && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {/* Sparkle Icon */}
                      <svg 
                        className="w-4 h-4 animate-pulse" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                        style={{ color: isDarkMode ? '#F5EC9B' : '#004236' }}
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                        {pdf.processingStatus === 'pending' 
                          ? 'Upload received, processing will start soon...' 
                          : 'Background AI progressing'}
                      </span>
                    </div>
                    
                    {/* Progress Bar - only show for processing, not pending */}
                    {pdf.processingStatus === 'processing' && (
                      <>
                        <div className="relative w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: isDarkMode ? '#00382F' : '#E6FAF2' }}>
                          <div
                            className="absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out"
                            style={{ 
                              width: `${pdf.progress}%`,
                              background: 'linear-gradient(90deg, #A3733D 0%, #F5EC9B 76.92%)'
                            }}
                          >
                            {/* Shimmer effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
                          </div>
                        </div>
                        
                        {/* Progress Percentage */}
                        <div className="flex justify-between items-center">
                          <span className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                            {Math.round(pdf.progress)} % Completed
                          </span>
                        </div>
                      </>
                    )}

                    {/* Live Logs Section - only show for processing */}
                    {pdf.processingStatus === 'processing' && pdf.processingLog && pdf.processingLog.length > 0 && (
                      <div className="mt-4">
                        <h4 className={`text-sm font-semibold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Live Logs</h4>
                        <div className="rounded-lg p-4" style={{ backgroundColor: '#8B1A1A', border: '1px solid #A52A2A' }}>
                          <div className="space-y-3 max-h-64 overflow-y-auto">
                            {pdf.processingLog.map((log, index) => {
                              if(log.status === 'info') {
                                return "";
                              }
                              const isLast = index === pdf.processingLog!.length - 1;
                              const isSuccess = log.status === 'success';
                              const elapsedTime = getElapsedTime(log.created_at, currentTime);
                              
                              return (
                                <div key={index} className="flex items-start gap-3">
                                  {/* Checkmark or indicator */}
                                  {isSuccess && !isLast ? (
                                    <svg 
                                      className="w-4 h-4 flex-shrink-0 mt-0.5" 
                                      fill="currentColor" 
                                      viewBox="0 0 20 20"
                                      style={{ color: '#DC2626' }}
                                    >
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  ) : (
                                    <div className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                  )}
                                  
                                  {/* Message */}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm text-white leading-relaxed">
                                      {log.message}
                                    </p>
                                  </div>
                                  
                                  {/* Timestamp */}
                                  <div className="flex-shrink-0 ml-2">
                                    <span className="text-xs text-white/80">
                                      {elapsedTime}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Status Message Box - only show for pending */}
                    {pdf.processingStatus === 'pending' && (
                      <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mt-2">
                        <p className="text-xs text-gray-700 leading-relaxed">
                          PDF uploaded successfully. Processing will begin shortly...
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Completed State */}
                {pdf.processingStatus === 'completed' && pdf.propertyId && (
                  <div className="rounded-md p-3" style={{ backgroundColor: '#E6FAF2', border: '1px solid #A6F4C5' }}>
                    <p className="text-sm font-medium" style={{ color: '#007E67' }}>
                      ✓ Processing completed successfully
                    </p>
                    {pdf.propertyId && (
                      <p className="text-xs text-gray-600 mt-1">
                        Property ID: {pdf.propertyId}
                      </p>
                    )}
                  </div>
                )}

                {/* Failed State */}
                {pdf.processingStatus === 'failed' && (
                  <div className="rounded-md p-3 bg-red-50 border border-red-200">
                    <p className="text-sm font-medium text-red-800">
                      ✗ Processing failed
                    </p>
                    {pdf.processingError && (
                      <p className="text-xs text-red-600 mt-1">
                        {pdf.processingError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Right Side - Date, Status, Download */}
              <div className="flex-shrink-0 flex flex-col items-end gap-3 min-w-[140px]">
                <div className="text-right">
                  <p className="text-xs text-gray-700 mb-1">Uploaded on</p>
                  <p className="text-sm font-medium text-gray-700">{pdf.uploadedDate}</p>
                </div>

                {/* Status Badge */}
                <div>
                  {pdf.processingStatus === 'pending' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                      Upload
                    </span>
                  )}
                  {pdf.processingStatus === 'processing' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                      Processing
                    </span>
                  )}
                  {pdf.processingStatus === 'completed' && pdf.propertyId && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: '#E6FAF2', color: '#007E67', borderColor: '#A6F4C5' }}>
                      Success
                    </span>
                  )}
                  {pdf.processingStatus === 'failed' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                      Failure
                    </span>
                  )}
                </div>

                {/* Download Button */}
                <button
                  onClick={() => handleDownload(pdf)}
                  className="flex items-center gap-2 px-4 py-2 border-2 rounded-lg transition-colors font-medium text-sm"
                  style={isDarkMode ? { 
                    borderColor: '#F5EC9B',
                    color: '#F5EC9B',
                    backgroundColor: 'transparent'
                  } : {
                    borderColor: '#004236',
                    color: '#004236',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(245, 236, 155, 0.1)' : '#E6FAF2';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}

        {!loading && pdfs.length === 0 && (
          <div className="text-center py-12 text-gray-300">
            <p className="text-lg mb-2">No PDFs uploaded yet</p>
            <p className="text-sm">Upload your first project PDF to get started</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default ProjectPDFs;

