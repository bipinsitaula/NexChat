import { useState, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { useChatStore } from './store/chatStore';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { ContactsPage } from './pages/ContactsPage';
import { ProfilePage } from './pages/ProfilePage';
import { Sidebar } from './components/Sidebar';
import { ToastContainer, useToast } from './components/Toast';
import { MobileNav } from './components/MobileNav';
import { WelcomeBanner } from './components/WelcomeBanner';
import { LoadingSplash } from './components/LoadingSplash';
import type { View } from './types';

export default function App() {
  const { currentUser, isAuthenticated, isInitialized, initialize } = useAuthStore();
  const { initialize: initializeChat, cleanup: cleanupChat, setActiveContact } = useChatStore();
  const [activeView, setActiveView] = useState<View>('chat');
  const [chatTargetId, setChatTargetId] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const { toasts, addToast, dismiss } = useToast();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Reset to chat view and load chat data on login
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      setActiveView('chat');
      void initializeChat(currentUser.id);
    } else if (isInitialized) {
      cleanupChat();
    }
  }, [cleanupChat, currentUser, initializeChat, isAuthenticated, isInitialized]);

  const handleStartChatFromContacts = (contactId: string) => {
    setChatTargetId(contactId);
    setActiveContact(contactId);
    setActiveView('chat');
    // Clear target after setting
    setTimeout(() => setChatTargetId(null), 100);
  };

  if (showSplash || !isInitialized) {
    return <LoadingSplash onDone={() => setShowSplash(false)} />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage onSuccess={() => {}} />
        <ToastContainer toasts={toasts} onDismiss={dismiss} />
      </>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-[#0a0a0f]">
      {/* Sidebar navigation */}
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      {/* Main content area */}
      <main className="flex-1 flex overflow-hidden">
        {activeView === 'chat' && (
          <ChatPage initialContactId={chatTargetId} />
        )}
        {activeView === 'contacts' && (
          <ContactsPage
            onStartChat={handleStartChatFromContacts}
            addToast={addToast}
          />
        )}
        {activeView === 'profile' && (
          <ProfilePage addToast={addToast} />
        )}
      </main>

      {/* Welcome banner */}
      <WelcomeBanner />

      {/* Mobile bottom nav */}
      <MobileNav activeView={activeView} onViewChange={setActiveView} />

      {/* Global toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
