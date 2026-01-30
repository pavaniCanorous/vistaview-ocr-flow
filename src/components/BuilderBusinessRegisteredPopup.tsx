import React from 'react';
import { X } from 'lucide-react';
import { BuilderOnboardingStep1Data, Country, fetchCountries, submitBuilderOnboarding } from '../utils/api';
import { useChatbot } from '../contexts/ChatbotContext';
import talkativeIcon from '../assets/images/v3.2/chatbot/talk.svg';
import interactiveIcon from '../assets/images/v3.2/chatbot/interactive.svg';
import textChatIcon from '../assets/images/v3.2/chatbot/text.svg';
import { showGlobalToast } from '../utils/toast';
import { AUTH_API_BASE_URL } from '../config/api.config';
import { useAuth } from '../contexts/AuthContext';
import { CryptoStorage } from '../utils/storage';
import { useNavigate } from 'react-router-dom';

type Props = {
  open: boolean;
  userName?: string;
  onClose: () => void;
  onContinue: (selectedCountry: Country) => void;
  zIndex?: number;
  /**
   * V3-only behavior: when true, the popup will submit Builder Onboarding step-1
   * on Step-2 "Continue" (business_name/govt_number/country_id).
   */
  submitStep1OnContinue?: boolean;
};

const FALLBACK_COUNTRIES: Country[] = [
  {
    id: 'fallback-us',
    country: 'United States',
    country_code: 'us',
    code: 'USA',
    phone_code: '+1',
    flag_svg: 'https://flagcdn.com/us.svg',
    flag_png: 'https://flagcdn.com/w40/us.png',
  } as any,
  {
    id: 'fallback-in',
    country: 'India',
    country_code: 'in',
    code: 'IND',
    phone_code: '+91',
    flag_svg: 'https://flagcdn.com/in.svg',
    flag_png: 'https://flagcdn.com/w40/in.png',
  } as any,
];

function getStoredCountryCode(): string | null {
  return localStorage.getItem('selectedCountryCode') || sessionStorage.getItem('selectedCountryCode');
}

function persistCountryCode(country: Country) {
  const phoneCode = (country as any)?.phone_code;
  if (phoneCode) {
    localStorage.setItem('selectedCountryCode', phoneCode);
    sessionStorage.setItem('selectedCountryCode', phoneCode);
  }
}

function getCountryId(country: any): string {
  const id = country?.id ?? country?._id ?? country?.countryId ?? country?.country_id;
  return id == null ? '' : String(id);
}

function getAuthenticatedUserIdFromAnySource(contextUser: any): string {
  const fromContext = contextUser?.user_id ?? contextUser?.id ?? contextUser?.userId;
  if (fromContext != null && String(fromContext)) return String(fromContext);

  const auth =
    CryptoStorage.get('authentication') || JSON.parse(localStorage.getItem('authentication') || 'null');
  const fromAuth = auth?.user_id ?? auth?.id ?? auth?.userId;
  if (fromAuth != null && String(fromAuth)) return String(fromAuth);

  const direct = localStorage.getItem('user_id') || sessionStorage.getItem('user_id');
  return direct || '';
}

const BuilderBusinessRegisteredPopup: React.FC<Props> = ({
  open,
  userName,
  onClose,
  onContinue,
  zIndex = 1200,
  submitStep1OnContinue = false,
}) => {
  const { openChatbot } = useChatbot();
  const { user } = useAuth();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [loading, setLoading] = React.useState(false);
  const [countries, setCountries] = React.useState<Country[]>(FALLBACK_COUNTRIES);
  const [selectedCountry, setSelectedCountry] = React.useState<Country | null>(null);
  const [showDropdown, setShowDropdown] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const [companyName, setCompanyName] = React.useState('');
  const [taxId, setTaxId] = React.useState('');
  const [verifyingTaxId, setVerifyingTaxId] = React.useState(false);
  const [taxIdVerified, setTaxIdVerified] = React.useState(false);
  const navigate = useNavigate();
  React.useEffect(() => {
    if (!open) return;

    // reset transient state each time we open
    setStep(1);
    setCompanyName('');
    setTaxId('');
    setTaxIdVerified(false);
    setShowDropdown(false);

    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const list = await fetchCountries();
        if (cancelled) return;
        if (Array.isArray(list) && list.length) {
          setCountries(list);

          const stored = getStoredCountryCode();
          const storedMatch = stored
            ? list.find((c: any) => c.phone_code === stored || c.country_code === stored?.toLowerCase())
            : null;
          const india = list.find((c: any) => c.country_code === 'in' || c.phone_code === '+91');

          const nextSelected = storedMatch || india || list[0];
          setSelectedCountry(nextSelected);
          persistCountryCode(nextSelected);
        }
      } catch (e) {
        // keep fallback list; still try to select a default
        const stored = getStoredCountryCode();
        const storedMatch = stored
          ? FALLBACK_COUNTRIES.find((c: any) => c.phone_code === stored || c.country_code === stored?.toLowerCase())
          : null;
        const india = FALLBACK_COUNTRIES.find((c: any) => c.country_code === 'in' || c.phone_code === '+91');
        const nextSelected = storedMatch || india || FALLBACK_COUNTRIES[0] || null;
        setSelectedCountry(nextSelected);
        if (nextSelected) persistCountryCode(nextSelected);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  React.useEffect(() => {
    if (!open || !showDropdown) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, showDropdown]);

  if (!open) return null;

  const isIndia = (selectedCountry as any)?.country_code === 'in' || (selectedCountry as any)?.phone_code === '+91';
  const selectedCountryName = (selectedCountry as any)?.country || '';
  const selectedCountryFlag = (selectedCountry as any)?.flag_png || (selectedCountry as any)?.flag_svg || '';

  const verifyTaxId = async () => {
    if (!taxId.trim()) return;
    // Only India uses GST verify endpoint currently
    // if (!isIndia) {
    //   setTaxIdVerified(true);
    //   return;
    // }

    try {
      setVerifyingTaxId(true);
      setTaxIdVerified(false);
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      const authHeader = token ? `Bearer ${token}` : '';
      const response = await fetch(`${AUTH_API_BASE_URL}/api/v1/common/gst/verify/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
        body: JSON.stringify({ tin_number: taxId.trim(),
          "business_name": companyName.trim(),
           country_code: (selectedCountry as any)?.country_code }),
      });

      const data = await response.json();
      const ok = !!data?.status && !!data?.data && data?.data?.verified === true;
      if (ok) {
        setTaxIdVerified(true);
        showGlobalToast('Tax ID verified successfully', 3000);
        navigate('/builder/onboarding');
      } else {
        setTaxIdVerified(false);
        showGlobalToast(data?.message || 'Invalid Tax ID', 3000);
      }
    } catch (e: any) {
      setTaxIdVerified(false);
      showGlobalToast(e?.message || 'Failed to verify Tax ID', 3000);
    } finally {
      setVerifyingTaxId(false);
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/50"
      style={{ zIndex }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[560px] mx-4 bg-[#006b57] rounded-2xl shadow-2xl border-2 border-[#0ea5e9]/50"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="Close"
          className="absolute top-4 right-4 text-white/80 hover:text-white"
          onClick={onClose}
          type="button"
        >
          <X size={22} />
        </button>

        <div className="px-8 pt-10 pb-8 text-white">
          {step === 1 ? (
            <>
              <h2 className="text-3xl font-bold mb-2">{`Hello${userName ? ` ${userName}` : ''}!`}</h2>
              <p className="text-white/90 mb-6">
                Please provide your Company &amp; Compliance details to move forward
              </p>

              <div className="mb-6">
                <label className="block text-lg font-semibold mb-3">Where is your business registered ?</label>
                <div className="relative">
                  <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setShowDropdown((v) => !v)}
                    className="w-full bg-[#0b4a3f] border border-white/20 rounded-lg px-4 py-3 text-left flex items-center justify-between"
                  >
                    <span className={selectedCountry ? '' : 'text-white/60'}>
                      {selectedCountry ? (selectedCountry as any).country : 'Select Country'}
                    </span>
                    <span className="ml-2 text-white/70 text-sm">▼</span>
                  </button>

                  {showDropdown && (
                    <div
                      ref={dropdownRef}
                      className="absolute z-[1] mt-2 w-full bg-white rounded-lg shadow-lg max-h-64 overflow-y-auto border border-gray-200"
                    >
                      {loading ? (
                        <div className="px-4 py-3 text-sm text-gray-500">Loading...</div>
                      ) : (
                        countries.map((c: any) => (
                          <button
                            key={c.id || c.country_code || c.country}
                            type="button"
                            onClick={() => {
                              setSelectedCountry(c);
                              persistCountryCode(c);
                              setShowDropdown(false);
                              setTaxIdVerified(false);
                            }}
                            className="w-full text-left px-4 py-3 text-sm text-gray-800 hover:bg-emerald-50"
                          >
                            {c.country}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!selectedCountry}
                onClick={() => {
                  if (!selectedCountry) return;
                  persistCountryCode(selectedCountry);
                  setStep(2);
                }}
                className="w-full h-12 rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
                  color: '#004236',
                }}
              >
                Continue
              </button>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-2">Great, Need your company details</h2>

              <div className="flex items-center gap-3 text-white/90 mb-4">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-white/70">
                  <span className="w-2 h-2 rounded-full bg-white/90" />
                </span>
                {selectedCountryFlag ? (
                  <img
                    src={selectedCountryFlag}
                    alt={selectedCountryName || 'country'}
                    className="w-8 h-5 object-cover rounded-sm"
                  />
                ) : null}
                <span className="text-sm">
                  You are registered in {selectedCountryName || 'your country'}, need below details
                </span>
              </div>

              <div className="h-px bg-white/30 mb-6" />

              <div className="mb-6">
                <label className="block text-lg font-semibold mb-3">Company Name</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company Name"
                  className="w-full bg-[#0b4a3f] border border-white/20 rounded-lg px-4 py-3 text-left text-white placeholder:text-white/50 outline-none"
                />
              </div>

              <div className="mb-6">
                <label className="block text-lg font-semibold mb-3">Tax ID</label>
                <div className="relative">
                  <input
                    value={taxId}
                    onChange={(e) => {
                      setTaxId(e.target.value);
                      setTaxIdVerified(false);
                    }}
                    placeholder="Enter Tax ID"
                    className="w-full bg-[#0b4a3f] border border-white/20 rounded-lg px-4 py-3 text-left text-white placeholder:text-white/50 outline-none pr-28"
                  />

                  {!!taxId.trim() && (
                    <button
                      type="button"
                      onClick={verifyTaxId}
                      disabled={verifyingTaxId || !taxId.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-9 px-5 rounded-lg text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{
                        background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
                        color: '#004236',
                      }}
                    >
                      {verifyingTaxId ? 'Verifying...' : isIndia && taxIdVerified ? 'Verified' : 'Verify'}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!companyName.trim()}
                onClick={async () => {
                  if (!selectedCountry) return;
                  persistCountryCode(selectedCountry);
                  // Persist lightweight values for next screens (optional usage)
                  localStorage.setItem('builder_company_name', companyName.trim());
                  localStorage.setItem('builder_tax_id', taxId.trim());
                  localStorage.setItem('builder_registered_country', selectedCountryName);
                  localStorage.setItem(
                    'builder_tax_verified',
                    JSON.stringify(isIndia ? taxIdVerified : !!taxId.trim())
                  );

                  // V3 only: submit onboarding step-1 immediately from the popup
                  // if (submitStep1OnContinue) {
                    const userId = getAuthenticatedUserIdFromAnySource(user as any);
                    const countryId = getCountryId(selectedCountry as any);

                    if (!userId) {
                      showGlobalToast('User not authenticated', 3000);
                      return;
                    }
                    if (!countryId) {
                      showGlobalToast('Country is required', 3000);
                      return;
                    }

                    try {
                      const payload: BuilderOnboardingStep1Data = {
                        step: 1,
                        user_id: userId,
                        country_id: countryId,
                        business_name: companyName.trim(),
                        govt_number: taxId.trim(),
                        number_type: 'GST',
                        govt_certificate: '',
                        govt_details: { rera_id_type: '', rera_id: '' },
                      };
                      await submitBuilderOnboarding(payload);
                    } catch (e: any) {
                      showGlobalToast(e?.message || 'Failed to save company details', 3000);
                      return;
                    }
                  // }

                  onContinue(selectedCountry);
                }}
                className="w-full h-12 rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
                  color: '#004236',
                }}
              >
                Continue
              </button>
            </>
          )}

          <p className="text-xs text-white/90 text-center mt-6 mb-4">
            Go with below AI Agentic flow for ease of use
          </p>

          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openChatbot('');
              }}
              className="flex flex-col items-center gap-2 p-3 border border-[#F5EC9B] rounded-lg bg-transparent hover:bg-white/10 transition-colors"
            >
              <img src={talkativeIcon} alt="Talkative" className="w-8 h-8" />
              <span className="text-xs font-semibold text-[#F5EC9B]">Talkative</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openChatbot('');
              }}
              className="flex flex-col items-center gap-2 p-3 border border-[#F5EC9B] rounded-lg bg-transparent hover:bg-white/10 transition-colors"
            >
              <img src={interactiveIcon} alt="Interactive" className="w-8 h-8" />
              <span className="text-xs font-semibold text-[#F5EC9B]">Interactive</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openChatbot('');
              }}
              className="flex flex-col items-center gap-2 p-3 border border-[#F5EC9B] rounded-lg bg-transparent hover:bg-white/10 transition-colors"
            >
              <img src={textChatIcon} alt="Text chat" className="w-8 h-8" />
              <span className="text-xs font-semibold text-[#F5EC9B]">Text chat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuilderBusinessRegisteredPopup;


