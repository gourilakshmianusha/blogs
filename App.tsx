
import React, { useState, useCallback } from 'react';
import { generateBlogContent, generateBlogImage } from './services/geminiService';
import { GeneratedBlog, BlogImage, GenerationStatus } from './types';
import BlogViewer from './components/BlogViewer';
import SkeletonBlog from './components/SkeletonBlog';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Professional');
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [blog, setBlog] = useState<GeneratedBlog | null>(null);
  const [images, setImages] = useState<BlogImage[]>([]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setStatus('writing');
    setError(null);
    setBlog(null);
    setImages([]);

    try {
      // 1. Generate text content first
      const generatedBlog = await generateBlogContent(topic, style);
      setBlog(generatedBlog);
      setStatus('illustrating');

      // 2. Generate images in parallel
      const imagePromises = generatedBlog.imagePrompts.map(async (prompt, index) => {
        try {
          const url = await generateBlogImage(prompt);
          return { url, alt: prompt };
        } catch (err) {
          console.error(`Failed to generate image ${index}:`, err);
          return null;
        }
      });

      const results = await Promise.all(imagePromises);
      const filteredResults = results.filter((img): img is BlogImage => img !== null);
      
      setImages(filteredResults);
      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong during generation.');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-indigo-200 shadow-lg">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">LuminaBlog <span className="text-indigo-600">AI</span></span>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-indigo-600">Templates</a>
            <a href="#" className="hover:text-indigo-600">Pricing</a>
            <a href="#" className="hover:text-indigo-600">API Docs</a>
          </div>
        </div>
      </nav>

      {/* Hero/Input Section */}
      <section className="bg-white border-b border-gray-200 py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Turn Any Idea Into a <span className="text-indigo-600">Visual Blog</span>
          </h2>
          <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
            Powered by Gemini, our engine writes expert content and generates stunning illustrations for your next big story.
          </p>

          <form onSubmit={handleGenerate} className="bg-white p-2 rounded-2xl shadow-xl border border-gray-100 flex flex-col md:flex-row gap-2">
            <input
              type="text"
              placeholder="Enter a topic (e.g., 'The future of sustainable architecture')"
              className="flex-1 px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 text-lg"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={status === 'writing' || status === 'illustrating'}
              required
            />
            <select
              className="px-6 py-4 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500 text-gray-700 font-medium"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              disabled={status === 'writing' || status === 'illustrating'}
            >
              <option>Professional</option>
              <option>Conversational</option>
              <option>Enthusiastic</option>
              <option>Scientific</option>
              <option>Casual</option>
            </select>
            <button
              type="submit"
              disabled={status === 'writing' || status === 'illustrating' || !topic}
              className={`px-8 py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center min-w-[160px] ${
                status === 'writing' || status === 'illustrating'
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'
              }`}
            >
              {(status === 'writing' || status === 'illustrating') ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {status === 'writing' ? 'Writing...' : 'Illustrating...'}
                </>
              ) : (
                'Generate Blog'
              )}
            </button>
          </form>

          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 animate-bounce">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6">
        {status === 'writing' && <SkeletonBlog />}
        
        {blog && (
          <BlogViewer 
            blog={blog} 
            images={images} 
            isIllustrating={status === 'illustrating'} 
          />
        )}

        {status === 'idle' && !blog && (
          <div className="py-24 text-center">
            <div className="mb-8 opacity-20 flex justify-center">
              <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-400">Waiting for your topic...</h3>
            <p className="text-gray-400 mt-2 max-w-sm mx-auto">Enter a subject above to generate your unique, illustrated blog article.</p>
          </div>
        )}
      </main>

      {/* Footer Branding */}
      <div className="fixed bottom-0 left-0 right-0 py-2 bg-indigo-600 text-white text-[10px] uppercase tracking-widest font-bold text-center z-50">
        AI Content Generation Engine • Running Gemini 3 Pro Preview
      </div>
    </div>
  );
};

export default App;
