import React from 'react';
import BuilderProfileInfo from './BuilderProfileInfo';
import SecurityTab from '../../agent/profile/SecurityTab';
import PromoteTab from './PromoteTab';
import AboutBuilderTab from './AboutBuilderTab';
import { useDarkMode } from '../../../contexts/DarkModeContext';

interface Props {
  builderData: any;
  onProfileUpdated?: () => void;
}

const BuilderProfileDesktop: React.FC<Props> = ({ builderData, onProfileUpdated }) => {
  // Extract user data from builder onboarding data
  const userData = builderData?.user_detail || {};
  const { isDarkMode } = useDarkMode();

  return (
    <>
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 py-6">
        <div className="flex gap-6">
        {/* Left: Profile Info */}
        <div className={`w-[60%] rounded-xl ${isDarkMode ? 'bg-transparent' : 'bg-white'} pl-0 pr-0`}>
          <BuilderProfileInfo builderData={builderData} onProfileUpdated={onProfileUpdated} />
        </div>
        <div className={`w-[40%] rounded-xl ${isDarkMode ? 'bg-transparent' : 'bg-white'} pl-0 pr-0`}>
          <PromoteTab builderData={builderData} />
        </div>
        </div>
      </div>
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pb-10">
        <div className="w-full mt-6">
          <AboutBuilderTab builderData={builderData} onProfileUpdated={onProfileUpdated} />
        </div>
        <div className="w-full">
          <SecurityTab userData={userData} />
        </div>
      </div>
    </>
  );
};

export default BuilderProfileDesktop;

