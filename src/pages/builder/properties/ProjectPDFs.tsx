import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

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
  uploadedDate: string;
  pdfUrl?: string;
}

// Mock data - replace with API call
const mockPDFs: ProjectPDF[] = [
  {
    id: '1',
    title: 'Skyven Kokapet - MSR- May 2025',
    propertyType: 'Multiple Units',
    unitType: 'Apartment Type',
    fileSize: '5:30 MB',
    totalPages: 19,
    thumbnailUrl: '/placeholder-thumbnail-1.jpg',
    progress: 50,
    status: 'in-progress',
    uploadedDate: '22 Dec, 2025',
  },
  {
    id: '2',
    title: 'Moonglade Manchirevula - June...',
    propertyType: 'Multiple Units',
    unitType: 'Apartment Type',
    fileSize: '9:30 MB',
    totalPages: 32,
    thumbnailUrl: '/placeholder-thumbnail-2.jpg',
    progress: 50,
    status: 'in-progress',
    uploadedDate: '22 Dec, 2025',
  },
];

const ProjectPDFs: React.FC = () => {
  const [pdfs, setPdfs] = useState<ProjectPDF[]>(mockPDFs);

  // Simulate progress updates for in-progress items
  useEffect(() => {
    const interval = setInterval(() => {
      setPdfs(prevPdfs =>
        prevPdfs.map(pdf => {
          if (pdf.status === 'in-progress' && pdf.progress < 100) {
            const newProgress = Math.min(pdf.progress + Math.random() * 5, 100);
            return {
              ...pdf,
              progress: newProgress,
              status: newProgress >= 100 ? 'completed' : 'in-progress',
            };
          }
          return pdf;
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleDownload = (pdf: ProjectPDF) => {
    if (pdf.pdfUrl) {
      window.open(pdf.pdfUrl, '_blank');
    } else {
      console.log('Download PDF:', pdf.id);
      // Implement download logic
    }
  };

  const formatFileSize = (size: string) => {
    return size;
  };

  return (
    <div className="w-full px-6 md:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {pdfs.map((pdf) => (
          <div
            key={pdf.id}
            className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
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
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {pdf.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {pdf.propertyType} | {pdf.unitType}
                  </p>
                </div>

                {/* File Info */}
                <div className="text-sm text-gray-500">
                  PDF file size: {formatFileSize(pdf.fileSize)} | Total pages: {pdf.totalPages}
                </div>

                {/* Progress Section */}
                {pdf.status === 'in-progress' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {/* Sparkle Icon */}
                      <svg 
                        className="w-4 h-4 animate-pulse" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                        style={{ color: '#007E67' }}
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700">
                        Background AI progressing
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="relative w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: '#E6FAF2' }}>
                      <div
                        className="absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out"
                        style={{ 
                          width: `${pdf.progress}%`,
                          background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                        }}
                      >
                        {/* Shimmer effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
                      </div>
                    </div>
                    
                    {/* Progress Percentage */}
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold" style={{ color: '#004236' }}>
                        {Math.round(pdf.progress)} % Completed
                      </span>
                    </div>

                    {/* Status Message Box */}
                    <div className="bg-red-50 border border-red-200 rounded-md p-3 mt-2">
                      <p className="text-xs text-gray-700 leading-relaxed">
                        Extracting Text and Images from the PDF. you will get notified once completed
                      </p>
                    </div>
                  </div>
                )}

                {/* Completed State */}
                {pdf.status === 'completed' && (
                  <div className="rounded-md p-3" style={{ backgroundColor: '#E6FAF2', border: '1px solid #A6F4C5' }}>
                    <p className="text-sm font-medium" style={{ color: '#007E67' }}>
                      ✓ Processing completed successfully
                    </p>
                  </div>
                )}
              </div>

              {/* Right Side - Date, Status, Download */}
              <div className="flex-shrink-0 flex flex-col items-end gap-3 min-w-[140px]">
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">Uploaded on</p>
                  <p className="text-sm font-medium text-gray-700">{pdf.uploadedDate}</p>
                </div>

                {/* Status Badge */}
                <div>
                  {pdf.status === 'in-progress' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                      In-progress
                    </span>
                  )}
                  {pdf.status === 'completed' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: '#E6FAF2', color: '#007E67', borderColor: '#A6F4C5' }}>
                      Completed
                    </span>
                  )}
                  {pdf.status === 'failed' && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                      Failed
                    </span>
                  )}
                </div>

                {/* Download Button */}
                <button
                  onClick={() => handleDownload(pdf)}
                  className="flex items-center gap-2 px-4 py-2 border-2 rounded-lg transition-colors font-medium text-sm hover:bg-opacity-10"
                  style={{ 
                    borderColor: '#004236',
                    color: '#004236',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#E6FAF2';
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

        {pdfs.length === 0 && (
          <div className="text-center py-12 text-gray-500">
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

