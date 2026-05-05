import { motion, AnimatePresence } from 'motion/react';
import { X, BookA, Target, Brain, PlusCircle, Volume2 } from 'lucide-react';
import type { AnalysisResponse, SavedItem, JLPTLevel, Token, GrammarPoint } from '../types';
import { jlptColors } from '../colors';

interface DetailPaneProps {
  analysis?: AnalysisResponse;
  visibleLevels: Record<JLPTLevel, boolean>;
  onClose: () => void;
  onSaveItem: (item: SavedItem) => void;
}

export default function DetailPane({ analysis, visibleLevels, onClose, onSaveItem }: DetailPaneProps) {
  const visibleTokens = analysis?.tokens.filter(t => t.jlptLevel && t.jlptLevel !== 'None' && visibleLevels[t.jlptLevel as JLPTLevel]) || [];
  const visibleGrammar = analysis?.grammarPoints.filter(gp => visibleLevels[gp.jlptLevel]) || [];

  const handleTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop current
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <AnimatePresence>
      {analysis && (
        <>
          <motion.aside
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 h-[45vh] rounded-t-3xl border-t shadow-[0_-20px_40px_rgba(0,0,0,0.08)] md:absolute md:top-0 md:bottom-0 md:left-auto md:h-full md:w-80 lg:w-96 bg-[#fdfbf7] md:border-l border-[#e8dfc8] md:shadow-2xl md:rounded-none md:border-t-0 flex flex-col z-50 md:z-10"
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-3 pb-1 md:hidden bg-[#f6ebd1]/30">
              <div className="w-12 h-1.5 rounded-full bg-[#dccfb4]"></div>
            </div>
            
            {/* Header */}
            <div className="flex items-center justify-between p-3 md:p-4 border-b border-[#e8dfc8] bg-[#f6ebd1]/30">
              <h3 className="font-bold text-[#4a4238] flex items-center gap-2">
                <BookA className="w-5 h-5 text-indigo-600" />
                Analysis
              </h3>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-[#e8dfc8] rounded-lg transition-colors text-[#8c7f6b]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-5 md:p-6 space-y-8">
              {/* Translation */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#8c7f6b] mb-3 flex items-center gap-2">
                  Translation
                </h4>
                <p className="text-sm text-[#4a4238] leading-relaxed bg-white p-4 rounded-xl border border-[#e8dfc8] shadow-sm font-medium">
                  {analysis.translation}
                </p>
              </div>

              {/* Target Vocabulary */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#8c7f6b] mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-600" />
                  Key Vocabulary
                </h4>
                <div className="space-y-3">
                  {visibleTokens.length === 0 ? (
                    <p className="text-sm text-[#8c7f6b] italic">No active vocabulary found.</p>
                  ) : (
                    visibleTokens.map((token, i) => {
                      const colors = jlptColors[token.jlptLevel as JLPTLevel];
                      return (
                      <div key={i} className="flex items-start justify-between group bg-white border border-[#e8dfc8] p-3.5 rounded-xl shadow-sm hover:border-emerald-300 transition-colors">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-bold text-[#2c2825] text-lg font-serif">{token.surface}</span>
                            {token.reading && <span className="text-xs font-medium text-[#8c7f6b]">【{token.reading}】</span>}
                            {colors && (
                              <span className={`text-[10px] font-bold ${colors.pillBg} ${colors.pillText} border border-transparent px-1.5 py-0.5 rounded`}>
                                {token.jlptLevel}
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-medium text-[#5a5043] mt-1.5">{token.meaning}</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleTTS(token.surface)}
                            className="p-1.5 text-[#b0a595] hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors opacity-100 md:opacity-0 group-hover:opacity-100"
                            title="Listen"
                          >
                            <Volume2 className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => onSaveItem({
                              id: Math.random().toString(),
                              type: 'vocabulary',
                              term: token.surface,
                              reading: token.reading,
                              meaning: token.meaning || '',
                              context: '',
                              dateAdded: Date.now()
                            })}
                            className="p-1.5 text-[#b0a595] hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors opacity-100 md:opacity-0 group-hover:opacity-100"
                            title="Save to list"
                          >
                            <PlusCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    )})
                  )}
                </div>
              </div>

              {/* Grammar Points */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#8c7f6b] mb-3 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-amber-600" />
                  Key Grammar
                </h4>
                <div className="space-y-3">
                  {visibleGrammar.length === 0 ? (
                    <p className="text-sm text-[#8c7f6b] italic">No active grammar patterns found.</p>
                  ) : (
                    visibleGrammar.map((gp, i) => {
                      const colors = jlptColors[gp.jlptLevel];
                      return (
                      <div key={i} className="group bg-white border border-[#e8dfc8] p-4 rounded-xl shadow-sm hover:border-amber-300 transition-colors">
                        <div className="flex items-center justify-between mb-3">
                          <span className={`font-bold ${colors.text} ${colors.bg} px-2 py-0.5 rounded text-sm border ${colors.border}`}>
                            {gp.pattern}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-bold ${colors.pillText} ${colors.pillBg} px-1.5 py-0.5 rounded`}>
                              {gp.jlptLevel}
                            </span>
                            <button 
                              onClick={() => handleTTS(gp.pattern)}
                              className="p-1 text-[#b0a595] hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors opacity-100 md:opacity-0 group-hover:opacity-100"
                              title="Listen"
                            >
                              <Volume2 className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => onSaveItem({
                                id: Math.random().toString(),
                                type: 'grammar',
                                term: gp.pattern,
                                meaning: gp.meaning,
                                context: gp.explanation,
                                dateAdded: Date.now()
                              })}
                              className="p-1 text-[#b0a595] hover:text-amber-700 hover:bg-amber-50 rounded-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-colors"
                            >
                              <PlusCircle className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                        <div className="text-sm font-bold text-[#4a4238] mb-1.5">{gp.meaning}</div>
                        <div className="text-xs text-[#5a5043] leading-relaxed font-medium">{gp.explanation}</div>
                      </div>
                    )})
                  )}
                </div>
              </div>

            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
