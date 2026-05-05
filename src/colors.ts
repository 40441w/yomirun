import { JLPTLevel } from './types';

export const jlptColors: Record<JLPTLevel, { bg: string, border: string, text: string, pillBg: string, pillText: string }> = {
  N5: { bg: 'bg-[#e0f2fe]/60', border: 'border-[#bae6fd]', text: 'text-[#0c4a6e]', pillBg: 'bg-[#e0f2fe]', pillText: 'text-[#0369a1]' }, // sky
  N4: { bg: 'bg-[#d1fae5]/60', border: 'border-[#a7f3d0]', text: 'text-[#064e3b]', pillBg: 'bg-[#d1fae5]', pillText: 'text-[#047857]' }, // emerald
  N3: { bg: 'bg-[#fef3c7]/60', border: 'border-[#fde68a]', text: 'text-[#78350f]', pillBg: 'bg-[#fef3c7]', pillText: 'text-[#b45309]' }, // amber
  N2: { bg: 'bg-[#ffedd5]/60', border: 'border-[#fed7aa]', text: 'text-[#7c2d12]', pillBg: 'bg-[#ffedd5]', pillText: 'text-[#c2410c]' }, // orange
  N1: { bg: 'bg-[#ffe4e6]/60', border: 'border-[#fecdd3]', text: 'text-[#881337]', pillBg: 'bg-[#ffe4e6]', pillText: 'text-[#be123c]' }, // rose
};
