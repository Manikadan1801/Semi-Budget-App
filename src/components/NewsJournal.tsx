import React, { useState, useEffect } from 'react';
import { 
  Newspaper, 
  ExternalLink, 
  RefreshCw, 
  TrendingUp, 
  Globe, 
  Search,
  ChevronRight,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { GoogleGenAI, Type } from "@google/genai";

interface NewsArticle {
  title: string;
  summary: string;
  source: string;
  category: string;
  url?: string;
  timestamp?: string;
}

export default function NewsJournal() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `Find the top 5 most critical finance and market news headlines for today, focusing on India and Global markets. 
      For each article, provide a clear title, a punchy one-sentence summary, the source name, and a category like 'Markets', 'Economy', 'Policy', or 'Tech'. 
      Return the data strictly as a JSON array of objects.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                source: { type: Type.STRING },
                category: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["title", "summary", "source", "category"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]') as NewsArticle[];
      setArticles(data.map(a => ({ ...a, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })));
    } catch (err) {
      console.error("Failed to fetch news:", err);
      setError("Unable to sync latest financial bulletins. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-surface pb-32">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-6 bg-surface/80 backdrop-blur-md">
        <div className="container max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase font-label text-on-surface-variant">The Daily Brief</p>
            <h1 className="text-2xl md:text-3xl font-bold font-headline text-primary">Financial Journal</h1>
          </div>
          <button 
            onClick={fetchNews}
            disabled={loading}
            className="p-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-primary transition-all active:rotate-180 disabled:opacity-50"
          >
            <RefreshCw className={cn("w-5 h-5", loading && "animate-spin")} />
          </button>
        </div>
      </header>

      <main className="container max-w-4xl px-6 mx-auto mt-8 space-y-8">
        {/* Market Status Bar (Static / Aesthetic) */}
        <div className="flex items-center gap-6 p-4 overflow-x-auto no-scrollbar rounded-2xl bg-surface-container-low border border-outline-variant/10 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface">Markets Open</span>
          </div>
          <div className="h-4 w-px bg-outline-variant/30" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">NIFTY 50</span>
            <span className="text-xs font-bold font-headline text-primary">+0.42%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">SENSEX</span>
            <span className="text-xs font-bold font-headline text-primary">+0.38%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">NASDAQ</span>
            <span className="text-xs font-bold font-headline text-tertiary">-0.12%</span>
          </div>
        </div>

        {/* News Feed */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="space-y-12">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="animate-pulse">
                    {/* Category & Timestamp Skeleton */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-5 w-16 bg-surface-container-high rounded" />
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-surface-container-high rounded-full" />
                        <div className="h-3 w-12 bg-surface-container-high rounded" />
                      </div>
                    </div>

                    {/* Title Skeleton */}
                    <div className="space-y-2 mb-4">
                      <div className="h-8 w-full bg-surface-container-high rounded-lg" />
                      <div className="h-8 w-2/3 bg-surface-container-high rounded-lg" />
                    </div>
                    
                    {/* Summary Skeleton */}
                    <div className="space-y-2 mb-6 max-w-2xl">
                       <div className="h-4 w-full bg-surface-container-high rounded" />
                       <div className="h-4 w-5/6 bg-surface-container-high rounded" />
                    </div>

                    {/* Footer Skeleton */}
                    <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-surface-container-high" />
                        <div className="h-3 w-20 bg-surface-container-high rounded" />
                      </div>
                      <div className="h-4 w-28 bg-surface-container-high rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="p-4 rounded-full bg-tertiary/10 text-tertiary mb-4">
                  <Globe className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold font-headline text-on-surface mb-2">Sync Interrupted</h3>
                <p className="text-on-surface-variant text-sm max-w-xs mb-6">{error}</p>
                <button 
                  onClick={fetchNews}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold font-headline hover:shadow-lg transition-all"
                >
                  Retry Connection
                </button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-12"
              >
                {articles.map((article, idx) => (
                  <motion.article 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group relative"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
                        {article.category}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.timestamp}
                      </span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-bold font-headline text-on-surface leading-tight mb-4 group-hover:text-primary transition-colors cursor-pointer">
                      {article.title}
                    </h2>
                    
                    <p className="text-on-surface-variant font-body text-lg leading-relaxed mb-6 max-w-2xl">
                      {article.summary}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-surface-container-high flex items-center justify-center">
                          <Search className="w-3 h-3 text-on-surface-variant" />
                        </div>
                        <span className="text-xs font-bold font-headline text-on-surface italic">{article.source}</span>
                      </div>
                      <a 
                        href={article.url || "#"} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary hover:underline group/link"
                      >
                        Read Full Bulletin
                        <ExternalLink className="w-3 h-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      </a>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Note */}
        {!loading && !error && (
          <div className="pt-12 pb-8 border-t border-outline-variant/20 flex flex-col items-center text-center">
            <TrendingUp className="w-6 h-6 text-primary/30 mb-4" />
            <p className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant max-w-xs">
              Curated architectural insights. Intelligence sourced from global markets via Gemini Flash.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
