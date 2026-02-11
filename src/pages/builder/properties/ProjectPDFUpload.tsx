import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, CloudUpload } from 'lucide-react';
import { uploadPDFBrochure } from '../../../utils/api';
import { showGlobalToast } from '../../../utils/toast';
import Header from '../../../components/Header';

const ProjectPDFUpload: React.FC = () => {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_RETRIES = 3;

  const handleFileUpload = useCallback(async (file: File) => {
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

    setUploading(true);
    setUploadProgress(0);
    setRetryCount(0);

    const attemptUpload = async (attempt: number = 0): Promise<void> => {
      try {
        const retryLabel = attempt > 0 ? ` (Attempt ${attempt + 1}/${MAX_RETRIES + 1})` : '';
        setUploadStatus(`Uploading ${file.name}${retryLabel}...`);
        
        const response = await uploadPDFBrochure(file, (progress) => {
          setUploadProgress(progress);
        });

        if (response?.status_code === 200 || response?.status === true) {
          setUploadStatus('Upload successful! Processing PDF...');
          showGlobalToast('PDF brochure uploaded successfully!', 3000);
          
          // Try to find an id from response and navigate to summary page
          const brochureId = response?.data?.id || response?.id || response?.brochure_id || response?.data?.brochure_id || response?.data?.pk;
          if (brochureId) {
            navigate('/builder/properties/pdf-upload/pdf-summary', { state: { brochureId, pdfFile: file } });
          } else {
            setTimeout(() => {
              navigate('/builder/properties/listings');
            }, 1500);
          }
        } else {
          showGlobalToast(response?.message || 'Failed to upload PDF brochure', 3000);
          setUploading(false);
          setUploadStatus('');
        }
      } catch (error: any) {
        console.error(`Upload attempt ${attempt + 1} failed:`, error);
        
        const isTimeout = error?.code === 'ECONNABORTED' || error?.message?.includes('timeout');
        const isNetworkError = error?.code === 'ENOTFOUND' || error?.code === 'ECONNREFUSED' || error?.message?.includes('Network');
        
        // Only retry on timeout or network errors, not on other errors
        if ((isTimeout || isNetworkError) && attempt < MAX_RETRIES) {
          setRetryCount(attempt + 1);
          setUploadStatus(`Connection interrupted. Retrying (${attempt + 1}/${MAX_RETRIES})...`);
          showGlobalToast(`Upload interrupted. Retrying... (${attempt + 1}/${MAX_RETRIES})`, 4000);
          
          // Wait 2 seconds before retrying
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Retry the upload
          return attemptUpload(attempt + 1);
        }
        
        // Max retries exceeded or non-retryable error
        let errorMessage = 'Failed to upload PDF brochure';
        
        if (isTimeout) {
          errorMessage = `Upload timed out after ${MAX_RETRIES + 1} attempts. Please check your internet connection and try again.`;
        } else if (isNetworkError) {
          errorMessage = 'Server connection failed. Please check your internet connection and try again.';
        } else if (error?.message) {
          errorMessage = error.message;
        }
        
        showGlobalToast(errorMessage, 5000);
        setUploading(false);
        setUploadStatus('');
      }
    };

    // Start the first upload attempt
    attemptUpload(0);
  }, [navigate]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-6 md:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate('/builder/properties/listings')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Page Title */}
          <h1 className="text-3xl md:text-4xl font-light text-[#222] text-center mb-8">
            Project PDF Upload
          </h1>

          {/* Section Heading and Description */}
          <div className="mb-8">
            <h2 className="text-xl md:text-2xl font-semibold text-[#222] mb-3">
              Project Catalogue
            </h2>
            <p className="text-gray-600 text-base md:text-lg">
              Upload your project catalogue, it will read and extract the text, images and saved in our platform at ease.
            </p>
          </div>

          {/* PDF Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-lg p-12 md:p-16
              transition-all duration-200
              ${isDragging 
                ? 'border-[#007E67] bg-[#E6FAF2]' 
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
              }
              ${uploading ? 'pointer-events-none opacity-75' : 'cursor-pointer'}
            `}
            onClick={!uploading ? handleUploadClick : undefined}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
              disabled={uploading}
            />

            <div className="flex flex-col items-center justify-center text-center">
              {/* Cloud Upload Icon */}
              <div className="mb-6">
                <CloudUpload 
                  size={80} 
                  className={`${isDragging ? 'text-[#007E67]' : 'text-gray-400'}`}
                  strokeWidth={1.5}
                />
              </div>

              {/* Upload Text */}
              <p className="text-gray-700 text-base md:text-lg mb-6 font-medium">
                Drag and drop property catalogue PDF here to upload.
              </p>

              {/* Upload Status */}
              {uploadStatus && (
                <p className="text-blue-600 text-sm md:text-base mb-4 font-medium">
                  {uploadStatus}
                </p>
              )}

              {/* Upload Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleUploadClick();
                }}
                disabled={uploading}
                className={`
                  px-6 py-3 rounded-lg text-white font-medium text-base
                  transition-all duration-200
                  ${uploading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-[#007E67] hover:bg-[#004236]'
                  }
                  flex items-center gap-2
                `}
                style={{
                  background: uploading 
                    ? '#9CA3AF' 
                    : 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                }}
              >
                {uploading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                    </svg>
                    <span>Uploading... {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    <span>Upload PDF</span>
                  </>
                )}
              </button>

              {/* Progress Bar */}
              {uploading && uploadProgress > 0 && (
                <div className="mt-6 w-full max-w-md">
                  <div className="relative w-full h-2.5 rounded-full overflow-hidden bg-gray-200">
                    <div
                      className="absolute top-0 left-0 h-full rounded-full transition-all duration-300 ease-out"
                      style={{ 
                        width: `${uploadProgress}%`,
                        background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPDFUpload;

