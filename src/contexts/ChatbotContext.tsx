import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

interface ChatbotContextValue {
  isOpen: boolean;
  isPanelOpen: boolean;
  initialMessage: string;
  isVoiceModalOpen: boolean;
  openChatbot: (message?: string) => void;
  closeChatbot: () => void;
  toggleChatbot: () => void;
  openChatbotPanel: (message?: string) => void;
  closeChatbotPanel: () => void;
  openChatbotModal: (message?: string) => void;
  openVoiceModal: () => void;
  closeVoiceModal: () => void;
}

const ChatbotContext = createContext<ChatbotContextValue | undefined>(undefined);

export const ChatbotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [initialMessage, setInitialMessage] = useState<string>('');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);

  const openChatbot = useCallback((message: string = '') => {
    setInitialMessage(message);
    setIsOpen(true);
  }, []);

  const closeChatbot = useCallback(() => {
    setIsOpen(false);
    setInitialMessage('');
  }, []);

  const toggleChatbot = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const openChatbotPanel = useCallback((message: string = '') => {
    setInitialMessage(message);
    setIsPanelOpen(true);
  }, []);

  const closeChatbotPanel = useCallback(() => {
    setIsPanelOpen(false);
    setInitialMessage('');
  }, []);

  const openChatbotModal = useCallback((message: string = '') => {
    setInitialMessage(message);
    setIsPanelOpen(false);
    setIsOpen(true);
  }, []);

  const openVoiceModal = useCallback(() => {
    setIsVoiceModalOpen(true);
  }, []);

  const closeVoiceModal = useCallback(() => {
    setIsVoiceModalOpen(false);
  }, []);

  const value = useMemo(() => ({
    isOpen,
    isPanelOpen,
    initialMessage,
    isVoiceModalOpen,
    openChatbot,
    closeChatbot,
    toggleChatbot,
    openChatbotPanel,
    closeChatbotPanel,
    openChatbotModal,
    openVoiceModal,
    closeVoiceModal
  }), [isOpen, isPanelOpen, initialMessage, isVoiceModalOpen, openChatbot, closeChatbot, toggleChatbot, openChatbotPanel, closeChatbotPanel, openChatbotModal, openVoiceModal, closeVoiceModal]);

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
};

export function useChatbot() {
  const context = useContext(ChatbotContext);
  if (!context) {
    throw new Error('useChatbot must be used within a ChatbotProvider');
  }
  return context;
}
