import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Star, PaperPlaneTilt, ArrowRight, ArrowLeft } from 'phosphor-react';
import standardPlan from '../../assets/images/mobile/stardand-plan.svg';
import premiumPlan from '../../assets/images/mobile/premium-plan.svg';
import basicPlan from '../../assets/images/mobile/basic-plan.svg';
import start from '../../assets/images/mobile/start.svg';
import line from '../../assets/images/mobile/line.svg';
import planSuccess from '../../assets/images/mobile/plan-success.svg';
import planHeader from '../../assets/images/plan-header.svg';
import highlightTick from '../../assets/images/highlight-tick.svg';
import tickIcon from '../../assets/images/tick-icon.svg';
import successPlan from '../../assets/images/mobile/success-plan.svg';
import { Link } from 'react-router-dom';
import { FaChevronLeft } from 'react-icons/fa';
import realEstateIcon from '../../assets/images/realestate.svg';
import securityCamIcon from '../../assets/images/security-cam.svg';
import interiorDesignIcon from '../../assets/images/interior-design.svg';
import home1 from '../../assets/images/mobile/home1.svg';
import HomeOuterGreen from '../../assets/images/homeoutergreen.svg';
import { useDarkMode } from '../../contexts/DarkModeContext';

interface PlanFeature {
    reports?: boolean;
    support?: string;
    listings?: string;
    discounts?: boolean;
    consultation?: string;
  }
  
  interface PlanType {
    name: string;
    price: number;
    currency: string;
    duration_days: number;
    description: string;
    features: PlanFeature;
  }
  
  interface PlanData {
    annually: PlanType[];
    monthly: PlanType[];
  }

interface MobilePlanUIProps {
  plan: PlanData;
  selectedPlan: any | null;
  setSelectedPlan: (plan: any) => void;
  onChoosePlan: () => void;
  subscription: any | null;
}

const MobilePlanUI = ({ plan, selectedPlan, setSelectedPlan, onChoosePlan, subscription }: MobilePlanUIProps) => {
    const { t } = useTranslation();
    const [billingCycle, setBillingCycle] = useState<'annually' | 'monthly'>('annually');
    const [planList, setPlanList] = useState<PlanType[]>([]);
    const [showFeaturesSheet, setShowFeaturesSheet] = useState(false);
    const [featuresForSheet, setFeaturesForSheet] = useState<string[]>([]);
    const { isDarkMode } = useDarkMode();

    const getPlanVariant = (p: any, idx: number): 'basic' | 'standard' | 'premium' => {
        const name = String(p?.name ?? '').toLowerCase();
        if (name.includes('standard')) return 'standard';
        if (name.includes('premium')) return 'premium';
        if (name.includes('basic')) return 'basic';
        if (idx === 1) return 'standard';
        if (idx === 2) return 'premium';
        return 'basic';
    };

    useEffect(() => {
        const key = billingCycle === 'annually' ? 'annually' : 'monthly';
        if (plan && plan[key]) {
            setPlanList(plan[key]);
        }
    }, [plan, billingCycle]);

    useEffect(() => {
        const planStr = localStorage.getItem("selectedPlan");
        if (planStr) {
          setSelectedPlan(JSON.parse(planStr));
        }
      }, []);

    return (
        <div className={`min-h-screen font-sans p-6 ${isDarkMode ? 'bg-[#004236] text-white' : 'bg-white text-gray-900'}`}>
            <div className="flex items-center justify-between">
                <Link to="/" className={isDarkMode ? 'text-white/80' : 'text-gray-600'}>
                    <FaChevronLeft size={20} />
                </Link>
            </div>
            <main>
                <div className="flex flex-col items-center">
                  {!subscription && <>
                  <img
                    src={successPlan}
                    alt="Plan Header"
                    className="w-[200px] h-auto"
                    style={{ marginTop: '8px', marginBottom: '-8px' }}
                  />
                  <h3
                    className="text-5xl font-bold text-center"
                    style={{
                        background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        color: 'transparent',
                    }}
                  >
                    {t('plan.title')}
                  </h3> </>}
                    <p className={`text-center mt-1 mb-6 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                        {t('plan.subtitle')}
                    </p>
                  
                </div>
                <h2 className={`text-3xl font-bold mb-8 text-center ${isDarkMode ? 'text-white' : 'text-primary-color'}`}>{subscription ? t('plan.update_subscription') : t('plan.heading')}</h2>

                <div className="flex justify-center mb-8">
                    <div
                        className={`relative flex items-center p-1 rounded-lg border ${
                            isDarkMode ? 'bg-white/95 border-white/20 shadow-sm' : 'bg-white border-gray-200'
                        }`}
                    >
                        <button
                            onClick={() => setBillingCycle('annually')}
                            className={`px-6 py-2 text-sm font-medium transition-colors rounded-md ${
                                billingCycle === 'annually'
                                    ? (isDarkMode ? 'bg-[#004236] text-white shadow' : 'bg-[#F5EC9B33] text-primary-color')
                                    : (isDarkMode ? 'text-[#004236]/70 hover:bg-[#004236]/10' : 'text-gray-600')
                            }`}
                        >
                            {t('plan.annual')}
                        </button>
                        <button
                            onClick={() => setBillingCycle('monthly')}
                            className={`px-6 py-2 text-sm font-medium transition-colors rounded-md ${
                                billingCycle === 'monthly'
                                    ? (isDarkMode ? 'bg-[#004236] text-white shadow' : 'bg-[#F5EC9B33] text-primary-color')
                                    : (isDarkMode ? 'text-[#004236]/70 hover:bg-[#004236]/10' : 'text-gray-600')
                            }`}
                        >
                            {t('plan.monthly')}
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    {planList.map((plan : any, index : any) => {
                        let planImage = basicPlan;
                        if (index === 1) planImage = standardPlan;
                        if (index === 2) planImage = premiumPlan;
                        const isSelected = selectedPlan && plan.plan_id && selectedPlan.plan_id === plan.plan_id;
                        const isSubscribed = subscription && subscription.plan_id && subscription.plan_id === plan.plan_id;
                        const variant = getPlanVariant(plan, index);
                        const isPopular = variant === 'standard';
                        const isDarkHighlighted = isDarkMode && (isSelected || isPopular) && !isSubscribed;

                        const cardClassName = (() => {
                            if (isSubscribed) {
                                return isDarkMode
                                    ? 'bg-white/10 text-white/70 opacity-70 border-white/10'
                                    : 'bg-[#FBF8E5] text-black opacity-60 border-transparent';
                            }
                            if (isDarkHighlighted) {
                                return 'bg-[#FDFBEB] text-[#004236] border-[#F5EC9B]/50 shadow-xl';
                            }
                            if (isSelected) {
                                return 'bg-gradient-to-b from-[#004236] to-[#007E67] text-white scale-105 border-transparent';
                            }
                            return isDarkMode
                                ? 'bg-[#00382F] text-white border-white/10'
                                : 'bg-[#FDFBEB] text-black border-transparent';
                        })();

                        const titleTextClass = isDarkHighlighted
                            ? 'text-[#004236]'
                            : (isSelected ? 'text-white' : (isDarkMode ? 'text-white' : 'text-primary-color'));

                        const mutedTextClass = isDarkHighlighted
                            ? 'text-[#004236]/70'
                            : (isDarkMode ? 'text-white/60' : 'text-gray-500');

                        const primaryButtonStyle = isDarkHighlighted
                            ? { background: '#004236', color: '#FFFFFF' }
                            : (isSelected ? { background: '#004236', color: '#FFFFFF' } : undefined);

                        return (
                            <div
                                key={index}
                                onClick={() => {
                                    if(!isSubscribed){
                                        setSelectedPlan(plan);
                                    }   
                                }}
                                className={`rounded-2xl p-6 shadow-lg cursor-pointer transition-all mb-4 border ${cardClassName}`}
                                style={{ borderColor: isSelected ? undefined : 'transparent' }}
                            >
                                {/* Badge row (Pay Later / Popular star) */}
                                <div className="flex items-center justify-between mb-2">
                                    {isDarkMode && variant === 'basic' && !isSubscribed ? (
                                        <span className="inline-flex items-center rounded-full bg-white/90 text-[#004236] text-xs font-semibold px-3 py-1 shadow">
                                            {t('plan.pay_later', { defaultValue: 'Pay Later' })}
                                        </span>
                                    ) : (
                                        <span />
                                    )}
                                    {isDarkMode && isPopular && !isSubscribed && (
                                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F5EC9B] text-[#004236] shadow">
                                            ★
                                        </span>
                                    )}
                                </div>

                                <div className="flex justify-between items-start">
                                    <div className="flex items-center space-x-4">
                                        <img src={planImage} alt={plan.name + ' plan'} className="w-10 h-10" />
                                        <div>
                                            <h3 className={`text-xl font-bold ${titleTextClass}`}>{plan.name}</h3>
                                            <p className={`mb-2 text-md ${mutedTextClass}`}>{plan.features_details.length} features</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold mb-2" style={isSelected ? {
                                            background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            backgroundClip: 'text',
                                            color: 'transparent',
                                        } : (isDarkMode ? { color: '#F5EC9B' } : { color: '#007E67' })}>
                                             {plan.currency} {plan.price}
                                        </p>
                                        <p className="text-sm">{plan.duration_text}</p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center mt-6">
                                    <button
                                        className={`px-6 py-2 rounded-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed ${
                                            isDarkMode && !isDarkHighlighted ? 'bg-white text-[#004236]' : ''
                                        }`}
                                        disabled={!isSelected}
                                        style={primaryButtonStyle}
                                        onClick={e => { e.stopPropagation(); onChoosePlan(); }}
                                    >
                                        {t('plan.choose_button')}
                                    </button>
                                    <button
                                        type="button"
                                        className={`flex items-center font-semibold ${isDarkHighlighted ? 'text-[#004236]' : (isSelected ? 'text-white' : (isDarkMode ? 'text-white/80' : 'text-primary-color'))}`}
                                        onClick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setFeaturesForSheet(plan.features_details);
                                            setShowFeaturesSheet(true);
                                        }}
                                    >
                                        {t('plan.view_plan')} <ArrowRight size={20} className="ml-1" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
            {/* Bottom Sheet for Features */}
            {showFeaturesSheet && (
                <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black bg-opacity-40" onClick={() => setShowFeaturesSheet(false)}>
                    <div className={`${isDarkMode ? 'bg-[#00382F] text-white' : 'bg-white text-gray-900'} rounded-t-2xl p-6 w-full max-h-[60vh] overflow-y-auto shadow-lg`} onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-primary-color'}`}>{t('plan.features') || 'Plan Features'}</h3>
                            <button className="text-2xl text-gray-400" onClick={() => setShowFeaturesSheet(false)}>&times;</button>
                        </div>
                        <ul className="space-y-3">
                            {featuresForSheet.map((feature, idx) => (
                                <li key={idx} className={`flex items-center text-base ${isDarkMode ? 'text-white/90' : 'text-black'}`}>
                                    <img src={tickIcon} alt="tick" className="mr-2 w-5 h-5" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            <div className="mt-10">
                <h2 className={`text-lg font-semibold mb-4 text-center ${isDarkMode ? 'text-white' : 'text-primary-color'}`}>What We Offer</h2>
                <div className="flex flex-col gap-3 items-center">
                    <div className="flex flex-row gap-3 w-full justify-center">
                        <div className={`flex flex-col items-center rounded-xl py-4 px-6 w-1/2 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-[#D0F2EB]'}`}>
                            <img src={home1} alt="Sell Home" className="h-10 mb-2" />
                            <span className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-[#004236]'}`}>Sell Home</span>
                            <button className={`mt-2 px-3 py-1 text-xs rounded-full font-semibold ${isDarkMode ? 'bg-white text-[#004236]' : 'bg-white text-[#004236]'}`}>Sell Home</button>
                        </div>
                        <div className={`flex flex-col items-center rounded-xl py-4 px-6 w-1/2 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-[#FBF8E5]'}`}>
                            <img src={HomeOuterGreen} alt="Find Home" className="h-10 mb-2" />
                            <span className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-[#004236]'}`}>Find Home</span>
                            <button className={`mt-2 px-3 py-1 text-xs rounded-full font-semibold ${isDarkMode ? 'bg-white text-[#004236]' : 'bg-white text-[#004236]'}`}>Find Home</button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-10">
                <h2 className={`text-lg font-semibold mb-4 text-center ${isDarkMode ? 'text-white' : 'text-primary-color'}`}>Explore more on Vistaview</h2>
                <div className="flex flex-col gap-3 items-center">
                    <div className="flex flex-row gap-3 w-full justify-center">
                        <div className={`flex flex-col items-center rounded-xl py-4 px-6 w-1/3 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-[#FFFBEA]'}`}>
                            <img src={realEstateIcon} alt="Real Estate" className="h-10 mb-2" />
                            <span className={`text-xs font-semibold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#BFA053]'}`}>Real Estate</span>
                        </div>
                        <div className={`flex flex-col items-center rounded-xl py-4 px-6 w-1/3 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-[#FFFBEA]'}`}>
                            <img src={securityCamIcon} alt="Security Camera" className="h-10 mb-2" />
                            <span className={`text-xs font-semibold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#BFA053]'}`}>Security Camera</span>
                        </div>
                        <div className={`flex flex-col items-center rounded-xl py-4 px-6 w-1/3 ${isDarkMode ? 'bg-[#00382F] border border-white/10' : 'bg-[#FFFBEA]'}`}>
                            <img src={interiorDesignIcon} alt="Interior Design" className="h-10 mb-2" />
                            <span className={`text-xs font-semibold ${isDarkMode ? 'text-[#F5EC9B]' : 'text-[#BFA053]'}`}>Interior Design</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MobilePlanUI;