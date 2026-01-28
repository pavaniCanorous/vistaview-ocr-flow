import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { beautifyContent, submitVendorOnboarding, BeautifyContentRequest, fetchBuilderOnboarding } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { showGlobalToast } from '../../utils/toast';
import { useDarkMode } from '../../contexts/DarkModeContext';
import { useChatbot } from '../../contexts/ChatbotContext';
import talkativeIcon from '../../assets/images/v3.2/chatbot/talk.svg';
import interactiveIcon from '../../assets/images/v3.2/chatbot/interactive.svg';
import textChatIcon from '../../assets/images/v3.2/chatbot/text.svg';

const AboutUsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const { openChatbot } = useChatbot();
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
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#006b57]' : 'bg-white'}`}>
      {/* Popup-like centered panel */}
      <div className="min-h-screen flex items-center justify-center px-4 py-8">
        <div
          className={`w-full max-w-[520px] rounded-2xl shadow-2xl border ${
            isDarkMode ? 'bg-[#006b57] border-white/20 text-white' : 'bg-white border-gray-200 text-gray-900'
          }`}
        >
          <div className="px-8 pt-8 pb-7">
            <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>About Your Company</h2>
            <p className={`mt-2 text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-600'}`}>
              Enter information about your company, its mission, values, and what makes it unique...
            </p>
            <div className={`mt-4 h-px ${isDarkMode ? 'bg-white/30' : 'bg-gray-200'}`} />

            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <div className={`animate-spin rounded-full h-7 w-7 border-b-2 ${isDarkMode ? 'border-white/70' : 'border-[#004236]'}`}></div>
                <span className={`ml-3 text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-600'}`}>Loading...</span>
              </div>
            ) : (
              <>
                <div className="mt-6">
                  <textarea
                    value={aboutUs}
                    onChange={(e) => {
                      setAboutUs(e.target.value);
                      setShowBeautified(false);
                    }}
                    placeholder="Describe in short form..."
                    className={`w-full h-32 md:h-36 p-4 rounded-lg outline-none resize-none border ${
                      isDarkMode
                        ? 'bg-[#0b4a3f] border-white/20 text-white placeholder:text-white/40'
                        : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'
                    }`}
                  />

                  <div className="mt-3 flex items-center justify-end">
                    <button
                      onClick={handleBeautify}
                      disabled={isBeautifying || !aboutUs.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        background: isDarkMode
                          ? 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)'
                          : '#004236',
                        color: isDarkMode ? '#004236' : '#FFFFFF',
                      }}
                    >
                      <Sparkles size={16} />
                      {isBeautifying ? 'Beautifying...' : 'Beautify with AI'}
                    </button>
                  </div>
                </div>

                {/* Beautified Content Preview (optional) */}
                {showBeautified && beautifiedContent && (
                  <div
                    className={`mt-4 p-4 rounded-lg border ${
                      isDarkMode ? 'bg-white/5 border-white/15' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Beautified Content Preview
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowBeautified(false)}
                        className={isDarkMode ? 'text-white/70 hover:text-white' : 'text-gray-500 hover:text-gray-700'}
                      >
                        ✕
                      </button>
                    </div>
                    <div className={`p-3 rounded border ${isDarkMode ? 'bg-[#0b4a3f] border-white/15' : 'bg-white border-gray-200'}`}>
                      <p className={`text-sm whitespace-pre-wrap ${isDarkMode ? 'text-white/85' : 'text-gray-700'}`}>{beautifiedContent}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleUseBeautified}
                      className="mt-3 w-full px-4 py-2 rounded-lg font-semibold"
                      style={{
                        background: isDarkMode ? 'rgba(255,255,255,0.12)' : '#004236',
                        color: isDarkMode ? '#FFFFFF' : '#FFFFFF',
                        border: isDarkMode ? '1px solid rgba(255,255,255,0.18)' : 'none',
                      }}
                    >
                      Use This Content
                    </button>
                  </div>
                )}

                <div className="mt-6">
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !aboutUs.trim()}
                    className="w-full h-11 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: isDarkMode
                        ? 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)'
                        : '#004236',
                      color: isDarkMode ? '#004236' : '#FFFFFF',
                    }}
                  >
                    {isSaving ? 'Saving...' : 'Continue'}
                  </button>
                </div>

                <p className={`text-xs text-center mt-6 mb-4 ${isDarkMode ? 'text-white/80' : 'text-gray-500'}`}>
                  Go with below AI Agentic flow for ease of use
                </p>

                <div className="flex justify-center gap-5 pb-1">
                  {[
                    { label: 'Talkative', icon: talkativeIcon },
                    { label: 'Interactive', icon: interactiveIcon },
                    { label: 'Text chat', icon: textChatIcon },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openChatbot('');
                      }}
                      className={`w-[68px] h-[68px] rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-colors ${
                        isDarkMode
                          ? 'bg-[#0b4a3f] border-[#F5EC9B]/60 hover:bg-white/10'
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <img src={b.icon} alt={b.label} className="w-7 h-7" />
                      <span className={`text-[10px] font-semibold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#004236]'}`}>
                        {b.label}
                      </span>
                    </button>
                  ))}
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

