import React, { useEffect, useState } from 'react';
import { MicVAD } from '@ricky0123/vad-web';

function VADDemo() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState('Initializing...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vad: MicVAD | undefined;

    const initializeVAD = async () => {
      try {
        // Request mic permission first
        await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } as any,
        });

        vad = await MicVAD.new({
          onSpeechStart: () => {
            // Speech started
            setIsSpeaking(true);
            setStatus('Speaking...');
          },
          onSpeechEnd: () => {
            // Speech ended
            setIsSpeaking(false);
            setStatus('Not speaking');
          },
          onnxWASMBasePath:
            'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/',
          baseAssetPath: '/',
          startOnLoad: true,
          getStream: async () =>
            await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              } as any,
            }),
          pauseStream: async (stream: MediaStream) => {
            stream.getTracks().forEach(t => t.enabled = false);
          },
          resumeStream: async (stream: MediaStream) => {
            stream.getTracks().forEach(t => t.enabled = true);
            return stream;
          },
          minSpeechMs: 200,
          positiveSpeechThreshold: 0.6,
          negativeSpeechThreshold: 0.4,
        });

        await vad.start();
        setStatus('Ready! Speak now 🎤');
      } catch (err: any) {
        // Failed to initialize VAD
        const message = err?.message ?? 'Unknown error';
        setError(message);
        setStatus('Error initializing VAD');
      }
    };

    initializeVAD();

    return () => {
      if (vad) vad.pause();
    };
  }, []);

  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial' }}>
      <h1>🎧 Voice Activity Detection</h1>
      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
        {isSpeaking ? '🟢 Speaking' : '🔴 Not speaking'}
      </p>
      <p>{status}</p>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}

export default VADDemo;


