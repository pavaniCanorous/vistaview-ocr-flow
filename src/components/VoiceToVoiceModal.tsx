import React, { useState, useRef, useEffect } from 'react';
import { MicVAD } from '@ricky0123/vad-web';
import { useChatbot } from '../contexts/ChatbotContext';
import { useCart } from '../contexts/CartContext';
import { sendToGeminiAI, searchProperties, extractPropertyQueryAI, AIPropertyExtraction } from '../utils/api';
import { speechToTextService } from '../services/speechToTextService';
import { 
  detectEcommerceIntent, 
  extractProductName, 
  getProductAlternatives,
  generateProductDetailsResponse,
  generateAlternativesResponse,
  generateCartResponse,
  generateCheckoutResponse,
  generatePaymentConfirmationResponse,
  generateOTPResponse,
  generateOrderConfirmationResponse,
  getRandomProducts,
  EcommerceFlowState,
  testIntentDetection
} from '../utils/ecommerceFlow';
import v3Properties from '../v3/data/properties.json';
import { processProperties } from '../v3/utils/imageMapping';
import v3Products from '../v3/data/products.json';
import { elevenLabsService } from '../services/elevenlabsService';
import vvIcon from '../assets/images/v3.2/vvicon.png';

// Debug: Log the icon path
console.log('VistaView icon path:', vvIcon);

// Product Card Component
const ProductCard: React.FC<{ product: any; onClick?: () => void }> = ({ product, onClick }) => {
  const savings = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  
  return (
    <div 
      className="gradient-border-mask mx-auto transition-all duration-300 cursor-pointer hover:scale-[1.02]" 
      style={{ padding: 1.5, borderRadius: 12 }} 
      onClick={onClick}
    >
      <div className="rounded-[12px] overflow-hidden mx-auto w-full max-w-[280px] bg-white">
        <div className="relative aspect-[16/11] w-full overflow-hidden">
          <ImageWithFallback src={product.image} alt={product.name} />
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
            {savings}% OFF
          </div>
          <button 
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-emerald-700" 
            onClick={(e) => { e.stopPropagation(); }}
          >
            ♡
          </button>
        </div>
        <div className="p-2 text-left">
          <h3 className="font-semibold text-[13px] leading-tight line-clamp-2 text-left text-emerald-900">
            {product.name}
          </h3>
          <p className="text-[10px] text-gray-500 mt-0.5 text-left">{product.category}</p>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-600 mt-1 justify-start">
            <span>{product.vendor}</span>
            <span>•</span>
            <span>{product.warranty}</span>
            <span>•</span>
            <span>{product.rating}★</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[15px] font-extrabold text-left text-emerald-900">
              ${product.price.toLocaleString()}
            </span>
            <span className="text-[12px] text-gray-500 line-through">
              ${product.mrp.toLocaleString()}
            </span>
          </div>
          {product.insurance?.available && (
            <div className="mt-1 text-[9px] text-green-600">
              + Insurance: ${product.insurance.price}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Image with fallback component
const ImageWithFallback: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [errored, setErrored] = useState(false);
  return errored ? (
    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
      <span className="text-gray-400 text-sm">No Image</span>
    </div>
  ) : (
    <img 
      src={src} 
      alt={alt} 
      className="w-full h-full object-cover" 
      onError={() => setErrored(true)} 
    />
  );
};

// ElevenLabs Voice type definition
interface Voice {
  voice_id: string;
  name: string;
  labels?: {
    language?: string;
    gender?: string;
    age?: string;
  };
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  properties?: any[];
  products?: any[];
  warrantyPlans?: Array<{ years: number; price: number; serviceCharge: number; total: number; recommended?: boolean; savings?: number }>;
  planType?: 'warranty' | 'insurance';
  actionButtons?: Array<{ label: string; type: 'photos' | 'videos' | 'floorplans' | 'vtour'; propertyId?: number }>;
  // E-commerce specific
  ecommerceFlow?: {
    phase: 'browsing' | 'product-details' | 'alternatives' | 'cart' | 'checkout' | 'payment' | 'otp' | 'order-confirmation';
    selectedProduct?: any;
    alternatives?: any[];
    cartItems?: any[];
    paymentMethod?: string;
    orderDetails?: any;
  };
}

interface VoiceToVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMessage?: (message: Message) => void;
}

const VoiceToVoiceModal: React.FC<VoiceToVoiceModalProps> = ({ isOpen, onClose, onAddMessage }) => {
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, createOrder, verifyOTP } = useCart();
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAutoStopped, setIsAutoStopped] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [availableVoices, setAvailableVoices] = useState<Voice[]>([]);
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  const [isElevenLabsReady, setIsElevenLabsReady] = useState<boolean>(false);
  const [isLoadingVoices, setIsLoadingVoices] = useState<boolean>(false);
  const [voiceLoadError, setVoiceLoadError] = useState<string | null>(null);
  const [isContinuousListening, setIsContinuousListening] = useState(false);
  const [ecommerceFlowState, setEcommerceFlowState] = useState<EcommerceFlowState>({
    currentPhase: 'browsing',
    cartItems: [],
    otpAttempts: 0
  });
  const [isMuted, setIsMuted] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const ttsAudioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const isSpeakingRef = useRef<boolean>(false);
  const vadResumeTimeoutRef = useRef<number | null>(null);
  const pendingTTSRef = useRef<string | null>(null);
  const pendingTTSCheckTimerRef = useRef<number | null>(null);
  const isElevenLabsReadyRef = useRef<boolean>(false);
  const selectedVoiceRef = useRef<string>('');
  const availableVoicesRef = useRef<Voice[]>([]);
  const isLoadingVoicesRef = useRef<boolean>(false);
  const isRecordingRef = useRef<boolean>(false);
  const isContinuousListeningRef = useRef<boolean>(false);
  const continuousStreamRef = useRef<MediaStream | null>(null);
  const vadRef = useRef<any>(null);
  const isBotSpeakingRef = useRef<boolean>(false);
  
  // Voice Activity Detection (VAD) helpers
  const lastRecordingTimeRef = useRef<number>(0);
  const cooldownDuration = 500;

  // Check if voice features are supported
  const isVoiceSupported = typeof window !== 'undefined' && 
    navigator.mediaDevices && 
    !!navigator.mediaDevices.getUserMedia;

  // Debug voice support
  useEffect(() => {
    if (isOpen) {
      console.log('=== VOICE SUPPORT DEBUG ===');
      console.log('Window available:', typeof window !== 'undefined');
      console.log('MediaDevices available:', !!navigator.mediaDevices);
      console.log('getUserMedia available:', !!navigator.mediaDevices?.getUserMedia);
      console.log('Voice supported:', isVoiceSupported);
      console.log('===========================');
    }
  }, [isOpen, isVoiceSupported]);

  // Ensure ONNX Runtime loads assets from CDN before first init
  const ensureOnnxConfigured = async (): Promise<void> => {
    try {
      const ort = await import('onnxruntime-web');
      if ((ort as any).env?.wasm) {
        (ort as any).env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
      }
      if (typeof (ort as any).setWasmPaths === 'function') {
        (ort as any).setWasmPaths('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/');
      }
    } catch (_e) {
      // ignore if not available
    }
  };

  const resumeVADWithBuffer = (delayMs: number = 300) => {
    if (vadResumeTimeoutRef.current) {
      clearTimeout(vadResumeTimeoutRef.current);
      vadResumeTimeoutRef.current = null;
    }
    
    vadResumeTimeoutRef.current = window.setTimeout(async () => {
      try {
        // Only restart VAD if bot is completely done speaking and we're not muted
        if (!isMuted && isContinuousListeningRef.current && !isBotSpeakingRef.current && !isSpeakingRef.current) {
          console.log('Bot completely finished speaking, restarting VAD');
          
          // Completely restart the VAD and microphone stream
          await startContinuousListening();
        } else {
          console.log('Bot still speaking or not in listening mode, skipping VAD restart');
        }
      } catch (error) {
        console.error('Error restarting VAD:', error);
      }
      vadResumeTimeoutRef.current = null;
    }, delayMs);
  };

  useEffect(() => {
    if (!isOpen) {
      // Complete cleanup when modal closes
      console.log('Modal closing, performing complete audio cleanup...');
      
      // Stop all audio activities
      stopRecording();
      stopSpeaking();
      stopContinuousListening();
      
      // Stop all audio playback
      if (audioSourceRef.current) {
        try {
          audioSourceRef.current.stop();
        } catch (error) {
          console.log('Error stopping audio source:', error);
        }
        audioSourceRef.current = null;
      }
      
      // Reset all refs and state
      isRecordingRef.current = false;
      isContinuousListeningRef.current = false;
      lastRecordingTimeRef.current = 0;
      isBotSpeakingRef.current = false;
      setAudioLevel(0);
      setTranscript('');
      setIsProcessing(false);
      setIsAutoStopped(false);
      setShowVoiceMenu(false);
      setIsContinuousListening(false);
      setIsRecording(false);
      setIsListening(false);
      setIsSpeaking(false);
      
      // Clear all timeouts
      if (vadResumeTimeoutRef.current) {
        clearTimeout(vadResumeTimeoutRef.current);
        vadResumeTimeoutRef.current = null;
      }
      
      // Close and cleanup audio context
      if (ttsAudioContextRef.current && ttsAudioContextRef.current.state !== 'closed') {
        try {
          ttsAudioContextRef.current.close();
          console.log('TTS audio context closed successfully');
        } catch (error) {
          console.log('Error closing TTS audio context:', error);
        }
        ttsAudioContextRef.current = null;
      }
      
      // Stop VAD and media streams
      if (vadRef.current) {
        try {
          vadRef.current.pause();
          vadRef.current.destroy();
        } catch (e) {}
        vadRef.current = null;
      }
      if (continuousStreamRef.current) {
        try {
          continuousStreamRef.current.getTracks().forEach(track => {
            track.stop();
            console.log('Media track stopped:', track.kind);
          });
        } catch (error) {
          console.log('Error stopping media tracks:', error);
        }
        continuousStreamRef.current = null;
      }
      
      // Clear media recorder
      if (mediaRecorderRef.current) {
        try {
          if (mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        } catch (error) {
          console.log('Error stopping media recorder:', error);
        }
        mediaRecorderRef.current = null;
      }
      
      // Clear audio chunks
      audioChunksRef.current = [];
      
      console.log('Complete audio cleanup finished');
    }
  }, [isOpen]);

  // Load ElevenLabs voices when component mounts
  useEffect(() => {
    if (isOpen) {
      const loadVoices = async () => {
        console.log('=== LOADING ELEVENLABS VOICES ===');
        setIsLoadingVoices(true);
        setVoiceLoadError(null);
        
        try {
          console.log('Calling elevenLabsService.getVoices()...');
          const voices = await elevenLabsService.getVoices();
          console.log('Received voices:', voices);
          
          setAvailableVoices(voices);
          availableVoicesRef.current = voices;
          
          // Set ElevenLabs ready state - only ready if service is ready AND voices are loaded
          const isReady = elevenLabsService.isReady() && voices.length > 0;
          setIsElevenLabsReady(isReady);
          isElevenLabsReadyRef.current = isReady;
          
          console.log('ElevenLabs ready:', isReady);
          console.log('Voices count:', voices.length);
        
        // Set default voice (prefer "Roger", then English)
        if (voices.length > 0 && !selectedVoice) {
            const defaultVoice = elevenLabsService.getDefaultVoice();
            console.log('Default voice:', defaultVoice);
            if (defaultVoice) {
              setSelectedVoice(defaultVoice.voice_id);
              selectedVoiceRef.current = defaultVoice.voice_id;
              console.log('Set selected voice to:', defaultVoice.voice_id);
            }
          } else if (voices.length === 0) {
            console.warn('No voices loaded from ElevenLabs');
            setVoiceLoadError('No voices available. Check your API key and account.');
          }

          // If a TTS response was pending while voices loaded, speak it now
          if (pendingTTSRef.current && isReady) {
            console.log('Processing pending TTS after voices loaded');
            const text = pendingTTSRef.current;
            pendingTTSRef.current = null;
            // Clear any existing timer
            if (pendingTTSCheckTimerRef.current) {
              clearInterval(pendingTTSCheckTimerRef.current);
              pendingTTSCheckTimerRef.current = null;
            }
            // Small delay to ensure everything is ready
            setTimeout(() => {
              speakText(text);
            }, 100);
          }

        } catch (error) {
          console.error('Failed to load ElevenLabs voices:', error);
          setIsElevenLabsReady(false);
          setAvailableVoices([]);
          setVoiceLoadError(error instanceof Error ? error.message : 'Failed to load voices');
        } finally {
          setIsLoadingVoices(false);
        }
        console.log('=== VOICE LOADING COMPLETE ===');
      };

      loadVoices();
    }
  }, [isOpen]);

  // Start continuous listening when modal opens
  useEffect(() => {
    if (isOpen && isVoiceSupported) {
      console.log('Modal opened, starting continuous listening...');
      // Test intent detection when modal opens
      testIntentDetection();
      startContinuousListening();
      return () => {
        console.log('Modal closing, stopping continuous listening...');
        stopContinuousListening();
      };
    } else if (isOpen && !isVoiceSupported) {
      console.warn('Voice features not supported in this browser');
    }
  }, [isOpen]);

  // Handle mute state changes
  useEffect(() => {
    if (isMuted) {
      console.log('Microphone muted, stopping continuous listening...');
      stopContinuousListening();
    } else if (isOpen && isVoiceSupported) {
      console.log('Microphone unmuted, starting continuous listening...');
      startContinuousListening();
    }
  }, [isMuted]);

  // Complete cleanup when component unmounts
  useEffect(() => {
    return () => {
      console.log('Component unmounting, performing final cleanup...');
      
      // Stop all audio activities
      stopRecording();
      stopSpeaking();
      stopContinuousListening();
      
      // Stop all audio playback
      if (audioSourceRef.current) {
        try {
          audioSourceRef.current.stop();
        } catch (error) {
          console.log('Error stopping audio source:', error);
        }
        audioSourceRef.current = null;
      }
      
      // Close audio context
      if (ttsAudioContextRef.current && ttsAudioContextRef.current.state !== 'closed') {
        try {
          ttsAudioContextRef.current.close();
        } catch (error) {
          console.log('Error closing TTS audio context on unmount:', error);
        }
      }
      
      // Stop all media streams
      if (continuousStreamRef.current) {
        try {
          continuousStreamRef.current.getTracks().forEach(track => track.stop());
        } catch (error) {
          console.log('Error stopping media tracks on unmount:', error);
        }
      }
      
      // Clear media recorder
      if (mediaRecorderRef.current) {
        try {
          if (mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        } catch (error) {
          console.log('Error stopping media recorder on unmount:', error);
        }
      }
      
      console.log('Final cleanup completed');
    };
  }, []);

  // Encode Float32 PCM to WAV Blob
  const encodeWAV = (samples: Float32Array, sampleRate: number): Blob => {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    const floatTo16BitPCM = (output: DataView, offset: number, input: Float32Array) => {
      for (let i = 0; i < input.length; i++, offset += 2) {
        let s = Math.max(-1, Math.min(1, input[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    floatTo16BitPCM(view, 44, samples);
    return new Blob([view], { type: 'audio/wav' });
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    setIsListening(false);
  };


  const processSpeechBlob = async (audioBlob: Blob) => {
    // Pause VAD while we are understanding/processing the user's request
    try {
      if (vadRef.current) {
        vadRef.current.pause();
        console.log('VAD paused during processing');
      }
    } catch (_e) {}
    setIsListening(false);
    setIsProcessing(true);
    setTranscript('Processing your voice input...');
    try {
      const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
      
      // Use the new STT service with fallback logic
      const sttResult = await speechToTextService.speechToText(audioFile, 'scribe_v1');
      
      if (isRecordingRef.current) {
        setIsProcessing(false);
        return;
      }
      
      if (sttResult.success && sttResult.text) {
        const transcriptText = sttResult.text;
        setTranscript(transcriptText);
        console.log(`✅ STT Success using ${sttResult.api} API:`, transcriptText);
        if (onAddMessage) {
          const userMessage: Message = { id: Date.now().toString(), text: transcriptText, isUser: true, timestamp: new Date() };
          onAddMessage(userMessage);
        }
        const aiResponse = await generateAIResponse(transcriptText);
        if (isRecordingRef.current) {
          setIsProcessing(false);
          return;
        }
        if (onAddMessage) {
          const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponse, isUser: false, timestamp: new Date() };
          onAddMessage(aiMessage);
        }
        requestSpeak(aiResponse);
      } else {
        const errorText = `Sorry, I couldn't understand what you said. ${sttResult.error ? `(${sttResult.error})` : ''} Please try again.`;
        setTranscript(errorText);
        console.log(`❌ STT Failed:`, sttResult.error);
        if (onAddMessage) {
          const errorMessage: Message = { id: (Date.now() + 1).toString(), text: errorText, isUser: false, timestamp: new Date() };
          onAddMessage(errorMessage);
        }
      }
    } catch (error) {
      console.error('Error processing audio:', error);
      const errorText = 'Error processing audio. Please try again.';
      setTranscript(errorText);
      if (onAddMessage) {
        const errorMessage: Message = { id: (Date.now() + 1).toString(), text: errorText, isUser: false, timestamp: new Date() };
        onAddMessage(errorMessage);
      }
    } finally {
      setIsProcessing(false);
      // Resume VAD only if bot is not speaking; if VAD instance exists, start it; otherwise schedule restart
      try {
        if (!isMuted && !isSpeakingRef.current && !isBotSpeakingRef.current) {
          if (vadRef.current) {
            await vadRef.current.start();
            console.log('VAD resumed after processing');
          } else {
            // If VAD was destroyed elsewhere, schedule a restart respecting current flags
            resumeVADWithBuffer(300);
          }
        }
      } catch (_e) {
        // Fallback to buffered resume on any error (respect mute)
        if (!isMuted) {
          resumeVADWithBuffer(300);
        }
      }
    }
  };

  // Helper functions from chatbot
  const pickNonRepeating = (list: any[], count: number): any[] => {
    // For voice, we'll just return the first few items since we can't track shown IDs easily
    return list.slice(0, count);
  };

  const extractQueryKeywords = (query: string) => {
    const q = query.toLowerCase();
    const result: {
      propertyId?: number;
      titleText?: string;
      locationText?: string;
      priceMin?: number;
      priceMax?: number;
      beds?: number;
      baths?: number;
      propertyType?: string;
      amenities?: string[];
    } = {};

    // Property id patterns: "property 12", "id 12", "#12"
    const idMatch = q.match(/(?:property\s*#?|id\s*#?)(\d{1,6})\b/);
    if (idMatch) {
      result.propertyId = parseInt(idMatch[1], 10);
    }

    // Price: between X and Y
    const moneyToNumber = (s: string) => {
      let t = s.trim().replace(/[$,\s]/g, '');
      const million = /m(illion)?$/i.test(t);
      const thousand = /k$/i.test(t);
      t = t.replace(/m(illion)?$/i, '').replace(/k$/i, '');
      const n = parseFloat(t || '0');
      if (isNaN(n)) return undefined;
      if (million) return Math.round(n * 1_000_000);
      if (thousand) return Math.round(n * 1_000);
      return Math.round(n);
    };

    const between = q.match(/between\s*([$\d.,mk\s]+)\s*(?:and|to|\-)\s*([$\d.,mk\s]+)/i);
    if (between) {
      const a = moneyToNumber(between[1]);
      const b = moneyToNumber(between[2]);
      if (a !== undefined && b !== undefined) {
        result.priceMin = Math.min(a, b);
        result.priceMax = Math.max(a, b);
      }
    }
    const under = q.match(/(?:under|below|less than)\s*([$\d.,mk\s]+)/i);
    if (under && result.priceMax === undefined) {
      const v = moneyToNumber(under[1]);
      if (v !== undefined) result.priceMax = v;
    }
    const over = q.match(/(?:over|above|more than)\s*([$\d.,mk\s]+)/i);
    if (over && result.priceMin === undefined) {
      const v = moneyToNumber(over[1]);
      if (v !== undefined) result.priceMin = v;
    }

    // Beds/Baths
    const beds = q.match(/(\d+)\s*(?:bed|bedroom)s?/i);
    if (beds) result.beds = parseInt(beds[1], 10);
    const baths = q.match(/(\d+)\s*(?:bath|bathroom)s?/i);
    if (baths) result.baths = parseInt(baths[1], 10);

    // Property type
    const types = ['apartment', 'house', 'condo', 'townhouse', 'villa', 'duplex', 'studio', 'loft'];
    const foundType = types.find(t => q.includes(t));
    if (foundType) result.propertyType = foundType === 'duplex' ? 'Duplex Homes' : (foundType.charAt(0).toUpperCase() + foundType.slice(1));

    // Amenities
    const amenityKeywords = ['gym', 'garden', 'parking', 'bbq', 'deck', 'sauna', 'smart home', 'fireplace', 'clubhouse', 'playground'];
    const foundAmenities = amenityKeywords.filter(a => q.includes(a));
    if (foundAmenities.length) result.amenities = foundAmenities;

    return result;
  };

  const generateProductResponse = async (query: string, allProducts: any[]): Promise<{ text: string; message?: Message }> => {
    const queryLower = query.toLowerCase();
    const v3ProductsList = Array.isArray(v3Products) ? (v3Products as any[]) : [];

    // Analyze user intent and provide contextual response
    const analyzeIntent = (query: string) => {
      const q = query.toLowerCase();
      
      const intents = {
        browse: /(?:show|browse|see|view|list|find|get|want|need|looking for)/i.test(q),
        specific: /(?:specific|particular|exact|precise)/i.test(q),
        compare: /(?:compare|vs|versus|difference|better|best)/i.test(q),
        budget: /(?:cheap|affordable|budget|low cost|inexpensive|under|below)/i.test(q),
        premium: /(?:expensive|premium|luxury|high end|top|best quality)/i.test(q),
        category: /(?:furniture|flooring|lighting|appliances|bathroom|tiles|sofa|dining|kitchen)/i.test(q),
        warranty: /(?:warranty|guarantee|protection|coverage)/i.test(q),
        insurance: /(?:insurance|insured|protection|secure)/i.test(q),
        help: /(?:help|what|how|can you|suggest|recommend)/i.test(q),
        cart: /(?:cart|shopping cart|buy|purchase|order|checkout|add to cart)/i.test(q),
        purchase: /(?:buy|purchase|order|checkout|payment|pay|transaction)/i.test(q)
      };

      return intents;
    };

    const intents = analyzeIntent(query);
    
    // Generate contextual response based on intent
    let responseText = '';
    let filteredProducts = [...v3ProductsList];
    let plans: any[] = [];
    let focus: 'warranty' | 'insurance' | '' = '';

    if (intents.cart || intents.purchase) {
      responseText = `As VistaView AI, I don't have a shopping cart feature or the ability to process direct product purchases. My expertise lies in real estate and home solutions. However, I can certainly help you learn more about products that might enhance your home! What specific type of products are you interested in?`;
      filteredProducts = [];
      
    } else if (intents.help || (intents.browse && !intents.specific)) {
      responseText = `I'd be happy to help you learn about products that might enhance your home! As VistaView AI, I specialize in real estate and home solutions, including product information, warranties, and insurance options. What specific type of products are you interested in?`;
      
      // Show a sample of different categories
      const categorySamples: { [key: string]: any } = {};
      v3ProductsList.forEach(product => {
        if (!categorySamples[product.category]) {
          categorySamples[product.category] = product;
        }
      });
      filteredProducts = Object.values(categorySamples).slice(0, 6);
      
    } else if (intents.category) {
      const categories = ['furniture', 'flooring', 'lighting', 'appliances', 'bathroom'];
      const foundCategory = categories.find(cat => queryLower.includes(cat));
      
      if (foundCategory) {
        filteredProducts = v3ProductsList.filter(p => 
          p.category.toLowerCase().includes(foundCategory)
        );
        responseText = `Here are some excellent ${foundCategory} products from our collection. Each comes with warranty and insurance options:`;
      } else {
        responseText = `I found some great products for you. Here's what we have available:`;
        filteredProducts = pickNonRepeating(v3ProductsList, 6);
      }
      
    } else if (intents.budget) {
      filteredProducts = v3ProductsList.filter(p => p.price < 50000);
      responseText = `I understand you're looking for affordable options. Here are some great products under $600 with excellent value:`;
      
    } else if (intents.premium) {
      filteredProducts = v3ProductsList.filter(p => p.price > 50000);
      responseText = `For premium quality, here are our luxury products with extended warranties and insurance:`;
      
    } else if (intents.warranty || intents.insurance) {
      // Provide detailed plan information like in the regular chatbot
      plans = intents.warranty ? [
        { years: 1, price: 0.18, serviceCharge: 0.02, total: 0.20 },
        { years: 2, price: 0.30, serviceCharge: 0.02, total: 0.32, recommended: true, savings: 0.06 },
        { years: 3, price: 0.46, serviceCharge: 0.02, total: 0.48 }
      ] : [
        { years: 1, price: 1.20, serviceCharge: 0, total: 1.20 },
        { years: 2, price: 2.17, serviceCharge: 0, total: 2.17, recommended: true, savings: 0.24 },
        { years: 3, price: 3.01, serviceCharge: 0, total: 3.01 }
      ];
      focus = intents.warranty ? 'warranty' : 'insurance';
      responseText = focus === 'warranty'
        ? `Our extended warranty covers manufacturing defects and functional failures after the standard warranty period. You can extend coverage by 1, 2, or 3 years. Here are the pricing options: 1 year for $0.20 total ($0.18 + $0.02 service charge), 2 years for $0.32 total ($0.30 + $0.02 service charge, recommended with $0.06 savings), or 3 years for $0.48 total ($0.46 + $0.02 service charge). Pricing shown is per item with a small service charge at the time of claim.`
        : `Product insurance protects against accidental damage and unforeseen incidents beyond manufacturer warranty. Here are the pricing options: 1 year for $1.20, 2 years for $2.17 (recommended with $0.24 savings), or 3 years for $3.01. Pricing varies by item value and we also offer extended warranty plans for long-term coverage.`;
      filteredProducts = intents.warranty
        ? v3ProductsList.filter(p => p.warranty)
        : v3ProductsList.filter(p => p.insurance?.available);
      
    } else if (intents.compare) {
      responseText = `I can help you compare products! Here are some options with different features and price points:`;
      filteredProducts = pickNonRepeating(v3ProductsList, 6);
      
    } else if (intents.specific) {
      responseText = `Let me find the most relevant products based on your specific requirements:`;
      filteredProducts = pickNonRepeating(v3ProductsList, 6);
      
    } else {
      responseText = `Here are some featured products from our collection. Each product includes warranty and insurance options:`;
      filteredProducts = pickNonRepeating([...v3ProductsList].sort((a, b) => b.rating - a.rating), 6);
    }

    // If no products found after filtering, show general products
    if (filteredProducts.length === 0) {
      filteredProducts = pickNonRepeating(v3ProductsList, 6);
      responseText = `Here are some popular products from our collection:`;
    }

    // Convert product details to spoken text for voice output
    let voiceText = responseText;
    
    // Add detailed plan information for warranty/insurance queries
    if (intents.warranty || intents.insurance) {
      const planDetails = plans.map((plan: any) => {
        let planInfo = `${plan.years} year plan for $${plan.total}`;
        if (plan.serviceCharge > 0) {
          planInfo += ` ($${plan.price} plus $${plan.serviceCharge} service charge)`;
        }
        if (plan.recommended) {
          planInfo += ` - this is our recommended option`;
        }
        if (plan.savings) {
          planInfo += ` with $${plan.savings} savings`;
        }
        return planInfo;
      }).join(', ');
      
      voiceText += ` Available plans: ${planDetails}.`;
    }
    
    if (filteredProducts.length > 0) {
      const productDetails = filteredProducts.slice(0, 3).map((product, index) => {
        const savings = Math.round(((product.mrp - product.price) / product.mrp) * 100);
        let productInfo = `Product ${index + 1}: ${product.name} by ${product.vendor}. It's a ${product.category} item with a ${product.rating} star rating based on ${product.reviews || 0} reviews. `;
        
        // Add price information
        productInfo += `Price is $${product.price.toLocaleString()} with ${savings}% off from the MRP of $${product.mrp.toLocaleString()}. `;
        
        // Add key features if available
        if (product.features && product.features.length > 0) {
          productInfo += `Key features include: ${product.features.slice(0, 2).join(', ')}. `;
        }
        
        // Add warranty and insurance information
        if (product.warranty) {
          productInfo += `It includes ${product.warranty} warranty coverage. `;
        }
        if (product.insurance?.available) {
          productInfo += `Insurance is also available for $${product.insurance.price}. `;
        }
        
        // Add description if available
        if (product.description) {
          productInfo += `Description: ${product.description.substring(0, 100)}${product.description.length > 100 ? '...' : ''}. `;
        }
        
        return productInfo;
      }).join(' ');
      
      voiceText += ` ${productDetails}`;
    }

    // Create message object with product cards for display
    const message: Message = {
      id: (Date.now() + 1).toString(),
      text: responseText,
      isUser: false,
      timestamp: new Date(),
      products: pickNonRepeating(filteredProducts, 6),
      // Include warranty/insurance plans if applicable
      ...(intents.warranty || intents.insurance && focus ? {
        warrantyPlans: plans,
        planType: focus as 'warranty' | 'insurance'
      } : {})
    };

    return { text: voiceText, message };
  };

  const generatePropertyResponse = async (query: string, allProperties: any[]): Promise<string> => {
    const queryLower = query.toLowerCase();
    const v3List = Array.isArray(v3Properties) ? processProperties(v3Properties as any[]) : [];

    // First, try AI-assisted extraction
    let k: ReturnType<typeof extractQueryKeywords> | (AIPropertyExtraction & { __ai?: true }) = extractQueryKeywords(query);
    try {
      const compact = v3List.slice(0, 60).map(p => ({
        id: p.id,
        title: p.title,
        location: p.location,
        price: p.price,
        beds: p.beds,
        baths: p.baths,
        propertyType: p.propertyType,
      }));
      const ai = await extractPropertyQueryAI(query, compact);
      if (ai) {
        k = { ...k, ...ai, __ai: true } as any;
      }
    } catch (e) {
      // ignore AI failure and continue with local extraction
    }

    // DIRECT SHOW: property id match
    if (k.propertyId) {
      const byId = v3List.find(p => Number(p.id) === k.propertyId);
      if (byId) {
        return `Here is ${byId.title} located at ${byId.location}. It's a ${byId.propertyType} with ${byId.beds} bedrooms and ${byId.baths} bathrooms, ${byId.sqft.toLocaleString()} square feet, priced at $${byId.price.toLocaleString()}.`;
      }
    }

    // DIRECT SHOW: explicit title phrases
    const nameBeforeType = queryLower.match(/(?:show|find|open)\s+(?:the\s+)?([a-z0-9 .\-]+?)\s+(?:property|home|house|listing)\b/i);
    const nameAfterType = queryLower.match(/(?:show|find|open)\s+(?:the\s+)?(?:property|home|house|listing)\s+(?:called|named)?\s*['\"]?([a-z0-9 .\-]+)['\"]?/i);
    const requestedName = (nameBeforeType?.[1] || nameAfterType?.[1] || '').trim();
    if (requestedName) {
      const requested = requestedName.toLowerCase();
      const exact = v3List.find(p => String(p.title).toLowerCase() === requested);
      const partial = exact ? exact : v3List.find(p => String(p.title).toLowerCase().includes(requested));
      if (partial) {
        return `Here is ${partial.title} located at ${partial.location}. It's a ${partial.propertyType} with ${partial.beds} bedrooms and ${partial.baths} bathrooms, ${partial.sqft.toLocaleString()} square feet, priced at $${partial.price.toLocaleString()}.`;
      }
    }

    // DIRECT SHOW: title contained unprompted
    if (k.titleText) {
      const byTitle = v3List.find(p => String(p.title).toLowerCase() === k.titleText!.toLowerCase())
        || v3List.find(p => String(p.title).toLowerCase().includes(k.titleText!.toLowerCase()));
      if (byTitle) {
        return `Here is ${byTitle.title} located at ${byTitle.location}. It's a ${byTitle.propertyType} with ${byTitle.beds} bedrooms and ${byTitle.baths} bathrooms, ${byTitle.sqft.toLocaleString()} square feet, priced at $${byTitle.price.toLocaleString()}.`;
      }
    }
    
    // Price-related queries
    if (queryLower.includes('price') || queryLower.includes('cost') || queryLower.includes('expensive') || queryLower.includes('cheap')) {
      const prices = allProperties.map(p => p.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      const avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
      
      const affordableCandidates = allProperties.filter(p => p.price <= avgPrice);
      const affordableProperties = pickNonRepeating(affordableCandidates, 3);
      
      let responseText = `Property prices range from $${minPrice.toLocaleString()} to $${maxPrice.toLocaleString()}. Average price is $${avgPrice.toLocaleString()}. Here are some options:`;
      
      if (affordableProperties.length > 0) {
        const propertyDetails = affordableProperties.map((property, index) => {
          return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
        }).join(' ');
        responseText += ` ${propertyDetails}`;
      }
      
      return responseText;
    }
    
    // Bedroom-related queries
    if (queryLower.includes('bedroom') || queryLower.includes('bed') || queryLower.includes('room')) {
      const bedCount = parseInt(query.match(/(\d+)\s*(?:bed|bedroom|room)/i)?.[1] || '0');
      let filteredProperties = allProperties;
      
      if (bedCount > 0) {
        filteredProperties = allProperties.filter(p => p.beds === bedCount);
      } else {
        filteredProperties = pickNonRepeating(allProperties, 6);
      }
      
      let responseText = bedCount > 0 
        ? `Found ${filteredProperties.length} properties with ${bedCount} bedroom${bedCount > 1 ? 's' : ''}. Here are the options:`
        : `Here are properties with different bedroom configurations:`;
      
      if (filteredProperties.length > 0) {
        const propertyDetails = filteredProperties.slice(0, 3).map((property, index) => {
          return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
        }).join(' ');
        responseText += ` ${propertyDetails}`;
      }
      
      return responseText;
    }
    
    // Location-related queries
    if (queryLower.includes('location') || queryLower.includes('area') || queryLower.includes('neighborhood') || 
        queryLower.includes('manhattan') || queryLower.includes('brooklyn') || queryLower.includes('queens') || 
        queryLower.includes('bronx') || queryLower.includes('new york')) {
      
      const locations = ['manhattan', 'brooklyn', 'queens', 'bronx', 'new york'];
      const foundLocation = locations.find(loc => queryLower.includes(loc));
      
      if (foundLocation) {
        const locationCandidates = allProperties.filter(p => 
          p.location.toLowerCase().includes(foundLocation)
        );
        const locationProperties = pickNonRepeating(locationCandidates, 6);
        
        let responseText = `Here are properties in ${foundLocation.charAt(0).toUpperCase() + foundLocation.slice(1)}:`;
        
        if (locationProperties.length > 0) {
          const propertyDetails = locationProperties.slice(0, 3).map((property, index) => {
            return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
          }).join(' ');
          responseText += ` ${propertyDetails}`;
        }
        
        return responseText;
      }
    }
    
    // Property type queries
    if (queryLower.includes('apartment') || queryLower.includes('house') || queryLower.includes('condo') || 
        queryLower.includes('townhouse') || queryLower.includes('villa')) {
      
      const propertyTypes = ['apartment', 'house', 'condo', 'townhouse', 'villa'];
      const foundType = propertyTypes.find(type => queryLower.includes(type));
      
      if (foundType) {
        const typeCandidates = allProperties.filter(p => 
          p.propertyType.toLowerCase().includes(foundType)
        );
        const typeProperties = pickNonRepeating(typeCandidates, 6);
        
        let responseText = `Here are ${foundType}s available:`;
        
        if (typeProperties.length > 0) {
          const propertyDetails = typeProperties.slice(0, 3).map((property, index) => {
            return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
          }).join(' ');
          responseText += ` ${propertyDetails}`;
        }
        
        return responseText;
      }
    }
    
    // Amenities queries
    if (queryLower.includes('amenities') || queryLower.includes('features') || queryLower.includes('gym') || 
        queryLower.includes('parking') || queryLower.includes('garden') || queryLower.includes('pool')) {
      
      const amenityCandidates = allProperties.filter(p => 
        p.amenities && Object.values(p.amenities).some((amenityList: any) => 
          Array.isArray(amenityList) && amenityList.length > 0
        )
      );
      const amenityProperties = pickNonRepeating(amenityCandidates, 6);
      
      let responseText = `Here are properties with great amenities and features:`;
      
      if (amenityProperties.length > 0) {
        const propertyDetails = amenityProperties.slice(0, 3).map((property, index) => {
          return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
        }).join(' ');
        responseText += ` ${propertyDetails}`;
      }
      
      return responseText;
    }
    
    // Size-related queries
    if (queryLower.includes('size') || queryLower.includes('sqft') || queryLower.includes('square feet') || 
        queryLower.includes('big') || queryLower.includes('small') || queryLower.includes('large')) {
      
      const sizes = allProperties.map(p => p.sqft);
      const avgSize = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length);
      
      if (queryLower.includes('big') || queryLower.includes('large')) {
        const largeCandidates = allProperties.filter(p => p.sqft > avgSize);
        const largeProperties = pickNonRepeating(largeCandidates, 6);
        
        let responseText = `Here are larger properties above ${avgSize.toLocaleString()} square feet:`;
        
        if (largeProperties.length > 0) {
          const propertyDetails = largeProperties.slice(0, 3).map((property, index) => {
            return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
          }).join(' ');
          responseText += ` ${propertyDetails}`;
        }
        
        return responseText;
      } else if (queryLower.includes('small')) {
        const smallCandidates = allProperties.filter(p => p.sqft < avgSize);
        const smallProperties = pickNonRepeating(smallCandidates, 6);
        
        let responseText = `Here are compact properties below ${avgSize.toLocaleString()} square feet:`;
        
        if (smallProperties.length > 0) {
          const propertyDetails = smallProperties.slice(0, 3).map((property, index) => {
            return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
          }).join(' ');
          responseText += ` ${propertyDetails}`;
        }
        
        return responseText;
      }
    }

    // If we have any extracted filters, apply them holistically
    if (k.priceMin !== undefined || k.priceMax !== undefined || k.beds !== undefined || k.baths !== undefined || k.propertyType || k.locationText || (k.amenities && k.amenities.length)) {
      let filtered = [...allProperties];
      if (k.locationText) {
        filtered = filtered.filter(p => String(p.location).toLowerCase().includes(k.locationText!));
      }
      if (k.propertyType) {
        filtered = filtered.filter(p => String(p.propertyType).toLowerCase().includes(k.propertyType!.toLowerCase()));
      }
      if (k.beds !== undefined) {
        filtered = filtered.filter(p => Number(p.beds) === k.beds);
      }
      if (k.baths !== undefined) {
        filtered = filtered.filter(p => Number(p.baths) === k.baths);
      }
      if (k.priceMin !== undefined) {
        filtered = filtered.filter(p => Number(p.price) >= k.priceMin!);
      }
      if (k.priceMax !== undefined) {
        filtered = filtered.filter(p => Number(p.price) <= k.priceMax!);
      }
      if (k.amenities && k.amenities.length) {
        const ak = k.amenities.map(a => a.toLowerCase());
        filtered = filtered.filter(p => {
          const vals = p.amenities ? Object.values(p.amenities).flat().map((x: any) => String(x).toLowerCase()) : [];
          return ak.every(a => vals.some(v => v.includes(a)));
        });
      }
      const top = pickNonRepeating(filtered, 6);
      if (top.length) {
        const parts: string[] = [];
        if (k.locationText) parts.push(`${k.locationText.charAt(0).toUpperCase() + k.locationText.slice(1)}`);
        if (k.propertyType) parts.push(k.propertyType);
        if (k.beds !== undefined) parts.push(`${k.beds} bed${k.beds > 1 ? 's' : ''}`);
        if (k.baths !== undefined) parts.push(`${k.baths} bath${k.baths > 1 ? 's' : ''}`);
        if (k.priceMin !== undefined && k.priceMax !== undefined) parts.push(`$${k.priceMin.toLocaleString()}-$${k.priceMax.toLocaleString()}`);
        else if (k.priceMin !== undefined) parts.push(`from $${k.priceMin.toLocaleString()}`);
        else if (k.priceMax !== undefined) parts.push(`under $${k.priceMax.toLocaleString()}`);
        
        let responseText = `Here are properties matching ${parts.join(', ')}:`;
        
        if (top.length > 0) {
          const propertyDetails = top.slice(0, 3).map((property, index) => {
            return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
          }).join(' ');
          responseText += ` ${propertyDetails}`;
        }
        
        return responseText;
      }
    }

    // General property queries - show featured properties
    const featuredProperties = pickNonRepeating([...allProperties].sort((a, b) => b.price - a.price), 6);
    
    let responseText = `Here are featured properties from our inventory:`;
    
    if (featuredProperties.length > 0) {
      const propertyDetails = featuredProperties.slice(0, 3).map((property, index) => {
        return `Property ${index + 1}: ${property.title} at ${property.location}. ${property.propertyType} with ${property.beds} bedrooms, ${property.baths} bathrooms, ${property.sqft.toLocaleString()} square feet, priced at $${property.price.toLocaleString()}.`;
      }).join(' ');
      responseText += ` ${propertyDetails}`;
    }
    
    return responseText;
  };

  const handleEcommerceFlow = async (intent: string, message: string, products: any[]): Promise<{ text: string; message?: Message }> => {
    try {
      console.log('=== HANDLE ECOMMERCE FLOW DEBUG ===');
      console.log('Intent:', intent);
      console.log('Message:', message);
      console.log('Current ecommerce flow state:', ecommerceFlowState);
      console.log('Cart items:', cart.items);
      console.log('Cart total:', cart.total);
      console.log('===================================');
      
      switch (intent) {
        case 'browse-products':
          const randomProducts = getRandomProducts(4);
          
          // Generate detailed voice response for browsing
          let browseVoiceText = "Here are some amazing products I think you'll love! Each one is carefully selected for quality and value. ";
          
          if (randomProducts.length > 0) {
            browseVoiceText += "Let me tell you about these products: ";
            randomProducts.slice(0, 3).forEach((product, index) => {
              const savings = Math.round(((product.mrp - product.price) / product.mrp) * 100);
              browseVoiceText += `Product ${index + 1}: ${product.name} by ${product.vendor}. It's a ${product.category} item with a ${product.rating} star rating. Price is $${product.price.toLocaleString()} with ${savings}% off. `;
            });
            browseVoiceText += "Would you like to know more details about any of these products?";
          }
          
          const browseMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: "Here are some amazing products I think you'll love! Each one is carefully selected for quality and value.",
            isUser: false,
            timestamp: new Date(),
            products: randomProducts,
            ecommerceFlow: {
              phase: 'browsing',
              cartItems: cart.items
            }
          };
          return { text: browseVoiceText, message: browseMessage };
          
        case 'product-details':
          const product = extractProductName(message, products);
          if (product) {
            setEcommerceFlowState(prev => ({ ...prev, selectedProduct: product, currentPhase: 'product-details' }));
            
            // Generate detailed voice response
            const savings = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            let voiceText = `Here are the detailed information for ${product.name}: `;
            voiceText += `It's manufactured by ${product.vendor} and falls under the ${product.category} category. `;
            voiceText += `The product has a ${product.rating} star rating based on ${product.reviews || 0} reviews. `;
            voiceText += `Price is $${product.price.toLocaleString()} with ${savings}% off from the MRP of $${product.mrp.toLocaleString()}. `;
            
            if (product.features && product.features.length > 0) {
              voiceText += `Key features include: ${product.features.slice(0, 3).join(', ')}. `;
            }
            
            if (product.warranty) {
              voiceText += `It includes ${product.warranty} warranty coverage. `;
            }
            if (product.insurance?.available) {
              voiceText += `Insurance is also available for $${product.insurance.price}. `;
            }
            
            if (product.description) {
              voiceText += `Description: ${product.description}. `;
            }
            
            voiceText += `Would you like to add this to your cart or see similar products?`;
            
            const productMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: generateProductDetailsResponse(product),
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'product-details',
                selectedProduct: product,
                cartItems: cart.items
              }
            };
            return { text: voiceText, message: productMessage };
          } else {
            const fallbackMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: "I couldn't find that specific product. Let me show you our available products instead.",
              isUser: false,
              timestamp: new Date(),
              products: getRandomProducts(4),
              ecommerceFlow: {
                phase: 'browsing',
                cartItems: cart.items
              }
            };
            return { text: fallbackMessage.text, message: fallbackMessage };
          }
          
        case 'show-alternatives':
          const selectedProduct = ecommerceFlowState.selectedProduct || extractProductName(message, products);
          if (selectedProduct) {
            const alternatives = getProductAlternatives(selectedProduct);
            setEcommerceFlowState(prev => ({ ...prev, alternatives, currentPhase: 'alternatives' }));
            const alternativesMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: generateAlternativesResponse(selectedProduct, alternatives),
              isUser: false,
              timestamp: new Date(),
              products: alternatives,
              ecommerceFlow: {
                phase: 'alternatives',
                selectedProduct,
                alternatives,
                cartItems: cart.items
              }
            };
            return { text: alternativesMessage.text, message: alternativesMessage };
          } else {
            const fallbackMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: "Please first select a product to see its alternatives. Let me show you our products:",
              isUser: false,
              timestamp: new Date(),
              products: getRandomProducts(4),
              ecommerceFlow: {
                phase: 'browsing',
                cartItems: cart.items
              }
            };
            return { text: fallbackMessage.text, message: fallbackMessage };
          }
          
        case 'add-to-cart':
          const productToAdd = ecommerceFlowState.selectedProduct || extractProductName(message, products);
          if (productToAdd) {
            // Build updated cart snapshot immediately to avoid stale state in the response
            const existingItem = cart.items.find(item => item.productId === productToAdd.id);
            const updatedCartItems = existingItem
              ? cart.items.map(item => item.productId === productToAdd.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item)
              : [
                  ...cart.items,
                  {
                    productId: productToAdd.id,
                    name: productToAdd.name,
                    price: productToAdd.price,
                    quantity: 1,
                    image: productToAdd.image,
                    vendor: productToAdd.vendor,
                    category: productToAdd.category
                  }
                ];
            const updatedTotal = updatedCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

            addToCart(productToAdd);
            setEcommerceFlowState(prev => ({ ...prev, currentPhase: 'cart' }));
            
            // Generate voice response for cart addition
            let addToCartVoiceText = `Great! I've added ${productToAdd.name} to your cart. `;
            addToCartVoiceText += `Your cart now has ${updatedCartItems.length} item${updatedCartItems.length > 1 ? 's' : ''} with a total of $${updatedTotal.toLocaleString()}. `;
            addToCartVoiceText += `Would you like to add more products or proceed to checkout?`;
            
            const cartMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: `✅ *${productToAdd.name}* has been added to your cart!\n\n${generateCartResponse(updatedCartItems, updatedTotal)}`,
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'cart',
                selectedProduct: productToAdd,
                cartItems: updatedCartItems
              }
            };
            return { text: addToCartVoiceText, message: cartMessage };
          } else {
            const fallbackMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: "Please select a product first to add it to your cart.",
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'browsing',
                cartItems: cart.items
              }
            };
            return { text: fallbackMessage.text, message: fallbackMessage };
          }
          
        case 'view-cart':
          setEcommerceFlowState(prev => ({ ...prev, currentPhase: 'cart' }));
          
          // Generate voice response for viewing cart
          let cartVoiceText = '';
          if (cart.items.length === 0) {
            cartVoiceText = `Your cart is empty. Would you like to browse our amazing products?`;
          } else {
            cartVoiceText = `Here's what's in your cart: `;
            cart.items.forEach((item, index) => {
              cartVoiceText += `${index + 1}. ${item.name}, quantity ${item.quantity}, $${(item.price * item.quantity).toLocaleString()}. `;
            });
            cartVoiceText += `Total amount: $${cart.total.toLocaleString()}. `;
            cartVoiceText += `Ready to checkout or would you like to add more products?`;
          }
          
          const viewCartMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: generateCartResponse(cart.items, cart.total),
            isUser: false,
            timestamp: new Date(),
            ecommerceFlow: {
              phase: 'cart',
              cartItems: cart.items
            }
          };
          return { text: cartVoiceText, message: viewCartMessage };
          
        case 'checkout':
          if (cart.items.length === 0) {
            const emptyCartMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: "Your cart is empty. Would you like to browse our products first?",
              isUser: false,
              timestamp: new Date(),
              products: getRandomProducts(4),
              ecommerceFlow: {
                phase: 'browsing',
                cartItems: cart.items
              }
            };
            return { text: emptyCartMessage.text, message: emptyCartMessage };
          } else {
            setEcommerceFlowState(prev => ({ ...prev, currentPhase: 'checkout' }));
            
            // Generate voice response for checkout
            let checkoutVoiceText = `Perfect! Let's proceed with your order. `;
            checkoutVoiceText += `Your total amount is $${cart.total.toLocaleString()}. `;
            checkoutVoiceText += `Please choose your payment method. You can pay with Credit or Debit Card, Net Banking, or EMI options. `;
            checkoutVoiceText += `Which payment method would you prefer?`;
            
            const checkoutMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: generateCheckoutResponse(cart.items, cart.total),
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'checkout',
                cartItems: cart.items
              }
            };
            return { text: checkoutVoiceText, message: checkoutMessage };
          }
          
        case 'select-payment':
          // Ignore UPI and default to supported methods
          const lower = message.toLowerCase();
          console.log('=== SELECT PAYMENT DEBUG ===');
          console.log('Message:', message);
          console.log('Lower message:', lower);
          console.log('Contains card:', lower.includes('card'));
          console.log('Contains bank:', lower.includes('bank'));
          console.log('Contains emi:', lower.includes('emi'));
          
          const paymentMethod = lower.includes('card') ? 'Credit/Debit Card' :
                               lower.includes('bank') ? 'Net Banking' :
                               lower.includes('emi') ? 'EMI' : 'Credit/Debit Card';
          
          console.log('Selected payment method:', paymentMethod);
          console.log('=============================');

          setEcommerceFlowState(prev => ({ ...prev, paymentMethod, currentPhase: 'payment' }));
          
          // Generate voice response for payment method selection
          let paymentVoiceText = '';
          if (paymentMethod === 'Credit/Debit Card') {
            paymentVoiceText = `Excellent! I'll use your saved card for this payment. `;
            paymentVoiceText += `For security purposes, please enter the 6-digit OTP that has been sent to your registered mobile number to authorize this payment. `;
            paymentVoiceText += `Please provide the OTP now.`;
          } else if (paymentMethod === 'Net Banking') {
            paymentVoiceText = `Great! I'll process your payment through Net Banking. `;
            paymentVoiceText += `For security purposes, please enter the 6-digit OTP that has been sent to your registered mobile number to authorize this payment. `;
            paymentVoiceText += `Please provide the OTP now.`;
          } else {
            paymentVoiceText = `Perfect! I'll set up EMI for your order. `;
            paymentVoiceText += `For security purposes, please enter the 6-digit OTP that has been sent to your registered mobile number to authorize this payment. `;
            paymentVoiceText += `Please provide the OTP now.`;
          }
          
          const paymentMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: generatePaymentConfirmationResponse(paymentMethod),
            isUser: false,
            timestamp: new Date(),
            ecommerceFlow: {
              phase: 'payment',
              paymentMethod,
              cartItems: cart.items
            }
          };
          return { text: paymentVoiceText, message: paymentMessage };
          
        case 'verify-otp':
          const otpMatch = message.match(/\b\d{6}\b/);
          const otp = otpMatch ? otpMatch[0] : '';
          const isValidOTP = verifyOTP(otp);
          
          if (isValidOTP) {
            const order = createOrder(ecommerceFlowState.paymentMethod || 'Credit/Debit Card');
            setEcommerceFlowState(prev => ({ ...prev, orderDetails: order, currentPhase: 'order-confirmation' }));
            clearCart();
            
            // Generate voice response for successful order
            const deliveryDate = order.deliveryDate.toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });
            
            let orderSuccessVoiceText = `🎉 Congratulations! Your order has been placed successfully! `;
            orderSuccessVoiceText += `Your order number is ${order.orderId}. `;
            orderSuccessVoiceText += `Payment of $${order.totalAmount.toLocaleString()} has been processed using ${order.paymentMethod}. `;
            orderSuccessVoiceText += `Your items will be delivered on ${deliveryDate}. `;
            orderSuccessVoiceText += `You will receive SMS and email updates about your order status. `;
            orderSuccessVoiceText += `Thank you for choosing VistaView!`;
            
            const orderMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: generateOrderConfirmationResponse(order),
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'order-confirmation',
                orderDetails: order,
                cartItems: []
              }
            };
            return { text: orderSuccessVoiceText, message: orderMessage };
          } else {
            const newAttempts = ecommerceFlowState.otpAttempts + 1;
            setEcommerceFlowState(prev => ({ ...prev, otpAttempts: newAttempts }));
            
            // Generate voice response for invalid OTP
            const remainingAttempts = 3 - newAttempts;
            let invalidOtpVoiceText = '';
            if (remainingAttempts > 0) {
              invalidOtpVoiceText = `The OTP you entered is incorrect. Please check and try again. You have ${remainingAttempts} more attempt${remainingAttempts > 1 ? 's' : ''}. `;
              invalidOtpVoiceText += `Please provide the correct 6-digit OTP.`;
            } else {
              invalidOtpVoiceText = `For security reasons, this transaction has been cancelled. Please try again later or contact support.`;
            }
            
            const otpMessage: Message = {
              id: (Date.now() + 1).toString(),
              text: generateOTPResponse(false, newAttempts),
              isUser: false,
              timestamp: new Date(),
              ecommerceFlow: {
                phase: 'otp',
                cartItems: cart.items
              }
            };
            return { text: invalidOtpVoiceText, message: otpMessage };
          }
          
        default:
          const defaultMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: "I'm here to help you with products, cart management, and purchases. What would you like to do?",
            isUser: false,
            timestamp: new Date(),
            ecommerceFlow: {
              phase: 'browsing',
              cartItems: cart.items
            }
          };
          return { text: defaultMessage.text, message: defaultMessage };
      }
      
    } catch (error) {
      console.error('Error in e-commerce flow:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble processing your request. Please try again.",
        isUser: false,
        timestamp: new Date(),
        ecommerceFlow: {
          phase: 'browsing',
          cartItems: cart.items
        }
      };
      return { text: errorMessage.text, message: errorMessage };
    }
  };

  const generateAIResponse = async (transcript: string): Promise<string> => {
    try {
      // Check if user is asking about products
      const isProductRelated = /(?:products?|items?|furniture|tiles?|sofa|dining|appliances?|lighting|bathroom|warranty|insurance|protection|cheap|affordable|budget|expensive|premium|luxury|buy|purchase|shop|shopping|store|catalog|collection|inventory|cart|shopping cart|order|checkout|payment|pay|card|credit|debit|upi|emi|net banking|otp|verification)/i.test(transcript);
      
      // Check if user is asking about properties
      const isPropertyRelated = /(?:properties?|houses?|homes?|apartments?|condos?|real estate|property|house|home|apartment|condo|rent|buy|price|cost|bedroom|bathroom|sqft|square feet|location|area|neighborhood|amenities|features)/i.test(transcript);
      
      if (isProductRelated) {
        console.log('Product-related query detected:', transcript);
        
        // Get all products data for analysis
        const allProducts = Array.isArray(v3Products) ? (v3Products as any[]) : [];
        
        // Check for e-commerce flow intents
        const ecommerceIntent = detectEcommerceIntent(transcript);
        
        console.log('=== ECOMMERCE INTENT DEBUG ===');
        console.log('Transcript:', transcript);
        console.log('Detected intent:', ecommerceIntent);
        console.log('==============================');
        
        if (ecommerceIntent) {
          console.log('E-commerce intent detected:', ecommerceIntent, 'for transcript:', transcript);
          const ecommerceResult = await handleEcommerceFlow(ecommerceIntent, transcript, allProducts);
          
          // Add the message to the chat if onAddMessage is available
          if (ecommerceResult.message && onAddMessage) {
            onAddMessage(ecommerceResult.message);
          }
          
          return ecommerceResult.text;
        }
        
        // Use the full product response logic
        const productResponse = await generateProductResponse(transcript, allProducts);
        
        // Add the message to the chat if onAddMessage is available
        if (productResponse.message && onAddMessage) {
          onAddMessage(productResponse.message);
        }
        
        return productResponse.text;
        
      } else if (isPropertyRelated) {
        console.log('Property-related query detected:', transcript);
        
        // Get all properties data for analysis
        const allProperties = await searchProperties('', {});
        
        // Use the full property response logic
        const propertyResponse = await generatePropertyResponse(transcript, allProperties);
        return propertyResponse;
        
      } else {
        // Regular AI response for general queries
        console.log('Sending to Gemini API:', { message: transcript });
        
        // Get AI response from Gemini API with comprehensive context
        const enhancedContext = `You are VistaView AI, a comprehensive real estate and home solutions assistant. You can help with:
        - Real Estate: Finding properties, locations, prices, and features
        - Products: Browsing furniture, appliances, flooring, and home items  
        - Warranty: Information about product warranties and guarantees
        - Insurance: Product protection and insurance options`;
        
        const aiResponseText = await sendToGeminiAI(transcript, enhancedContext);
        
        console.log('Received AI response:', aiResponseText);
        
        // Clean up formatting in the response
        const cleanedResponseText = aiResponseText.replace(/\*\*(.*?)\*\*/g, '*$1*');
        
        return cleanedResponseText;
      }
    } catch (error) {
      console.error('Error generating AI response:', error);
      
      let errorMessage = '';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = 'Unknown error occurred';
      }
      
      return `I apologize, but I'm having trouble connecting to the AI service right now. Error: ${errorMessage}. Please try again.`;
    }
  };

  const speakText = async (text: string) => {
    if (!isVoiceSupported) {
      console.warn('Voice features not available');
      return;
    }
    
    // Stop any current speech
    stopSpeaking();

    // Prefer ElevenLabs, but gracefully fall back to browser TTS if not ready
    if (!isElevenLabsReady) {
      console.warn('ElevenLabs not ready. Falling back to browser TTS.');
      fallbackToBrowserTTS(text);
      return;
    }
    let voiceId = selectedVoice;
    if (!voiceId) {
      const fallback = elevenLabsService.getDefaultVoice() || availableVoices[0];
      if (fallback?.voice_id) {
        setSelectedVoice(fallback.voice_id);
        voiceId = fallback.voice_id;
      } else {
        console.warn('No ElevenLabs voice available.');
        pendingTTSRef.current = text;
        return;
      }
    }

    try {
      setIsSpeaking(true);
      isSpeakingRef.current = true;
      isBotSpeakingRef.current = true;
      
      // Completely stop VAD and disable microphone when bot starts speaking
      if (vadRef.current) {
        try { 
          vadRef.current.pause(); 
          vadRef.current.destroy();
          console.log('VAD stopped and destroyed for bot speech');
        } catch (_e) {}
      }
      
      // Disable microphone tracks to prevent any input during bot speech
      if (continuousStreamRef.current) {
        continuousStreamRef.current.getAudioTracks().forEach(track => {
          track.stop();
          console.log('Microphone track stopped for bot speech');
        });
        continuousStreamRef.current = null;
      }

      console.log(`Speaking with ElevenLabs voice: ${voiceId}`);

      const audioBuffer = await elevenLabsService.textToSpeech(
        text,
        voiceId,
        undefined,
        () => {
          console.log('ElevenLabs TTS completed');
        },
        (error) => {
          console.error('ElevenLabs TTS error:', error);
        }
      );

      if (audioBuffer) {
        try {
          // Reuse a single audio context for TTS playback to avoid browser restrictions
          if (!ttsAudioContextRef.current) {
            ttsAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
          }
          if (ttsAudioContextRef.current.state === 'suspended') {
            try { await ttsAudioContextRef.current.resume(); } catch (_e) {}
          }
          const source = ttsAudioContextRef.current.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(ttsAudioContextRef.current.destination);
          audioSourceRef.current = source;
          source.onended = () => {
            console.log('Audio playback ended');
            setIsSpeaking(false);
            isSpeakingRef.current = false;
            isBotSpeakingRef.current = false;
            // Resume VAD with buffer after speaking completely ends
            resumeVADWithBuffer(500);
            audioSourceRef.current = null;
          };
          console.log('Starting audio playback...');
          source.start();
        } catch (playError) {
          console.error('Error playing audio:', playError);
          setIsSpeaking(false);
          isSpeakingRef.current = false;
          isBotSpeakingRef.current = false;
          resumeVADWithBuffer(300);
          setTranscript('Unable to play voice audio.');
        }
      } else {
        console.error('No audio buffer received from ElevenLabs; using browser TTS fallback');
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        isBotSpeakingRef.current = false;
        // Fallback to browser speech if ElevenLabs didn't return audio
        fallbackToBrowserTTS(text);
      }
    } catch (error) {
      console.error('Error in ElevenLabs speakText:', error);
      setIsSpeaking(false);
      isSpeakingRef.current = false;
      isBotSpeakingRef.current = false;
      // Fallback to browser speech on error
      fallbackToBrowserTTS(text);
    }
  };

  const requestSpeak = (text: string) => {
    // If already speaking, replace any pending text with the latest
    if (isSpeakingRef.current) {
      pendingTTSRef.current = text;
      return;
    }
    
    // Check if ElevenLabs is ready with better detection
    const isElevenLabsReady = elevenLabsService.isReady() && availableVoicesRef.current.length > 0;
    const canPickVoice = selectedVoiceRef.current || elevenLabsService.getDefaultVoice() || availableVoicesRef.current[0];
    
    console.log('TTS Request Debug:', {
      isElevenLabsReady,
      canPickVoice: !!canPickVoice,
      selectedVoice: selectedVoiceRef.current,
      availableVoices: availableVoicesRef.current.length,
      defaultVoice: elevenLabsService.getDefaultVoice(),
      serviceReady: elevenLabsService.isReady()
    });
    
    if (isElevenLabsReady && canPickVoice) {
      console.log('Using ElevenLabs TTS immediately');
      void speakText(text);
      return;
    }
    
    // If voices are still loading, wait a bit more
    if (availableVoicesRef.current.length === 0 && !isLoadingVoicesRef.current) {
      console.log('No voices available, falling back to browser TTS');
      fallbackToBrowserTTS(text);
      return;
    }
    
    // If not ready, wait a bit and try again
    console.log('ElevenLabs not ready, queuing TTS request');
    pendingTTSRef.current = text;
    
    if (!pendingTTSCheckTimerRef.current) {
      pendingTTSCheckTimerRef.current = window.setInterval(() => {
        const ready = elevenLabsService.isReady() && availableVoicesRef.current.length > 0;
        const voice = selectedVoiceRef.current || elevenLabsService.getDefaultVoice() || availableVoicesRef.current[0];
        
        if (ready && voice && pendingTTSRef.current) {
          console.log('ElevenLabs became ready, processing queued TTS');
          const t = pendingTTSRef.current;
          pendingTTSRef.current = null;
          if (pendingTTSCheckTimerRef.current) {
            clearInterval(pendingTTSCheckTimerRef.current);
            pendingTTSCheckTimerRef.current = null;
          }
          void speakText(t);
        }
      }, 500); // Check every 500ms
      
      // Safety stop after ~15s
      window.setTimeout(() => {
        if (pendingTTSCheckTimerRef.current) {
          console.log('TTS readiness timeout, falling back to browser TTS');
          clearInterval(pendingTTSCheckTimerRef.current);
          pendingTTSCheckTimerRef.current = null;
          
          // Fallback to browser TTS if ElevenLabs never became ready
          if (pendingTTSRef.current) {
            const t = pendingTTSRef.current;
            pendingTTSRef.current = null;
            fallbackToBrowserTTS(t);
          }
        }
      }, 15000);
    }
  };

  const fallbackToBrowserTTS = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.error('Browser TTS not supported');
      setIsSpeaking(false);
      return;
    }

    try {
      setIsSpeaking(true);
      isSpeakingRef.current = true;
      isBotSpeakingRef.current = true;
      
      // Completely stop VAD and disable microphone when bot starts speaking
      if (vadRef.current) {
        try { 
          vadRef.current.pause(); 
          vadRef.current.destroy();
          console.log('VAD stopped and destroyed for browser TTS');
        } catch (_e) {}
      }
      
      // Disable microphone tracks to prevent any input during bot speech
      if (continuousStreamRef.current) {
        continuousStreamRef.current.getAudioTracks().forEach(track => {
          track.stop();
          console.log('Microphone track stopped for browser TTS');
        });
        continuousStreamRef.current = null;
      }
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onstart = () => {
        console.log('Browser TTS started');
      };
      
      utterance.onend = () => {
        console.log('Browser TTS ended');
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        isBotSpeakingRef.current = false;
        // Resume VAD when playback completely ends with buffer
        resumeVADWithBuffer(500);
      };
      
      utterance.onerror = (error) => {
        console.error('Browser TTS error:', error);
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        isBotSpeakingRef.current = false;
      };
      
      speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Error in browser TTS:', error);
      setIsSpeaking(false);
      isSpeakingRef.current = false;
      isBotSpeakingRef.current = false;
    }
  };

  const stopSpeaking = () => {
    // Stop ElevenLabs audio
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (error) {
        console.log('Error stopping audio source:', error);
      }
      audioSourceRef.current = null;
    }
    
    // Stop browser TTS
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    
    setIsSpeaking(false);
    isSpeakingRef.current = false;
    isBotSpeakingRef.current = false;
    
    // Restart VAD immediately when manually stopping
    resumeVADWithBuffer(100);
  };

  // Continuous listening functions
  const startContinuousListening = async () => {
    if (!isVoiceSupported || isMuted) {
      console.log('Voice features not supported or muted');
      return;
    }
    try {
      console.log('Starting VAD initialization...');
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      continuousStreamRef.current = stream;
      console.log('Microphone permission granted');

      // Initialize VAD with the exact logic from the example
      vadRef.current = await MicVAD.new({
        onSpeechStart: () => {
          // 🚫 Ignore bot speech
          if (isBotSpeakingRef.current) return;

          setIsRecording(true);
          setIsListening(true);
          isRecordingRef.current = true;
          lastRecordingTimeRef.current = Date.now();
        },
        onSpeechEnd: async (audio: Float32Array) => {
          if (isBotSpeakingRef.current) return;

          setIsRecording(false);
          setIsListening(false);
          isRecordingRef.current = false;
          
          try {
            const sampleRate = 16000; // MicVAD outputs 16kHz PCM
            const wavBlob = encodeWAV(audio, sampleRate);
            await processSpeechBlob(wavBlob);
          } catch (e) {
            console.error('Error handling VAD speech end:', e);
          }
        },
        onnxWASMBasePath: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/',
        baseAssetPath: '/',
        startOnLoad: true,
        minSpeechMs: 200,
        positiveSpeechThreshold: 0.7,
        negativeSpeechThreshold: 0.3,
        getStream: async () => {
          if (continuousStreamRef.current) return continuousStreamRef.current;
          const s = await navigator.mediaDevices.getUserMedia({ audio: true });
          continuousStreamRef.current = s;
          return s;
        },
      });

      console.log('VAD initialized, starting...');
      await vadRef.current.start();
      isContinuousListeningRef.current = true;
      setIsContinuousListening(true);
      console.log('VAD continuous listening started successfully');
    } catch (error) {
      console.error('Error starting VAD listening:', error);
      setIsContinuousListening(false);
      isContinuousListeningRef.current = false;
    }
  };

  const stopContinuousListening = () => {
    isContinuousListeningRef.current = false;
    setIsContinuousListening(false);
    try {
      if (vadRef.current) {
        vadRef.current.pause();
        vadRef.current.destroy();
        vadRef.current = null;
      }
    } catch (e) {}
  };


  // Check if enough time has passed since last recording (cooldown)
  const isCooldownActive = (): boolean => {
    const timeSinceLastRecording = Date.now() - lastRecordingTimeRef.current;
    return timeSinceLastRecording < cooldownDuration;
  };

  const testVoice = () => {
    const testText = "Hello! I'm VistaView AI, your comprehensive real estate and home solutions assistant. I can help you find properties, browse products, and answer questions about warranties and insurance. How can I assist you today?";
    
    console.log('=== VOICE TEST DEBUG ===');
    console.log('ElevenLabs Ready:', isElevenLabsReady);
    console.log('Available Voices:', availableVoices.length);
    console.log('Selected Voice:', selectedVoice);
    console.log('Voice Details:', availableVoices.find(v => v.voice_id === selectedVoice));
    console.log('API Key Present:', !!import.meta.env.VITE_ELEVENLABS_API_KEY);
    console.log('========================');
    
    speakText(testText);
  };

  const testMicrophone = async () => {
    try {
      console.log('Testing microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } as any
      });
      console.log('✅ Microphone access successful');
      console.log('Audio tracks:', stream.getAudioTracks().length);
      stream.getTracks().forEach(track => {
        console.log('Track settings:', track.getSettings());
        track.stop();
      });
    } catch (error) {
      console.error('❌ Microphone access failed:', error);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Ensure user interaction resumes audio contexts (required by some browsers)
  useEffect(() => {
    const resumeContextsOnUserGesture = async () => {
      try {
        if (ttsAudioContextRef.current && ttsAudioContextRef.current.state === 'suspended') {
          await ttsAudioContextRef.current.resume();
        }
      } catch {}
    };
    const events = ['click', 'touchstart', 'keydown'];
    events.forEach(ev => document.addEventListener(ev, resumeContextsOnUserGesture, { once: true, passive: true } as any));
    return () => {
      events.forEach(ev => document.removeEventListener(ev, resumeContextsOnUserGesture));
    };
  }, []);

  // Close voice menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showVoiceMenu) {
        const target = event.target as Element;
        if (!target.closest('.voice-menu-container')) {
          setShowVoiceMenu(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showVoiceMenu]);

  // Keep refs in sync with state for access within timers/callbacks
  useEffect(() => { isElevenLabsReadyRef.current = isElevenLabsReady; }, [isElevenLabsReady]);
  useEffect(() => { selectedVoiceRef.current = selectedVoice; }, [selectedVoice]);
  useEffect(() => { availableVoicesRef.current = availableVoices; }, [availableVoices]);
  useEffect(() => { isLoadingVoicesRef.current = isLoadingVoices; }, [isLoadingVoices]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[1002] flex items-center justify-center bg-black bg-opacity-50 animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div className="relative w-full max-w-3xl mx-4 h-[80vh] bg-white rounded-2xl shadow-2xl animate-chatbot-slide-up flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#004236] to-[#007E67] rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            </div>
            <h2 className="font-semibold text-lg text-white">
              Voice Assistant
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Voice Selection */}
            <div className="relative voice-menu-container">
              <button
                onClick={() => setShowVoiceMenu(!showVoiceMenu)}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white text-sm"
                title="Select Voice"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                </svg>
                <span className="hidden sm:inline">
                  {isLoadingVoices ? 'Loading...' : 
                   voiceLoadError ? 'Error' :
                   selectedVoice ? availableVoices.find(v => v.voice_id === selectedVoice)?.name?.split(' ')[0] || 'Voice' : 
                   availableVoices.length > 0 ? 'Select Voice' : 'No Voices'}
                </span>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              
              {/* Voice Menu */}
              {showVoiceMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-60 overflow-y-auto">
                  <div className="p-2">
                    <div className="text-xs text-gray-500 mb-2 px-2">
                      {isLoadingVoices ? 'Loading voices...' : 
                       voiceLoadError ? 'Error loading voices' : 
                       'Select Voice:'}
                    </div>
                    
                    {isLoadingVoices ? (
                      <div className="px-3 py-2 text-sm text-gray-500 text-center">
                        <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                        Loading ElevenLabs voices...
                      </div>
                    ) : voiceLoadError ? (
                      <div className="px-3 py-2 text-sm text-red-600">
                        <div className="font-medium">Failed to load voices</div>
                        <div className="text-xs text-red-500 mt-1">{voiceLoadError}</div>
                        <div className="text-xs text-gray-500 mt-2">
                          Check your API key in .env file
                        </div>
                      <button
                        onClick={() => {
                            setVoiceLoadError(null);
                            setIsLoadingVoices(true);
                            // Retry loading voices
                            elevenLabsService.getVoices().then(voices => {
                              setAvailableVoices(voices);
                              setIsElevenLabsReady(elevenLabsService.isReady());
                              setIsLoadingVoices(false);
                            }).catch(error => {
                              setVoiceLoadError(error.message);
                              setIsLoadingVoices(false);
                            });
                          }}
                          className="mt-2 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs rounded transition-colors"
                        >
                          Retry
                        </button>
                      </div>
                    ) : availableVoices.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-gray-500 text-center">
                        No voices available
                      </div>
                    ) : (
                      availableVoices.map((voice, index) => (
                        <button
                          key={voice.voice_id}
                          onClick={() => {
                            setSelectedVoice(voice.voice_id);
                          setShowVoiceMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedVoice === voice.voice_id
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        <div className="font-medium">{voice.name}</div>
                          <div className="text-xs text-gray-500">
                            {voice.labels?.language || 'Unknown'} 
                            {voice.labels?.gender && ` • ${voice.labels.gender}`}
                            {voice.labels?.age && ` • ${voice.labels.age}`}
                          </div>
                      </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Test Voice Button */}
            <button
              onClick={testVoice}
              disabled={isSpeaking}
              className={`px-3 py-1.5 rounded-lg transition-colors text-white text-sm ${
                isSpeaking 
                  ? 'bg-white/40 cursor-not-allowed' 
                  : 'bg-white/20 hover:bg-white/30'
              }`}
              title={isSpeaking ? "Speaking..." : "Test Voice"}
            >
              {isSpeaking ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>
            
            {/* Test Microphone Button */}
            <button
              onClick={testMicrophone}
              className="px-3 py-1.5 rounded-lg transition-colors text-white text-sm bg-white/20 hover:bg-white/30"
              title="Test Microphone"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            </button>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors text-2xl font-light p-1"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 flex flex-col justify-center">
          {/* Voice Visualizer */}
          <div className="flex flex-col items-center space-y-6">
            {/* Voice Activity Indicator */}
            <div className="relative">
              {/* Outer ring animation for ready/listening state (hidden when muted) */}
              {(!isMuted && (isContinuousListening || (!isRecording && !isProcessing && !isSpeaking))) && (
                <div className="absolute inset-0 rounded-full animate-spin">
                  <div className="w-full h-full rounded-full border-4 border-transparent border-t-[#004236] border-r-[#004236]"></div>
                </div>
              )}
              
              <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isRecording 
                  ? 'bg-red-500 scale-110' 
                  : isProcessing
                  ? 'bg-blue-500'
                  : 'bg-gray-400'
              }`} style={{
                background: (isContinuousListening || (!isRecording && !isProcessing && !isSpeaking)) ? 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)' : undefined
              }}>
                {isProcessing ? (
                  <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <div className="w-10 h-10 flex items-center justify-center">
                    <img 
                      src={vvIcon} 
                      alt="VistaView" 
                      className="w-full h-full object-contain"
                      onLoad={() => console.log('VistaView icon loaded successfully')}
                      onError={(e) => {
                        console.error('VistaView icon failed to load:', vvIcon, e);
                        // Show fallback text
                        e.currentTarget.style.display = 'none';
                        const fallback = document.createElement('div');
                        fallback.className = 'w-full h-full bg-white rounded-full flex items-center justify-center';
                        fallback.innerHTML = '<span class="text-xs font-bold" style="color: #004236;">VV</span>';
                        e.currentTarget.parentElement?.appendChild(fallback);
                      }}
                    />
                  </div>
                )}
              </div>
              
              {/* Audio Level Indicator */}
              {isRecording && (
                <div className="absolute inset-0 -m-2 rounded-full border-4 border-red-400 animate-pulse pointer-events-none"></div>
              )}
              
              {/* Ripple Effect */}
              {isRecording && (
                <div 
                  className="absolute inset-0 -m-4 rounded-full border-2 border-red-300 animate-ping pointer-events-none"
                  style={{ animationDuration: '1s' }}
                ></div>
              )}
            </div>

            {/* Status Text */}
            <div className="text-center">
              {isMuted && (
                <p className="text-[#004236] text-sm font-medium">Microphone is muted</p>
              )}
              {isProcessing && (
                <p className="text-[#004236] text-sm font-medium">Understanding your request...</p>
              )}
              {isRecording && (
                <div className="space-y-2">
                  <p className="text-[#004236] text-sm font-medium">I'm listening to you</p>
                  <p className="text-xs text-gray-500">Keep speaking, I'll stop when you're done</p>
                </div>
              )}
              {isContinuousListening && !isMuted && !isRecording && !isProcessing && (
                <div className="space-y-3">
                  <p className="text-[#004236] text-sm font-medium">
                    Ready to help you
                    {!isElevenLabsReady && (
                      <span className="text-yellow-600 text-xs ml-2">(TTS Loading...)</span>
                    )}
                  </p>
                  {!isElevenLabsReady && (
                    <p className="text-xs text-yellow-600">
                      ElevenLabs not ready. Check console for details.
                    </p>
                  )}
                  <p className="text-xs text-gray-500">Just start speaking naturally</p>
                  
                  {/* Voice Detection Animation */}
                  <div className="flex items-center justify-center space-x-1">
                    <div className="flex items-center space-x-1">
                      <div className="w-1 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#004236' }}></div>
                      <div className="w-1 h-3 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.2s' }}></div>
                      <div className="w-1 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.4s' }}></div>
                      <div className="w-1 h-4 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.6s' }}></div>
                      <div className="w-1 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.8s' }}></div>
                      <div className="w-1 h-3 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '1s' }}></div>
                      <div className="w-1 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '1.2s' }}></div>
                    </div>
                    <span className="text-xs ml-2" style={{ color: '#004236' }}>Listening...</span>
            </div>

                  {isCooldownActive() && (
                    <p className="text-xs text-orange-500">
                      Please wait {Math.round((cooldownDuration - (Date.now() - lastRecordingTimeRef.current)) / 1000)}s before speaking again
                    </p>
                  )}
              </div>
            )}
              {!isMuted && !isContinuousListening && !isRecording && !isProcessing && (
                <p className="text-[#004236] text-sm">Getting ready to listen...</p>
              )}
            </div>

            {/* Speaking Status */}
                    {isSpeaking && (
              <div className="w-full rounded-lg p-4" style={{ backgroundColor: 'rgba(0, 75, 61, 0.1)' }}>
                <div className="flex items-center justify-center gap-2">
                      <div className="flex items-center gap-1">
                        <div className="w-1 h-3 rounded animate-pulse" style={{ backgroundColor: '#004236' }}></div>
                        <div className="w-1 h-4 rounded animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.1s' }}></div>
                        <div className="w-1 h-2 rounded animate-pulse" style={{ backgroundColor: '#004236', animationDelay: '0.2s' }}></div>
                      </div>
                  <span className="text-sm font-medium" style={{ color: '#004236' }}>I'm responding to you</span>
                    <button
                    onClick={stopSpeaking}
                    className="transition-colors ml-2 hover:opacity-80"
                    style={{ color: '#004236' }}
                    title="Stop speaking"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M6 6h12v12H6z"/>
                        </svg>
                    </button>
                  </div>
              </div>
            )}

            {/* Instructions */}
            <div className="text-center text-sm" style={{ color: '#004236' }}>
              <p>Simply speak naturally - I'll hear you automatically and respond with voice</p>
            </div>
          </div>

        </div>

        {/* Bottom Buttons */}
        <div className="flex items-center justify-center gap-4 p-6 border-t border-gray-200">
          {/* Mute/Unmute Button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
              isMuted 
                ? 'bg-red-100 hover:bg-red-200' 
                : 'hover:opacity-80'
            }`}
            style={{
              backgroundColor: isMuted ? undefined : 'rgba(0, 75, 61, 0.2)'
            }}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                <path d="M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg className="w-6 h-6 text-green-800" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            )}
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-12 h-12 rounded-full bg-teal-100 hover:bg-teal-200 flex items-center justify-center transition-all duration-200"
            title="Close"
          >
            <svg className="w-6 h-6 text-teal-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceToVoiceModal;
