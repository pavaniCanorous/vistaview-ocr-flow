import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import PDFProcessingLoader from '../../../components/PDFProcessingLoader';
import ProjectPreview from '../../../components/ProjectPreview';
import ProjectDetailsEditor from '../../../components/ProjectDetailsEditor';

interface UploadedProject {
  name: string;
  fileName: string;
  projectType: string;
  details: string;
}

type UploadScreen = 'upload' | 'loading' | 'preview' | 'editor';

const UploadPDFPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentScreen, setCurrentScreen] = useState<UploadScreen>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedProject, setUploadedProject] = useState<UploadedProject | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File) => {
    if (!file.type.includes('pdf')) {
      alert('Please select a PDF file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('File size exceeds 50MB limit');
      return;
    }

    const projectName = file.name.replace('.pdf', '');
    setUploadedProject({
      name: projectName,
      fileName: file.name,
      projectType: 'Commercial Project',
      details: 'High-rise • Professional commercial building',
    });

    setCurrentScreen('upload');

    // Simulate analysis process
    setTimeout(() => {
      setCurrentScreen('loading');
    }, 800);

    // Simulate completion
    setTimeout(() => {
      setCurrentScreen('preview');
    }, 3500);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleBackClick = () => {
    if (currentScreen === 'upload') {
      navigate('/builder/dashboard');
    } else {
      setCurrentScreen('upload');
      setUploadedProject(null);
    }
  };

  const handleGoToDashboard = () => {
    navigate('/builder/dashboard');
  };

  // Upload screen
  if (currentScreen === 'upload') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-4">
            <button
              onClick={handleBackClick}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Upload Property PDF</h1>
          </div>

          {/* Upload Area */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`p-12 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500'
                  : 'border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <FiUpload className="w-8 h-8 text-white" />
                </div>
              </div>

              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
                {isDragging ? 'Drop your PDF here' : 'Drag and drop your PDF'}
              </h2>

              <p className="text-slate-600 dark:text-slate-400 mb-6">
                or click to select a file from your computer
              </p>

              <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span>✓ PDF format</span>
                <span>•</span>
                <span>✓ Up to 50MB</span>
                <span>•</span>
                <span>✓ Property brochures, specifications</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>

          {/* Info section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">1</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Upload PDF</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Upload your property brochure or specification document
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">2</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">AI Analysis</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Our AI extracts all property details automatically
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">3</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Review & Edit</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Review the extracted details and make edits as needed
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading screen
  if (currentScreen === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <PDFProcessingLoader />
      </div>
    );
  }

  // Preview screen
  if (currentScreen === 'preview') {
    return uploadedProject ? (
      <ProjectPreview
        projectName={uploadedProject.name}
        projectDetails={{
          rera_id: 'P92480005981',
          possession_date: '01 Dec 2024',
          listing_type: uploadedProject.projectType,
          construction_status: 'Under Construction',
          property_type: 'Apartment',
          total_land_area: '2.5 Acres',
          total_towers: '4 Towers',
          total_units: '128 Units',
          basement_area: '15,000 Sq. Ft.',
          builder_name: 'E-Infra Constructions LLP',
          builder_gst: '36-TEYV3486/87SJ54',
          builder_address: 'Plot No. 32, G Floor, Brndhavan Colony, NP Rajasunagta Regalia, Gandipt Road, K.V. Rangareddy, Rajendra Nagar, Telangana, India, 500075',
          description: 'Experience luxury living at your project. Located in the heart of the city, this project offers state-of-the-art amenities and spacious living areas designed for modern families. With close proximity to the IT corridor, international schools, and healthcare, it is an ideal investment for both home buyers and investors.',
          amenities: ['Swimming pool', 'Gymnasium', 'Clubhouse', '24/7 Security', "Children's play area"],
        }}
        onEdit={() => setCurrentScreen('editor')}
        onBack={() => handleBackClick()}
      />
    ) : null;
  }

  // Editor screen
  if (currentScreen === 'editor') {
    return (
      <ProjectDetailsEditor 
        projectName={uploadedProject?.name || 'Project'}
        onClose={() => setCurrentScreen('preview')}
      />
    );
  }

  // Result screen
  if (currentScreen === 'result') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 text-center">
            {/* Success Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center animate-pulse">
                <FiCheckCircle className="w-10 h-10 text-white" />
              </div>
            </div>

            {/* Success Message */}
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              PDF Analysis Complete!
            </h2>

            <p className="text-slate-600 dark:text-slate-400 mb-6">
              We've successfully analyzed your property document
            </p>

            {/* Project Details */}
            {uploadedProject && (
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Project Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Project Name:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{uploadedProject.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">File:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{uploadedProject.fileName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Type:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{uploadedProject.projectType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Status:</span>
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full text-sm font-medium">
                      Analyzed
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleGoToDashboard}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg"
              >
                Go to Dashboard
              </button>

              <button
                onClick={() => {
                  setCurrentScreen('upload');
                  setUploadedProject(null);
                }}
                className="flex-1 px-6 py-3 border-2 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all"
              >
                Upload Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default UploadPDFPage;
