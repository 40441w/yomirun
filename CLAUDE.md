# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Yomirun is a Japanese language learning application that analyzes authentic Japanese text for JLPT (Japanese Language Proficiency Test) grammar and vocabulary. It provides context-based learning by tokenizing text, identifying grammar patterns, and offering translations.

The app uses AI (Gemini or OpenAI-compatible APIs) to analyze Japanese text and highlight vocabulary/grammar by JLPT level (N5-N1). Users can import text files or web articles, click paragraphs to analyze them, and save vocabulary/grammar items for later review.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check (no emit)
npm run lint

# Clean build artifacts
npm run clean
```

## Deployment

The app is designed to be deployed as a static site to Cloudflare Pages, Vercel, Netlify, or GitHub Pages.

**Cloudflare Pages** (recommended):
- Fast global CDN
- Automatic deployments from GitHub
- Free tier with unlimited bandwidth
- See [DEPLOY.md](DEPLOY.md) for detailed instructions

Build configuration:
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `GEMINI_API_KEY` (or configure LLM at runtime via Settings modal)

## Environment Setup

Create a `.env.local` file with:
- `GEMINI_API_KEY`: Required for Gemini AI API calls (injected at build time via Vite)
- `APP_URL`: Optional, used in AI Studio deployments

The app supports multiple LLM providers configured at runtime via the Settings modal:
1. **Gemini** (default): Uses `@google/genai` SDK with `gemini-3-flash-preview` model
2. **OpenAI-compatible**: Any OpenAI-compatible API (baseURL + model configurable)
   - Quick presets available for OpenAI and DeepSeek
   - DeepSeek preset: `https://api.deepseek.com` with `deepseek-chat` model

## Architecture

### State Management
- Uses React hooks with `useLocalStorage` for persistence
- All user data (text, saved items, settings, analyses) stored in localStorage
- No backend server required - fully client-side application

### Key Data Flow
1. User pastes/imports Japanese text → stored in `yomirun_text`
2. Text split into paragraphs (max 200 chars, split on sentence boundaries `。！？`)
3. User clicks paragraph → `analyzeText()` called with LLM settings
4. Analysis cached in localStorage by hash: `yomirun_cache_${hash}`
5. Results displayed with furigana, JLPT level highlighting, and detail pane
6. Users can save vocabulary/grammar items → stored in `yomirun_saved`

### Component Structure
- **App.tsx**: Root component managing global state (language, saved items, LLM settings, visible JLPT levels)
- **Reader.tsx**: Main reading interface handling text editing, file uploads, web article imports, paragraph analysis, and TTS
- **ParagraphBlock.tsx**: Individual paragraph display with token highlighting and hover tooltips
- **DetailPane.tsx**: Sliding panel showing translation, vocabulary, and grammar analysis
- **Sidebar.tsx**: Language selection, JLPT level filters, and saved items list
- **SettingsModal.tsx**: LLM provider configuration (Gemini vs OpenAI-compatible)

### LLM Integration (`src/api/llm.ts`)
- Structured output using JSON schema (Gemini) or `response_format: json_object` (OpenAI)
- Returns: `{ tokens: Token[], grammarPoints: GrammarPoint[], translation: string }`
- Each token includes: surface, reading, meaning, pos, jlptLevel, explanation
- Caching prevents redundant API calls for same text+language combination
- Offline detection prevents API calls when `navigator.onLine` is false

### Styling
- Tailwind CSS 4.x with custom color palette (warm beige/paper theme)
- JLPT level colors defined in `src/colors.ts` (N5=green, N4=blue, N3=purple, N2=orange, N1=red)
- Responsive design with mobile-first approach
- DetailPane: bottom sheet on mobile, right sidebar on desktop

## Important Implementation Notes

### Web Article Import
The Reader component supports importing Japanese articles from URLs:
1. **CORS Proxy**: Uses `allorigins.win` to bypass CORS restrictions
2. **Content Extraction**: Parses HTML and extracts text from `<main>`, `<article>`, or common content containers
3. **Cleanup**: Removes scripts, styles, navigation, headers, footers, and other non-content elements
4. **Text Extraction**: Collects text from `<p>`, `<h1>`-`<h6>` tags
5. **Error Handling**: Validates extracted content and provides user feedback on failures

Users can click "Import URL" button, paste a URL, and the app will fetch and extract the article text automatically.

### Text-to-Speech
Uses browser's native `speechSynthesis` API with `lang: 'ja-JP'`. Available for:
- Full text reading (Reader component)
- Individual vocabulary items (DetailPane)
- Grammar patterns (DetailPane)

### Paragraph Splitting Logic
Long paragraphs (>200 chars) are split on Japanese sentence boundaries (`。！？`) to keep analysis chunks manageable. This prevents token limits and improves analysis quality.

### LocalStorage Keys
- `yomirun_lang`: Translation language preference
- `yomirun_saved`: Array of saved vocabulary/grammar items
- `yomirun_text`: Current reading text
- `yomirun_llm_settings`: LLM provider configuration
- `yomirun_levels`: Visible JLPT level filters (N5-N1)
- `yomirun_cache_${hash}`: Cached analysis results

## Testing Considerations

When testing analysis features:
- Requires valid API key (Gemini or OpenAI-compatible)
- Requires internet connection (offline mode disables analysis)
- Use short Japanese text samples to avoid API costs during development
- Check browser console for API errors and parsing issues

## AI Studio Integration

This project was generated from AI Studio (https://ai.studio/apps/5525040b-38b5-4526-a2c5-1f3f48cd94b8). The Vite config includes:
- HMR can be disabled via `DISABLE_HMR=true` env var (used in AI Studio)
- API keys injected at build time from environment variables
- Server runs on port 3000 with host `0.0.0.0` for container compatibility
