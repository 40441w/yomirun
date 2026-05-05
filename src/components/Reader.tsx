import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import { Save, Plus, X, Upload, Volume2, Square, Link as LinkIcon } from 'lucide-react';
import type { SavedItem, AnalysisResponse, TranslationLanguage, JLPTLevel, LLMSettings } from '../types';
import { analyzeText } from '../api/llm';
import ParagraphBlock from './ParagraphBlock';
import DetailPane from './DetailPane';

interface ReaderProps {
  text: string;
  onChangeText: (t: string) => void;
  translationLanguage: TranslationLanguage;
  visibleLevels: Record<JLPTLevel, boolean>;
  llmSettings: LLMSettings;
  isOnline: boolean;
  onSaveItem: (item: SavedItem) => void;
}

export default function Reader({ text, onChangeText, translationLanguage, visibleLevels, llmSettings, isOnline, onSaveItem }: ReaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);
  const [analyses, setAnalyses] = useState<Record<number, AnalysisResponse>>({});
  const [loadingIndexes, setLoadingIndexes] = useState<Record<number, boolean>>({});
  const [selectedParagraph, setSelectedParagraph] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // States for URL import
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);

  useEffect(() => {
    if (selectedParagraph !== null && window.innerWidth < 768) {
      setTimeout(() => {
        const el = document.getElementById(`paragraph-${selectedParagraph}`);
        const container = scrollContainerRef.current;
        if (el && container) {
          const rect = el.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const offset = rect.top - containerRect.top + container.scrollTop - 20;
          container.scrollTo({ top: offset, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [selectedParagraph]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Only handle TXT files
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onChangeText(event.target.result as string);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUrlImport = async () => {
    if (!urlInput.trim()) return;
    if (!isOnline) {
      alert("You are offline. Cannot fetch web content without internet connection.");
      return;
    }

    setIsLoadingUrl(true);
    try {
      // Use a CORS proxy or backend endpoint to fetch the URL
      const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(urlInput)}`);
      const data = await response.json();

      if (!data.contents) {
        throw new Error('Failed to fetch content');
      }

      // Parse HTML and extract text
      const parser = new DOMParser();
      const doc = parser.parseFromString(data.contents, 'text/html');

      // Remove script, style, and other non-content elements
      const elementsToRemove = doc.querySelectorAll('script, style, nav, header, footer, aside, iframe');
      elementsToRemove.forEach(el => el.remove());

      // Try to find main content area
      const mainContent = doc.querySelector('main, article, .content, .article, #content, #article') || doc.body;

      // Extract text from paragraphs
      const paragraphs = Array.from(mainContent.querySelectorAll('p, h1, h2, h3, h4, h5, h6'));
      const extractedText = paragraphs
        .map(p => p.textContent?.trim())
        .filter(t => t && t.length > 0)
        .join('\n\n');

      if (extractedText.length < 10) {
        throw new Error('Could not extract meaningful text from the page');
      }

      onChangeText(extractedText);
      setShowUrlInput(false);
      setUrlInput('');
    } catch (error) {
      console.error('URL import error:', error);
      alert(`Failed to import from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoadingUrl(false);
    }
  };

  // Clear analysis results when the text changes
  useEffect(() => {
    setAnalyses({});
    setSelectedParagraph(null);
  }, [text, translationLanguage]);

  const rawParagraphs = text.split('\n').filter(p => p.trim() !== '');
  const paragraphs: string[] = [];
  rawParagraphs.forEach(p => {
    if (p.length > 200) {
      const sentences = p.match(/[^。！？]*[。！？]?/g) || [];
      let currentStr = '';
      sentences.forEach(s => {
        if (!s) return;
        if (currentStr.length + s.length > 200 && currentStr.length > 0) {
          paragraphs.push(currentStr);
          currentStr = s;
        } else {
          currentStr += s;
        }
      });
      if (currentStr) paragraphs.push(currentStr);
    } else {
      paragraphs.push(p);
    }
  });

  const handleAnalyze = async (index: number) => {
    if (!isOnline) {
      alert("You are offline. Cannot analyze text without internet connection.");
      return;
    }
    setLoadingIndexes(prev => ({ ...prev, [index]: true }));
    try {
      const pText = paragraphs[index];
      const result = await analyzeText(pText, translationLanguage, llmSettings);
      setAnalyses(prev => ({ ...prev, [index]: result }));
      setSelectedParagraph(index);
    } catch (e) {
      const errMessage = e instanceof Error ? e.message : "Unknown error";
      console.error(e);
      alert(`Failed to analyze text. Please check your API settings.\n\nError: ${errMessage}`);
    } finally {
      setLoadingIndexes(prev => ({ ...prev, [index]: false }));
    }
  };

  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    const handleEnd = () => setIsReading(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('end', handleEnd);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener('end', handleEnd);
      }
    };
  }, []);

  const handleSaveText = () => {
    onChangeText(editText);
    setIsEditing(false);
    // Clear old analyses
    setAnalyses({});
    setSelectedParagraph(null);
  };
  
  const handleTTS = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.onend = () => setIsReading(false);
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
    } else {
      alert("Text-to-Speech is not supported in this browser.");
    }
  };

  const handleStopTTS = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsReading(false);
    }
  };

  return (
    <div className="h-full flex relative">
      <div
        ref={scrollContainerRef}
        className={`flex-1 overflow-auto p-4 md:p-8 lg:p-12 transition-all duration-300 ${selectedParagraph !== null ? 'pb-[50vh] md:pb-12 md:mr-80 lg:mr-96' : 'pb-12'}`}
        style={{ overscrollBehavior: 'contain' }}
      >
        <div className="max-w-3xl mx-auto h-full flex flex-col">
          {/* Controls */}
          <div className="flex justify-between items-center mb-6 md:mb-8 shrink-0">
            <h2 className="text-xl md:text-2xl font-serif text-[#2c2825] tracking-wide font-bold">
              Reading Material
            </h2>
            {!isEditing ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={isReading ? handleStopTTS : handleTTS}
                  title={isReading ? "Stop reading" : "Read aloud (Text-to-Speech)"}
                  className={`flex items-center justify-center w-8 h-8 md:w-9 md:h-9 border shadow-sm rounded-lg transition-colors ${
                    isReading
                      ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
                      : "bg-[#fdfbf7] border-[#e8dfc8] text-[#5a5043] hover:bg-[#f2ebd9]"
                  }`}
                >
                  {isReading ? <Square className="w-4 h-4 md:w-5 md:h-[18px] fill-current" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
                <input type="file" ref={fileInputRef} accept=".txt" className="hidden" onChange={handleFileUpload} />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-[#fdfbf7] border border-[#e8dfc8] shadow-sm rounded-lg text-sm font-bold text-[#5a5043] hover:bg-[#f2ebd9] transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">Import TXT</span>
                </button>
                <button
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-[#fdfbf7] border border-[#e8dfc8] shadow-sm rounded-lg text-sm font-bold text-[#5a5043] hover:bg-[#f2ebd9] transition-colors"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Import URL</span>
                </button>
                <button
                  onClick={() => {
                    setEditText(text);
                    setIsEditing(true);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-[#fdfbf7] border border-[#e8dfc8] shadow-sm rounded-lg text-sm font-bold text-[#5a5043] hover:bg-[#f2ebd9] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Edit Text</span>
                  <span className="sm:hidden">Edit</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f2ebd9] rounded-lg text-sm font-bold text-[#5a5043] hover:bg-[#e8dfc8] transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button 
                  onClick={handleSaveText}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white rounded-lg text-sm font-bold hover:bg-emerald-800 transition-colors shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              </div>
            )}
          </div>

          {/* URL Input */}
          {showUrlInput && (
            <div className="mb-4 p-4 bg-[#fdfbf7] border border-[#e8dfc8] rounded-lg">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Enter article URL (e.g., https://example.com/article)"
                  className="flex-1 px-3 py-2 border border-[#e8dfc8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8c7f6b] text-sm"
                  disabled={isLoadingUrl}
                />
                <button
                  onClick={handleUrlImport}
                  disabled={isLoadingUrl || !urlInput.trim()}
                  className="px-4 py-2 bg-[#8c7f6b] text-white rounded-lg text-sm font-bold hover:bg-[#6d5f4f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoadingUrl ? 'Loading...' : 'Import'}
                </button>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 bg-[#faf6ee] md:rounded-r-2xl md:rounded-l-sm rounded-lg shadow-sm md:shadow-[8px_8px_20px_rgba(0,0,0,0.02),-1px_0_4px_rgba(0,0,0,0.03)] border md:border-y md:border-r border-[#e8dfc8] border-l-4 md:border-l-[12px] border-l-[#d2c2a0] p-6 md:p-8 lg:p-14 mb-12">
            {isEditing ? (
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full h-full min-h-[500px] resize-none focus:outline-none bg-transparent text-base md:text-lg leading-loose text-[#4a4238] font-sans"
                placeholder="Paste Japanese text here..."
              />
            ) : (
              <div className="space-y-6 text-lg md:text-xl leading-[2.5] tracking-wide text-[#2c2825] font-serif" style={{writingMode: "horizontal-tb"}}>
                {paragraphs.map((p, i) => (
                  <div key={i} id={`paragraph-${i}`}>
                    <ParagraphBlock
                      text={p}
                      analysis={analyses[i]}
                      isLoading={loadingIndexes[i]}
                      isActive={selectedParagraph === i}
                      visibleLevels={visibleLevels}
                      onAnalyze={() => handleAnalyze(i)}
                      onClick={() => setSelectedParagraph(i)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Pane */}
      <DetailPane 
        analysis={selectedParagraph !== null ? analyses[selectedParagraph] : undefined}
        visibleLevels={visibleLevels}
        onClose={() => setSelectedParagraph(null)}
        onSaveItem={onSaveItem}
      />
    </div>
  );
}
