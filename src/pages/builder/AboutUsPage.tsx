import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Header from '../../components/Header';
import { beautifyContent, submitVendorOnboarding, BeautifyContentRequest, fetchBuilderOnboarding } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { showGlobalToast } from '../../utils/toast';

const AboutUsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [aboutUs, setAboutUs] = useState('');
  const [beautifiedContent, setBeautifiedContent] = useState('');
  const [isBeautifying, setIsBeautifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showBeautified, setShowBeautified] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch existing about_us data on mount
  useEffect(() => {
    const loadAboutUs = async () => {
      if (!user?.user_id) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await fetchBuilderOnboarding(user.user_id);
        
        if (response.status && response.data) {
          const data = response.data;
          
          // Check for about_us in the response
          // It might be at the root level or in a nested structure
          if (data.about_us) {
            setAboutUs(data.about_us);
          } else if (data.company_details?.about_us) {
            setAboutUs(data.company_details.about_us);
          } else if (data.vendor_details?.about_us) {
            setAboutUs(data.vendor_details.about_us);
          }
        }
      } catch (error) {
        console.error('Error fetching about us data:', error);
        // Don't show error toast, just log it - user might be starting fresh
      } finally {
        setIsLoading(false);
      }
    };

    loadAboutUs();
  }, [user?.user_id]);

  const handleBeautify = async () => {
    if (!aboutUs.trim()) {
      showGlobalToast('Please enter some content to beautify', 3000);
      return;
    }

    setIsBeautifying(true);
    try {
      const request: BeautifyContentRequest = {
        content: aboutUs.trim(),
        basis: 'professional',
      };

      const response = await beautifyContent(request);
      
      if (response.status && response.data) {
        setBeautifiedContent(response.data.beautified_content);
        setShowBeautified(true);
        showGlobalToast('Content beautified successfully!', 3000);
      } else {
        showGlobalToast(response.message || 'Failed to beautify content', 3000);
      }
    } catch (error: any) {
      console.error('Error beautifying content:', error);
      showGlobalToast(error?.message || 'Failed to beautify content', 4000);
    } finally {
      setIsBeautifying(false);
    }
  };

  const handleUseBeautified = () => {
    setAboutUs(beautifiedContent);
    setShowBeautified(false);
    setBeautifiedContent('');
  };

  const handleSave = async () => {
    if (!aboutUs.trim()) {
      showGlobalToast('Please enter about us content', 3000);
      return;
    }

    if (!user?.user_id) {
      showGlobalToast('User not found. Please login again.', 3000);
      return;
    }

    setIsSaving(true);
    try {
      const response = await submitVendorOnboarding({
        user_id: user.user_id,
        about_us: aboutUs.trim(),
      });

      if (response.status) {
        showGlobalToast('About us saved successfully!', 3000);
        // Set flag to redirect to listings after subscription
        localStorage.setItem('redirectAfterSubscription', '/builder/properties/listings');
        // Navigate to subscription flow
        setTimeout(() => {
          navigate('/v3/plan');
        }, 1500);
      } else {
        showGlobalToast(response.message || 'Failed to save about us', 3000);
      }
    } catch (error: any) {
      console.error('Error saving about us:', error);
      showGlobalToast(error?.message || 'Failed to save about us', 4000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      
      {/* Header Section */}
      <div className="w-full bg-white dark:bg-gray-900 pt-4 pb-6 border-b border-gray-200 dark:border-gray-800">
        <div className="w-full px-6 md:px-8 relative flex items-start">
          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              onClick={() => navigate('/builder/onboarding')}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors w-fit px-3 py-1.5 rounded"
            >
              <ArrowLeft size={20} />
              <span>Back</span>
            </button>
            <div>
              <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">About Us</h2>
              <p className="text-xs text-gray-600 dark:text-gray-400">Tell us about your company</p>
            </div>
          </div>
          <h1 className="absolute left-1/2 transform -translate-x-1/2 text-3xl md:text-4xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
            About Your Company
          </h1>
          <div className="flex-1"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-6 md:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 md:p-8 shadow-lg">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">Loading...</span>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    About Us
                  </label>
                  <textarea
                    value={aboutUs}
                    onChange={(e) => {
                      setAboutUs(e.target.value);
                      setShowBeautified(false);
                    }}
                    placeholder="Enter information about your company, its mission, values, and what makes it unique..."
                    className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 resize-none text-gray-900 dark:text-white bg-white dark:bg-gray-700 placeholder-gray-400 dark:placeholder-gray-500"
                  />
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {aboutUs.length} characters
                </p>
                <button
                  onClick={handleBeautify}
                  disabled={isBeautifying || !aboutUs.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  <Sparkles size={18} />
                  {isBeautifying ? 'Beautifying...' : 'Beautify with AI'}
                </button>
              </div>
            </div>

            {/* Beautified Content Preview */}
            {showBeautified && beautifiedContent && (
              <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                    <Sparkles size={16} />
                    Beautified Content Preview
                  </h3>
                  <button
                    onClick={() => setShowBeautified(false)}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    ✕
                  </button>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded border border-emerald-200 dark:border-emerald-700 mb-3">
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {beautifiedContent}
                  </p>
                </div>
                <button
                  onClick={handleUseBeautified}
                  className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Use This Content
                </button>
              </div>
            )}

                {/* Action Buttons */}
                <div className="flex gap-4 justify-end mt-8">
                  <button
                    onClick={() => navigate('/builder/onboarding')}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !aboutUs.trim()}
                    className="px-6 py-2 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)'
                    }}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUsPage;

