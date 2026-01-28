import React from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  beautifyContent,
  BeautifyContentRequest,
  fetchBuilderOnboarding,
  submitVendorOnboarding,
} from '../../utils/api';
import { showGlobalToast } from '../../utils/toast';
import { useAuth } from '../../contexts/AuthContext';
import { useDarkMode } from '../../contexts/DarkModeContext';
import { useChatbot } from '../../contexts/ChatbotContext';
import talkativeIcon from '../../assets/images/v3.2/chatbot/talk.svg';
import interactiveIcon from '../../assets/images/v3.2/chatbot/interactive.svg';
import textChatIcon from '../../assets/images/v3.2/chatbot/text.svg';

type Props = {
  open: boolean;
  onClose: () => void;
};

const AboutYourCompanyModal: React.FC<Props> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const { openChatbot } = useChatbot();

  const [aboutUs, setAboutUs] = React.useState('');
  const [beautifiedContent, setBeautifiedContent] = React.useState('');
  const [showBeautified, setShowBeautified] = React.useState(false);
  const [isBeautifying, setIsBeautifying] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    if (!user?.user_id) return;
    let cancelled = false;
    (async () => {
      try {
        setIsLoading(true);
        const response = await fetchBuilderOnboarding(user.user_id as string);
        if (cancelled) return;
        if (response?.status && response?.data) {
          const data = response.data;
          const existing =
            data.about_us || data.company_details?.about_us || data.vendor_details?.about_us || '';
          setAboutUs(existing || '');
        }
      } catch {
        // ignore for fresh users
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, user?.user_id]);

  if (!open) return null;

  const primaryBtnStyle: React.CSSProperties = {
    background: isDarkMode
      ? 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)'
      : '#004236',
    color: isDarkMode ? '#004236' : '#FFFFFF',
  };

  const handleBeautify = async () => {
    if (!aboutUs.trim()) {
      showGlobalToast('Please enter some content to beautify', 3000);
      return;
    }
    try {
      setIsBeautifying(true);
      const request: BeautifyContentRequest = { content: aboutUs.trim(), basis: 'professional' };
      const response = await beautifyContent(request);
      if (response?.status && response?.data?.beautified_content) {
        setBeautifiedContent(response.data.beautified_content);
        setShowBeautified(true);
      } else {
        showGlobalToast(response?.message || 'Failed to beautify content', 3000);
      }
    } catch (e: any) {
      showGlobalToast(e?.message || 'Failed to beautify content', 4000);
    } finally {
      setIsBeautifying(false);
    }
  };

  const handleUseBeautified = () => {
    setAboutUs(beautifiedContent);
    setBeautifiedContent('');
    setShowBeautified(false);
  };

  const handleContinue = async () => {
    if (!aboutUs.trim()) {
      showGlobalToast('Please enter about us content', 3000);
      return;
    }
    if (!user?.user_id) {
      showGlobalToast('User not found. Please login again.', 3000);
      return;
    }
    try {
      setIsSaving(true);
      const response = await submitVendorOnboarding({ user_id: user.user_id, about_us: aboutUs.trim() });
      if (response?.status) {
        showGlobalToast('About us saved successfully!', 2500);
        localStorage.setItem('redirectAfterSubscription', '/builder/properties/listings');
        onClose();
        setTimeout(() => navigate('/v3/plan'), 300);
      } else {
        showGlobalToast(response?.message || 'Failed to save about us', 3000);
      }
    } catch (e: any) {
      showGlobalToast(e?.message || 'Failed to save about us', 4000);
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[1400] bg-black/50 flex items-center justify-center px-4 py-8" onClick={onClose}>
      <div
        className={`relative w-full max-w-[520px] rounded-2xl shadow-2xl border ${
          isDarkMode ? 'bg-[#006b57] border-white/20 text-white' : 'bg-white border-gray-200 text-gray-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={`absolute top-4 right-4 ${isDarkMode ? 'text-white/80 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
        >
          <X size={20} />
        </button>

        <div className="px-8 pt-8 pb-7">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>About Your Company</h2>
          <p className={`mt-2 text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-600'}`}>
            Enter information about your company, its mission, values, and what makes it unique...
          </p>
          <div className={`mt-4 h-px ${isDarkMode ? 'bg-white/30' : 'bg-gray-200'}`} />

          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <div className={`animate-spin rounded-full h-7 w-7 border-b-2 ${isDarkMode ? 'border-white/70' : 'border-[#004236]'}`} />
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
                    type="button"
                    onClick={handleBeautify}
                    disabled={isBeautifying || !aboutUs.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    style={primaryBtnStyle}
                  >
                    <Sparkles size={16} />
                    {isBeautifying ? 'Beautifying...' : 'Beautify with AI'}
                  </button>
                </div>
              </div>

              {showBeautified && beautifiedContent && (
                <div className={`mt-4 p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/15' : 'bg-gray-50 border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Beautified Content Preview</h3>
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
                    style={isDarkMode ? { background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.18)' } : { background: '#004236', color: '#FFFFFF' }}
                  >
                    Use This Content
                  </button>
                </div>
              )}

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={isSaving || !aboutUs.trim()}
                  className="w-full h-11 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  style={primaryBtnStyle}
                >
                  {isSaving ? 'Saving...' : 'Continue'}
                </button>
              </div>

              <p className={`text-xs text-center mt-6 mb-4 ${isDarkMode ? 'text-white/80' : 'text-gray-500'}`}>
                Go with below AI Agentic flow for ease of use
              </p>

              <div className="flex justify-center gap-5">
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
                      isDarkMode ? 'bg-[#0b4a3f] border-[#F5EC9B]/60 hover:bg-white/10' : 'bg-white border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <img src={b.icon} alt={b.label} className="w-7 h-7" />
                    <span className={`text-[10px] font-semibold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#004236]'}`}>{b.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AboutYourCompanyModal;


