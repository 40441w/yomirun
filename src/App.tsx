import { useState, useEffect } from 'react';
import { BookOpen, Settings, LayoutPanelLeft, WifiOff } from 'lucide-react';
import type { SavedItem, TranslationLanguage, JLPTLevel, LLMSettings } from './types';
import Sidebar from './components/Sidebar';
import Reader from './components/Reader';
import SettingsModal from './components/SettingsModal';
import { useLocalStorage } from './hooks/useLocalStorage';

const DEFAULT_REZERO_TEXT = `突如として異世界へと召喚されてしまった少年、菜月昴。
頼れるものなど何一つない異世界で、無力な少年が手にした唯一の力……それは死して時間を巻き戻す『死に戻り』の力だった。
大切な人たちを守るため、そして確かにあったかけがえのない時間を取り戻すため、少年は絶望に抗い、過酷な運命に立ち向かっていく。`;

export default function App() {
  const [translationLanguage, setTranslationLanguage] = useLocalStorage<TranslationLanguage>('yomirun_lang', 'Chinese (Simplified)');
  const [savedItems, setSavedItems] = useLocalStorage<SavedItem[]>('yomirun_saved', []);
  const [text, setText] = useLocalStorage<string>('yomirun_text', DEFAULT_REZERO_TEXT);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [llmSettings, setLlmSettings] = useLocalStorage<LLMSettings>('yomirun_llm_settings', {
    provider: 'gemini',
    apiKey: '',
    baseURL: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini'
  });
  const [visibleLevels, setVisibleLevels] = useLocalStorage<Record<JLPTLevel, boolean>>('yomirun_levels', {
    N5: true,
    N4: true,
    N3: true,
    N2: true,
    N1: true,
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleLevel = (level: JLPTLevel) => {
    setVisibleLevels(prev => ({ ...prev, [level]: !prev[level] }));
  };

  return (
    <div className="flex h-screen bg-[#fdfaf6] text-slate-900 font-sans relative overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen}
        translationLanguage={translationLanguage}
        onLanguageChange={setTranslationLanguage}
        visibleLevels={visibleLevels}
        onToggleLevel={toggleLevel}
        savedItems={savedItems}
        onImportItems={(items) => {
          // Merge avoiding dupes by id
          const newItems = items.filter(item => !savedItems.some(i => i.id === item.id));
          setSavedItems(prev => [...prev, ...newItems]);
        }}
        onCloseMobile={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full">
        {/* Header */}
        <header className="h-16 border-b border-[#e8dfc8] bg-[#fdfbf7] flex items-center px-4 justify-between shrink-0 shadow-sm z-10 transition-colors">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-[#f2ebd9] rounded-md transition-colors"
            >
              <LayoutPanelLeft className="w-5 h-5 text-[#8c7f6b]" />
            </button>
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-700" />
              <h1 className="font-bold text-lg tracking-tight text-[#4a4238] font-serif">Yomirun</h1>
            </div>
            
            {!isOnline && (
              <div className="hidden sm:flex items-center gap-1.5 ml-4 px-2 py-1 bg-red-50 text-red-600 rounded text-xs font-semibold border border-red-200 shadow-sm">
                <WifiOff className="w-3 h-3" />
                Offline
              </div>
            )}
          </div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 hover:bg-[#f2ebd9] rounded-md transition-colors text-[#8c7f6b]"
          >
            <Settings className="w-5 h-5" />
          </button>
        </header>

        {/* Offline Banner for Mobile */}
        {!isOnline && (
          <div className="sm:hidden bg-red-50 text-red-600 text-xs font-semibold py-2.5 px-4 flex items-center justify-center gap-2 border-b border-red-200 shrink-0">
            <WifiOff className="w-3.5 h-3.5" />
            You are offline. Features may be limited.
          </div>
        )}

        {/* Reader Area */}
        <main className="flex-1 overflow-hidden relative">
          <Reader 
            text={text} 
            onChangeText={setText} 
            translationLanguage={translationLanguage}
            visibleLevels={visibleLevels}
            llmSettings={llmSettings}
            isOnline={isOnline}
            onSaveItem={(item) => setSavedItems(prev => [...prev, item])}
          />
        </main>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={llmSettings}
        onSettingsChange={setLlmSettings}
      />
    </div>
  );
}
