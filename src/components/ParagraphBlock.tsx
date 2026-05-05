import { Loader2, Zap } from 'lucide-react';
import type { AnalysisResponse, JLPTLevel } from '../types';
import { jlptColors } from '../colors';

interface ParagraphBlockProps {
  key?: string | number;
  text: string;
  analysis?: AnalysisResponse;
  isLoading: boolean;
  isActive: boolean;
  visibleLevels: Record<JLPTLevel, boolean>;
  onAnalyze: () => void;
  onClick: () => void;
}

export default function ParagraphBlock({ text, analysis, isLoading, isActive, visibleLevels, onAnalyze, onClick }: ParagraphBlockProps) {
  if (!analysis) {
    return (
      <div 
        className={`relative group p-4 -m-4 rounded-xl transition-all cursor-pointer ${isActive ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}
        onClick={onClick}
      >
        <span className="text-slate-700">{text}</span>
        
        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onAnalyze();
            }}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Analyze
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`p-4 -m-4 rounded-xl cursor-pointer transition-all ${isActive ? 'bg-indigo-50 ring-1 ring-indigo-100' : 'hover:bg-slate-50'}`}
      onClick={onClick}
    >
      <div className="flex flex-wrap items-end gap-x-0.5 gap-y-2">
        {analysis.tokens.map((token, idx) => {
          const levelKey = token.jlptLevel as JLPTLevel;
          const isHighlight = token.jlptLevel && token.jlptLevel !== 'None' && visibleLevels[levelKey];
          const colors = isHighlight && jlptColors[levelKey] ? jlptColors[levelKey] : null;
          
          return (
            <span 
              key={idx} 
              className={`relative inline-flex flex-col items-center justify-end px-0.5 rounded transition-colors group/token
                ${colors ? `${colors.bg} pb-0.5 border-b-2 ${colors.border}` : 'hover:bg-slate-200/50'}
              `}
            >
              {token.reading && (
                <span className="text-[10px] leading-none text-slate-500 mb-1 select-none font-sans block w-full text-center">
                  {token.reading}
                </span>
              )}
              <span className={`${colors ? `${colors.text} font-medium` : 'text-slate-800'}`}>
                {token.surface}
              </span>
              
              {/* Tooltip on hover */}
              {(token.meaning || token.jlptLevel) && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max max-w-xs bg-slate-800 text-white text-xs p-2 rounded-lg opacity-0 group-hover/token:opacity-100 pointer-events-none z-10 transition-opacity shadow-lg">
                  <div className="font-medium">{token.surface} {token.reading ? `【${token.reading}】` : ''}</div>
                  <div className="text-slate-300 mt-0.5">{token.meaning}</div>
                  {token.jlptLevel && token.jlptLevel !== 'None' && (
                    <div className={`mt-1 inline-block px-1.5 py-0.5 ${colors ? colors.pillBg : 'bg-slate-700'} rounded text-[10px] ${colors ? colors.pillText : 'text-slate-200'}`}>
                      {token.jlptLevel}
                    </div>
                  )}
                </div>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
