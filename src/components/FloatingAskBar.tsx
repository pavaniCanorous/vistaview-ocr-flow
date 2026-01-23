import React from 'react';
import { useFloatingAskBar } from '../contexts/FloatingAskBarContext';
import { useChatbot } from '../contexts/ChatbotContext';
import askAnythingIcon from '../assets/images/v3.2/ask_anything.png';


const FloatingAskBar: React.FC = () => {
	const { isVisible } = useFloatingAskBar();
	const { openChatbotPanel, isPanelOpen, isOpen: isChatbotOpen } = useChatbot();


	const handleClick = () => {
		// Directly open chatbot panel (right-side)
		openChatbotPanel('');
	};

	if (!isVisible || isChatbotOpen || isPanelOpen) return null;

	return (
		<div className="fixed right-6 bottom-6 z-[1000] animate-askbar-slide-up">
			<div className="relative" onClick={handleClick}>
				{/* Entire component with gold gradient */}
				<div 
					className="flex items-center gap-2.5 cursor-pointer px-3 py-2.5"
					style={{
						background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
						borderRadius: '36px',
						boxShadow: `
							0 6px 20px rgba(144, 94, 38, 0.6),
							inset 0 3px 8px rgba(255, 255, 255, 0.5),
							inset 0 -3px 8px rgba(0, 0, 0, 0.5),
							0 1px 2px rgba(245, 236, 155, 0.4)
						`,
						filter: 'brightness(1.05)',
						minWidth: '200px',
						maxWidth: '240px',
					}}
				>
					{/* Icon - fully visible */}
					<div className="relative flex-shrink-0">
						<img 
							src={askAnythingIcon} 
							alt="Ask anything" 
							className="w-8 h-8 object-contain"
						/>
					</div>

					{/* Text label - dark teal text */}
					<div className="flex-1 min-w-0">
						<span 
							className="text-sm md:text-base font-normal whitespace-nowrap"
							style={{
								color: 'rgba(2, 110, 90, 1)',
							}}
						>
							Ask anything...
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default FloatingAskBar; 