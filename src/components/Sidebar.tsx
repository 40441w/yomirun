import { motion, AnimatePresence } from 'motion/react';
import { BookMarked, Brain, Globe, X, Eye, EyeOff } from 'lucide-react';
import type { SavedItem, TranslationLanguage, JLPTLevel } from '../types';
import { jlptColors } from '../colors';

interface SidebarProps {
  isOpen: boolean;
  translationLanguage: TranslationLanguage;
  onLanguageChange: (lang: TranslationLanguage) => void;
  visibleLevels: Record<JLPTLevel, boolean>;
  onToggleLevel: (level: JLPTLevel) => void;
  savedItems: SavedItem[];
  onImportItems: (items: SavedItem[]) => void;
  onCloseMobile: () => void;
}

const languages: TranslationLanguage[] = ['Chinese (Simplified)', 'Chinese (Traditional)', 'English', 'Korean', 'Spanish', 'Japanese'];
const levels: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export default function Sidebar({ isOpen, translationLanguage, onLanguageChange, visibleLevels, onToggleLevel, savedItems, onImportItems, onCloseMobile }: SidebarProps) {
  const vocabCount = savedItems.filter(i => i.type === 'vocabulary').length;
  const grammarCount = savedItems.filter(i => i.type === 'grammar').length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="absolute md:relative z-40 md:z-auto h-full border-r border-[#e8dfc8] bg-[#fdfbf7] flex flex-col overflow-hidden shrink-0 shadow-2xl md:shadow-none"
        >
          <div className="p-6 w-[280px] h-full overflow-y-auto">
            <div className="flex items-center justify-between mb-6 md:hidden">
              <h2 className="text-sm font-bold text-slate-800">Menu</h2>
              <button onClick={onCloseMobile} className="p-1 text-slate-500 hover:bg-[#efe6d5] rounded-md">
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xs font-semibold text-[#8c7f6b] uppercase tracking-wider mb-4 border-b border-[#e8dfc8] pb-2">
              Learning Settings
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-2">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  Translation Language
                </label>
                <select 
                  value={translationLanguage}
                  onChange={(e) => onLanguageChange(e.target.value as TranslationLanguage)}
                  className="w-full bg-[#f2ebd9] border-none text-sm text-[#4a4238] rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                >
                  {languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-3">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  Vocabulary Highlights
                </label>
                <div className="space-y-2">
                  {levels.map(level => (
                    <div 
                      key={level} 
                      onClick={() => onToggleLevel(level)}
                      className="flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors hover:bg-[#f2ebd9]"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded border border-transparent ${visibleLevels[level] ? `${jlptColors[level].pillBg} ${jlptColors[level].pillText}` : 'bg-slate-200 text-slate-400'}`}>
                          {level}
                        </div>
                        <span className={`text-sm font-medium ${visibleLevels[level] ? 'text-[#4a4238]' : 'text-[#b0a595]'}`}>Level {level}</span>
                      </div>
                      <div className={`p-1 rounded-md ${visibleLevels[level] ? 'text-[#8c7f6b]' : 'text-[#dccfb4]'}`}>
                        {visibleLevels[level] ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <h2 className="text-xs font-semibold text-[#8c7f6b] uppercase tracking-wider mt-10 mb-4 border-b border-[#e8dfc8] pb-2">
              Your Knowledge
            </h2>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100/80 rounded-lg text-indigo-700">
                    <BookMarked className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#4a4238]">Vocabulary</div>
                    <div className="text-xs text-[#8c7f6b]">Saved words</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-indigo-600">{vocabCount}</div>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50/50 rounded-xl border border-amber-100/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100/80 rounded-lg text-amber-700">
                    <Brain className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#4a4238]">Grammar</div>
                    <div className="text-xs text-[#8c7f6b]">Saved patterns</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-amber-600">{grammarCount}</div>
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedItems));
                    const downloadAnchorNode = document.createElement('a');
                    downloadAnchorNode.setAttribute("href",     dataStr);
                    downloadAnchorNode.setAttribute("download", "yomirun_saved_items.json");
                    document.body.appendChild(downloadAnchorNode);
                    downloadAnchorNode.click();
                    downloadAnchorNode.remove();
                  }}
                  className="flex-1 py-2 bg-white border border-[#e8dfc8] hover:bg-[#f2ebd9] rounded-lg text-xs font-bold text-[#4a4238] transition-colors"
                >
                  Export Data
                </button>
                <div className="flex-1">
                  <input 
                    type="file" 
                    id="import-json"
                    accept=".json" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        try {
                          const result = JSON.parse(event.target?.result as string);
                          if (Array.isArray(result) && window.confirm("Import data will merge with your current knowledge. Proceed?")) {
                            onImportItems(result);
                          }
                        } catch (err) {
                          alert("Failed to parse JSON file.");
                        }
                      };
                      reader.readAsText(file);
                    }} 
                  />
                  <button 
                    onClick={() => document.getElementById('import-json')?.click()}
                    className="w-full py-2 bg-[#f6ebd1] border text-[#8c7f6b] border-[#e8dfc8] hover:bg-[#e8dfc8] hover:text-[#4a4238] rounded-lg text-xs font-bold transition-colors"
                  >
                    Import Data
                  </button>
                </div>
              </div>
            </div>

          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
