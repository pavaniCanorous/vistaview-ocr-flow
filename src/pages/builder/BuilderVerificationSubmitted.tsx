import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import Header from '../../components/Header';
// @ts-ignore - Image import
import verifyInProgressImage from '../../assets/images/v3.2/verify_inprogress.png';
import { useAuth } from '../../contexts/AuthContext';
import { useDarkMode } from '../../contexts/DarkModeContext';

export default function BuilderVerificationSubmitted() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();

  // Builder-only page
  if (user?.user_type && user.user_type !== 'builder') {
    return <Navigate to="/" replace />;
  }

  const businessName =
    localStorage.getItem('builder_company_name') ||
    (user as any)?.business_name ||
    (user as any)?.company_name ||
    (user as any)?.company ||
    (user as any)?.name ||
    '';

  const pageBgClass = isDarkMode ? 'bg-[#004236]' : 'bg-white';
  const headerTextClass = isDarkMode ? 'text-white' : 'text-gray-700';
  const headerSubTextClass = isDarkMode ? 'text-white/70' : 'text-gray-600';
  const backBtnClass = isDarkMode
    ? 'text-white bg-white/10 hover:bg-white/20'
    : 'text-gray-700 bg-gray-200 hover:bg-gray-300 hover:text-[#16634a]';

  return (
    <div className={`min-h-screen ${pageBgClass}`}>
      <Header />

      {/* Full width header section close to navbar */}
      <div className={`w-full ${isDarkMode ? 'bg-transparent' : 'bg-white'} pt-4 pb-6`}>
        <div className="w-full px-6 md:px-8 relative flex items-start">
          {/* Left side: Back Button and Builder Information */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              onClick={() => navigate(-1)}
              className={`flex items-center gap-2 transition-colors w-fit px-3 py-1.5 rounded ${backBtnClass}`}
              type="button"
            >
              <ArrowLeft size={20} />
              <span>Back</span>
            </button>

            <div>
              <h2 className={`text-sm font-semibold mb-1 ${headerTextClass}`}>Builder Information</h2>
              <p className={`text-xs ${headerSubTextClass}`}>Sell your property in vistaview platform at ease</p>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Status Content */}
      <div className="w-full px-6 md:px-8 pb-16">
        <div className="max-w-2xl mx-auto mt-10">
          <div className="text-center space-y-6">
            {/* Green Checkmark with Company Name */}
            <div className="flex items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#16634a] flex items-center justify-center">
                <Check size={20} className="text-white" />
              </div>
              <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-[#16634a]'}`}>
                {businessName}
              </h2>
            </div>

            {/* Submitted Message */}
            <h1 className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Builder details are submitted for Verification
            </h1>

            {/* Verification In Progress Image */}
            <div className="flex justify-center pt-6">
              <img
                src={verifyInProgressImage}
                alt="Verification in progress"
                className="w-28 h-28 object-contain"
              />
            </div>

            {/* Verification Status */}
            <h2 className={`text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Verification is under process
            </h2>

            {/* Info Message */}
            <p className={`text-sm max-w-md mx-auto ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
              Your builder account will be activated once the verification process is completed.
            </p>

            {/* Actions */}
            <div className="pt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/builder/onboarding')}
                className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                  isDarkMode
                    ? 'border border-[#F5EC9B] text-[#F5EC9B] hover:bg-white/5'
                    : 'border border-[#007E67] text-[#004236] bg-white hover:bg-[#f3fdfa]'
                }`}
              >
                Update Details
              </button>

              <button
                type="button"
                onClick={() => navigate('/builder/profile')}
                className="px-6 py-2.5 rounded-lg font-semibold transition-colors shadow"
                style={{
                  background: isDarkMode
                    ? 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)'
                    : 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)',
                  color: isDarkMode ? '#004236' : '#FFFFFF',
                }}
              >
                Go to Account setting
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


