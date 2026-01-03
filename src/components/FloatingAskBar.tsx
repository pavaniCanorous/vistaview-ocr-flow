import React from 'react';
import { useFloatingAskBar } from '../contexts/FloatingAskBarContext';
import { useChatbot } from '../contexts/ChatbotContext';
import attachIcon from '../assets/images/v3.2/attach-circle.png';
import micIcon from '../assets/images/v3.2/mic-icon.png';
import sendIcon from '../assets/images/v3.2/sent-icon.png';

const isSpeechSupported = typeof window !== 'undefined' && ((window as any).webkitSpeechRecognition || (window as any).SpeechRecognition);

type UploadedFile = {
	file: File;
	previewUrl?: string;
};

const FloatingAskBar: React.FC = () => {
	const { isVisible } = useFloatingAskBar();
	const { openChatbot, isOpen: isChatbotOpen } = useChatbot();
	const [message, setMessage] = React.useState<string>('');
	const [isListening, setIsListening] = React.useState<boolean>(false);
	const [isTyping, setIsTyping] = React.useState<boolean>(false);
	const [uploadedFile, setUploadedFile] = React.useState<UploadedFile | null>(null);
	const fileInputRef = React.useRef<HTMLInputElement | null>(null);
	const recognitionRef = React.useRef<any>(null);

	React.useEffect(() => {
		if (!isSpeechSupported) {
			console.log('Speech recognition not supported');
			return;
		}
		
		const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
		const recog = new SpeechRecognition();
		
		// Configure for better reliability
		recog.continuous = false;
		recog.interimResults = true;
		recog.lang = 'en-US';
		recog.maxAlternatives = 1;
		
		recog.onstart = () => {
			console.log('Speech recognition started');
			setIsListening(true);
		};
		
		recog.onresult = (event: any) => {
			console.log('Speech recognition result event:', event);
			
			let finalTranscript = '';
			let interimTranscript = '';
			
			for (let i = event.resultIndex; i < event.results.length; i++) {
				const transcript = event.results[i][0].transcript;
				console.log(`Result ${i}:`, { transcript, isFinal: event.results[i].isFinal });
				
				if (event.results[i].isFinal) {
					finalTranscript += transcript;
				} else {
					interimTranscript += transcript;
				}
			}
			
			console.log('Processed transcripts:', { finalTranscript, interimTranscript });
			
			// Update the message with both final and interim results
			if (finalTranscript || interimTranscript) {
				setMessage(prev => {
					const newMessage = prev + (finalTranscript || interimTranscript);
					console.log('Updating message from', prev, 'to', newMessage);
					return newMessage;
				});
			}
		};
		
		recog.onerror = (event: any) => {
			console.error('Speech recognition error:', event.error);
			setIsListening(false);
			
			// Handle specific error types
			switch (event.error) {
				case 'network':
					console.log('Network error - speech recognition requires internet connection');
					alert('Speech recognition requires an internet connection. Please check your network and try again.');
					break;
				case 'not-allowed':
					console.log('Microphone permission denied');
					alert('Microphone permission is required for speech recognition. Please allow microphone access and try again.');
					break;
				case 'no-speech':
					console.log('No speech detected');
					// Don't show alert for this, just stop listening
					break;
				case 'aborted':
					console.log('Speech recognition aborted');
					break;
				default:
					console.log('Unknown speech recognition error:', event.error);
			}
		};
		
		recog.onend = () => {
			console.log('Speech recognition ended');
			setIsListening(false);
		};
		
		recognitionRef.current = recog;
	}, []);

	const handleMicClick = () => {
		if (!isSpeechSupported) {
			alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
			return;
		}
		
		if (isListening) {
			recognitionRef.current?.stop?.();
			setIsListening(false);
		} else {
			try {
				setIsListening(true);
				recognitionRef.current?.start?.();
			} catch (error) {
				console.error('Error starting speech recognition:', error);
				setIsListening(false);
				alert('Failed to start speech recognition. Please try again.');
			}
		}
	};

	const handleAttachClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
		setUploadedFile({ file, previewUrl });
	};

	const handleSubmit = (e?: React.FormEvent) => {
		e?.preventDefault?.();
		const payload = { message: message.trim(), file: uploadedFile?.file };
		if (!payload.message && !payload.file) return;
		
		// Set typing state
		setIsTyping(true);
		
		// Open chatbot modal with the message
		openChatbot(payload.message);
		
		// Clear the input
		setMessage('');
		setUploadedFile(null);
		
		// Reset typing state after a short delay
		setTimeout(() => {
			setIsTyping(false);
		}, 1000);
	};

	if (!isVisible || isChatbotOpen) return null;

	return (
		<div className="fixed inset-x-0 mx-auto bottom-6 z-[1000] w-[90%] md:w-[720px] max-w-[92vw] animate-askbar-slide-up">
			<form onSubmit={handleSubmit} className="gold-gradient-frame floating-askbar-elevation">
				<div 
					className="flex items-center gap-2 rounded-[14px] bg-white/95 px-3 py-1 md:px-4 md:py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] cursor-pointer"
					onClick={() => openChatbot('')}
				>
					<button 
						type="button" 
						onClick={(e) => {
							e.stopPropagation();
							handleAttachClick();
						}} 
						className="rounded-full hover:bg-gray-100 transition"
					>
						<img src={attachIcon} alt="attach" className="w-6 h-6 md:w-7 md:h-7" />
					</button>

					<div className="flex-1 relative">
						<input
							value={message}
							onChange={e => setMessage(e.target.value)}
							onFocus={() => {
								// Open chatbot immediately when user focuses on input
								openChatbot(message);
							}}
							onClick={(e) => {
								e.stopPropagation();
								// Open chatbot immediately when user clicks on input
								openChatbot(message);
							}}
							className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400 text-sm md:text-base"
							placeholder={isListening ? "Listening..." : "Ask anything..."}
						/>
						{isListening && (
							<div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
								<div className="w-1 h-1 bg-green-500 rounded-full animate-bounce"></div>
								<div className="w-1 h-1 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
								<div className="w-1 h-1 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
							</div>
						)}
					</div>

					<div className="relative">
						<button 
							type="button" 
							onClick={(e) => {
								e.stopPropagation();
								handleMicClick();
							}} 
							className={`relative z-10 rounded-full transition-all duration-300 flex items-center justify-center w-8 h-8 md:w-7 md:h-7 ${
								isListening 
									? 'mic-active' 
									: 'hover:bg-gray-100'
							}`}
						>
							<img 
								src={micIcon} 
								alt="mic" 
								className={`w-5 h-5 md:w-4 md:h-4 transition-all duration-300 ${
									isListening ? 'scale-110' : 'scale-100'
								}`} 
							/>
						</button>
						{isListening && (
							<>
								<span className="absolute inset-0 -m-1 rounded-full mic-pulse-bg" />
								<span className="absolute inset-0 -m-2 rounded-full mic-ripple" />
							</>
						)}
					</div>

					<button 
						type={isTyping ? "button" : "submit"}
						onClick={(e) => {
							e.stopPropagation();
							if (isTyping) {
								setIsTyping(false);
							}
						}}
						className={`p-1 rounded-full transition ${
							isTyping 
								? 'bg-red-100 hover:bg-red-200 cursor-pointer' 
								: 'hover:bg-gray-100'
						}`}
					>
						{isTyping ? (
							<div className="w-7 h-7 md:w-7 md:h-7 flex items-center justify-center">
								<svg className="w-4 h-4 md:w-5 md:h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
									<path d="M6 6h12v12H6z"/>
								</svg>
							</div>
						) : (
							<img src={sendIcon} alt="send" className="w-7 h-7 md:w-7 md:h-7" />
						)}
					</button>
				</div>
			</form>

			<input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />

			{uploadedFile?.previewUrl && (
				<div className="mt-2 ml-1 text-xs text-gray-600 flex items-center gap-2">
					<span className="inline-flex items-center gap-2 px-2 py-1 bg-white/90 rounded shadow-sm border border-gray-200">
						{uploadedFile.previewUrl ? (
							<img src={uploadedFile.previewUrl} alt={uploadedFile.file.name} className="w-6 h-6 object-cover rounded" />
						) : null}
						<span className="max-w-[200px] truncate">{uploadedFile.file.name}</span>
						<button onClick={() => setUploadedFile(null)} type="button" className="text-gray-500 hover:text-gray-700">×</button>
					</span>
				</div>
			)}
		</div>
	);
};

export default FloatingAskBar; 