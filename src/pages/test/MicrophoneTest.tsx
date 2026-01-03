import React, { useState, useEffect } from 'react';
import { MicVAD } from '@ricky0123/vad-web';

const MicrophoneTest: React.FC = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState('Initializing...');
  const [error, setError] = useState<string | null>(null);
  const [vad, setVad] = useState<MicVAD | null>(null);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    let vadInstance: MicVAD | undefined;

    const initializeVAD = async () => {
      try {
        setStatus('Requesting microphone permission...');
        
        // Request mic permission first
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } as any,
        });
        
        setStatus('Microphone permission granted, initializing VAD...');
        console.log('Microphone stream obtained:', stream);

        vadInstance = await MicVAD.new({
          onSpeechStart: () => {
            console.log('Speech started');
            setIsSpeaking(true);
            setStatus('Speaking...');
          },
          onSpeechEnd: (audio: Float32Array) => {
            console.log('Speech ended, audio length:', audio.length);
            setIsSpeaking(false);
            setStatus('Not speaking');
          },
          onnxWASMBasePath: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/',
          baseAssetPath: '/',
          startOnLoad: true,
          minSpeechMs: 200,
          positiveSpeechThreshold: 0.6,
          negativeSpeechThreshold: 0.4,
          getStream: async () => {
            return await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              } as any,
            });
          },
          pauseStream: async (stream: MediaStream) => {
            stream.getAudioTracks().forEach(t => t.enabled = false);
          },
          resumeStream: async (stream: MediaStream) => {
            stream.getAudioTracks().forEach(t => t.enabled = true);
            return stream;
          },
        });

        setVad(vadInstance);
        await vadInstance.start();
        setIsListening(true);
        setStatus('Ready! Speak now 🎤');
        setError(null);
      } catch (err: any) {
        const message = err?.message ?? 'Unknown error';
        setError(message);
        setStatus('Error initializing VAD');
        console.error('VAD initialization error:', err);
      }
    };

    initializeVAD();

    return () => {
      if (vadInstance) {
        try {
          vadInstance.pause();
          vadInstance.destroy();
        } catch (e) {
          console.error('Error cleaning up VAD:', e);
        }
      }
    };
  }, []);

  const toggleListening = async () => {
    if (!vad) return;
    
    try {
      if (isListening) {
        await vad.pause();
        setIsListening(false);
        setStatus('Paused');
      } else {
        await vad.start();
        setIsListening(true);
        setStatus('Listening...');
      }
    } catch (error) {
      console.error('Error toggling VAD:', error);
      setError('Error toggling VAD');
    }
  };

  const testMicrophone = async () => {
    try {
      setStatus('Testing microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } as any
      });
      
      console.log('✅ Microphone test successful');
      console.log('Audio tracks:', stream.getAudioTracks().length);
      stream.getTracks().forEach(track => {
        console.log('Track settings:', track.getSettings());
        track.stop();
      });
      
      setStatus('Microphone test successful!');
      setError(null);
    } catch (error) {
      console.error('❌ Microphone test failed:', error);
      setError(`Microphone test failed: ${error}`);
      setStatus('Microphone test failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-8">🎧 Microphone & VAD Test</h1>
        
        <div className="space-y-6">
          {/* Status Display */}
          <div className="text-center">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
              isSpeaking ? 'bg-red-500' : isListening ? 'bg-green-500' : 'bg-gray-400'
            }`}>
              {isSpeaking ? (
                <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>
              )}
            </div>
            
            <p className="text-2xl font-bold mb-2">
              {isSpeaking ? '🟢 Speaking' : isListening ? '🟡 Listening' : '🔴 Not Active'}
            </p>
            <p className="text-lg text-gray-600">{status}</p>
            {error && <p className="text-red-600 mt-2">Error: {error}</p>}
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={testMicrophone}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Test Microphone
            </button>
            
            <button
              onClick={toggleListening}
              disabled={!vad}
              className={`px-6 py-3 rounded-lg transition-colors ${
                vad 
                  ? isListening 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              {isListening ? 'Stop Listening' : 'Start Listening'}
            </button>
          </div>

          {/* Instructions */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold mb-3">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>1. Click "Test Microphone" to check if your browser can access the microphone</li>
              <li>2. Click "Start Listening" to begin voice activity detection</li>
              <li>3. Speak into your microphone - the indicator should turn red when you're speaking</li>
              <li>4. Check the browser console for detailed debug information</li>
            </ul>
          </div>

          {/* Debug Info */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold mb-3">Debug Information:</h3>
            <div className="text-sm text-gray-700 space-y-1">
              <p><strong>VAD Instance:</strong> {vad ? '✅ Created' : '❌ Not created'}</p>
              <p><strong>Listening:</strong> {isListening ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Speaking:</strong> {isSpeaking ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Browser Support:</strong> {navigator.mediaDevices ? '✅ Yes' : '❌ No'}</p>
              <p><strong>getUserMedia:</strong> {navigator.mediaDevices?.getUserMedia ? '✅ Yes' : '❌ No'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MicrophoneTest;
