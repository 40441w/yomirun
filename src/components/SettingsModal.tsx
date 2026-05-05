import { useState, useEffect } from 'react';
import { X, Key, Server, Cpu, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { LLMSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LLMSettings;
  onSettingsChange: (settings: LLMSettings) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onSettingsChange }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<LLMSettings>(settings);

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
    }
  }, [isOpen, settings]);

  const handleSave = () => {
    onSettingsChange(localSettings);
    onClose();
  };

  const applyPreset = (preset: 'openai' | 'deepseek') => {
    if (preset === 'openai') {
      setLocalSettings(prev => ({
        ...prev,
        provider: 'openai',
        baseURL: 'https://api.openai.com/v1',
        model: 'gpt-4o-mini'
      }));
    } else if (preset === 'deepseek') {
      setLocalSettings(prev => ({
        ...prev,
        provider: 'openai',
        baseURL: 'https://api.deepseek.com',
        model: 'deepseek-chat'
      }));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md max-h-[90vh] bg-[#fdfbf7] rounded-2xl shadow-xl z-50 border border-[#e8dfc8] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-[#e8dfc8] bg-[#f6ebd1]/30 shrink-0">
              <h3 className="font-bold text-[#4a4238] flex items-center gap-2">
                Settings
              </h3>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-[#e8dfc8] rounded-lg transition-colors text-[#8c7f6b]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-auto">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-2">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  AI Provider
                </label>
                <select
                  value={localSettings.provider}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, provider: e.target.value as 'gemini' | 'openai' }))}
                  className="w-full bg-[#f2ebd9] border-none text-sm text-[#4a4238] rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none font-medium mb-1"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI / Compatible API</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-2">
                  <Key className="w-4 h-4 text-emerald-600" />
                  API Key
                </label>
                <input
                  type="password"
                  value={localSettings.apiKey}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                  placeholder={localSettings.provider === 'gemini' ? "AIzaSy..." : "sk-..."}
                  className="w-full bg-white border border-[#e8dfc8] text-sm text-[#4a4238] rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium transition-shadow placeholder:text-slate-300"
                />
              </div>

              {localSettings.provider === 'openai' && (
                <>
                  <div className="bg-[#f9f1db] border border-[#e8dfc8] rounded-lg p-3 mb-3">
                    <p className="text-xs font-medium text-[#4a4238] mb-2">Quick Presets:</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => applyPreset('openai')}
                        className="flex-1 px-3 py-1.5 bg-white border border-[#e8dfc8] rounded-md text-xs font-medium text-[#5a5043] hover:bg-[#f2ebd9] transition-colors"
                      >
                        OpenAI
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('deepseek')}
                        className="flex-1 px-3 py-1.5 bg-white border border-[#e8dfc8] rounded-md text-xs font-medium text-[#5a5043] hover:bg-[#f2ebd9] transition-colors"
                      >
                        DeepSeek
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-2">
                      <Server className="w-4 h-4 text-amber-600" />
                      Base URL
                    </label>
                    <input
                      type="text"
                      value={localSettings.baseURL}
                      onChange={(e) => setLocalSettings(prev => ({ ...prev, baseURL: e.target.value }))}
                      placeholder="https://api.openai.com/v1"
                      className="w-full bg-white border border-[#e8dfc8] text-sm text-[#4a4238] rounded-lg p-2.5 outline-none font-medium transition-shadow focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-[#4a4238] mb-2">
                      <Cpu className="w-4 h-4 text-blue-500" />
                      Model Name
                    </label>
                    <input
                      type="text"
                      value={localSettings.model}
                      onChange={(e) => setLocalSettings(prev => ({ ...prev, model: e.target.value }))}
                      placeholder="gpt-4o"
                      className="w-full bg-white border border-[#e8dfc8] text-sm text-[#4a4238] rounded-lg p-2.5 outline-none font-medium transition-shadow focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="p-4 border-t border-[#e8dfc8] bg-slate-50/50 flex justify-end gap-3 shrink-0">
              <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-bold text-[#8c7f6b] hover:bg-[#e8dfc8] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-4 py-2 bg-[#4a4238] text-white text-sm font-bold rounded-lg hover:bg-[#2c2825] transition-colors shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
