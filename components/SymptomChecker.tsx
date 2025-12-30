
import React, { useState, useCallback } from 'react';
import { analyzeTextWithGrounding, analyzeImage } from '../services/geminiService';
import { GroundingChunk } from '../types';

type Tab = 'text' | 'image';

const LoadingSpinner: React.FC = () => (
    <div className="flex items-center justify-center gap-2">
        <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>Analyzing...</span>
    </div>
);

const SourceList: React.FC<{ sources: GroundingChunk[] }> = ({ sources }) => {
    if (sources.length === 0) return null;
    return (
        <div className="mt-6 pt-4 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Sources from Google Search:</h4>
            <ul className="list-disc list-inside space-y-1">
                {sources.map((source, index) => source.web && (
                    <li key={index} className="text-sm">
                        <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-brand-primary hover:text-brand-secondary hover:underline transition-colors">
                            {source.web.title || source.web.uri}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const SymptomChecker: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('text');
    
    // Text state
    const [textQuery, setTextQuery] = useState('');
    const [textResponse, setTextResponse] = useState('');
    const [sources, setSources] = useState<GroundingChunk[]>([]);

    // Image state
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imagePrompt, setImagePrompt] = useState('');
    const [imageResponse, setImageResponse] = useState('');
    
    // Shared state
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleTextSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!textQuery.trim() || isLoading) return;

        setIsLoading(true);
        setError(null);
        setTextResponse('');
        setSources([]);

        try {
            const result = await analyzeTextWithGrounding(textQuery);
            setTextResponse(result.text);
            setSources(result.sources);
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            setImageResponse('');
            setError(null);
        }
    };

    const handleImageSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!imageFile || isLoading) return;

        setIsLoading(true);
        setError(null);
        setImageResponse('');

        try {
            const result = await analyzeImage(imagePrompt || 'Analyze this image in a health context.', imageFile);
            setImageResponse(result);
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderResponse = (response: string) => {
        return response.split('\n').map((paragraph, index) => {
             // Handle bolding with **text**
            const parts = paragraph.split(/(\*\*.*?\*\*)/g);
            return (
                <p key={index} className="mb-4 leading-relaxed">
                    {parts.map((part, i) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={i} className="text-slate-900 font-bold">{part.slice(2, -2)}</strong>;
                        }
                        return part;
                    })}
                </p>
            );
        });
    };

    return (
        <div className="bg-base-200 rounded-xl shadow-lg p-4 sm:p-8 border border-slate-200">
            <div className="flex border-b border-base-300 mb-6">
                <button 
                    onClick={() => setActiveTab('text')}
                    className={`py-2 px-4 font-semibold -mb-px rounded-t-md transition-all duration-200 ${activeTab === 'text' ? 'text-brand-primary border-b-2 border-brand-primary bg-slate-50' : 'text-text-secondary hover:text-text-primary'}`}
                >
                    Symptom Q&A
                </button>
                <button 
                    onClick={() => setActiveTab('image')}
                    className={`py-2 px-4 font-semibold -mb-px rounded-t-md transition-all duration-200 ${activeTab === 'image' ? 'text-brand-primary border-b-2 border-brand-primary bg-slate-50' : 'text-text-secondary hover:text-text-primary'}`}
                >
                    Image Analysis
                </button>
            </div>

            {activeTab === 'text' && (
                <div className="animate-in fade-in duration-300">
                    <form onSubmit={handleTextSubmit}>
                        <label htmlFor="text-query" className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wider">Ask about a symptom or condition</label>
                        <textarea
                            id="text-query"
                            value={textQuery}
                            onChange={(e) => setTextQuery(e.target.value)}
                            placeholder="e.g., What are the early signs of colorectal cancer?"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-text-primary focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary focus:outline-none transition-all"
                            rows={3}
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={isLoading || !textQuery.trim()} className="mt-4 w-full sm:w-auto bg-brand-primary hover:bg-brand-secondary disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-2.5 px-8 rounded-lg transition-all shadow-sm hover:shadow-md">
                            {isLoading ? <LoadingSpinner /> : 'Get AI Analysis'}
                        </button>
                    </form>
                    
                    {(textResponse || error) && (
                        <div className="mt-6 bg-slate-50 border border-slate-100 p-6 rounded-lg text-text-primary">
                            {error && <p className="text-red-600 font-medium">{error}</p>}
                            {textResponse && 
                                <>
                                    <div className="prose prose-slate max-w-none">
                                        {renderResponse(textResponse)}
                                    </div>
                                    <SourceList sources={sources} />
                                </>
                            }
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'image' && (
                <div className="animate-in fade-in duration-300">
                    <form onSubmit={handleImageSubmit}>
                        <label htmlFor="image-upload" className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wider">Upload an image</label>
                        <div className="relative border-2 border-dashed border-slate-200 rounded-lg p-6 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
                             <input
                                id="image-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={isLoading}
                            />
                            <div className="text-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400 group-hover:text-brand-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className="mt-2 text-sm text-text-secondary">Click to upload or drag and drop</p>
                            </div>
                        </div>
                        
                        {imagePreview && (
                            <div className="mt-4 p-2 bg-white border border-slate-200 rounded-lg inline-block">
                                <img src={imagePreview} alt="Selected preview" className="max-h-60 rounded-md shadow-inner" />
                            </div>
                        )}

                        <div className="mt-6">
                            <label htmlFor="image-prompt" className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wider">Instructions for AI (Optional)</label>
                             <textarea
                                id="image-prompt"
                                value={imagePrompt}
                                onChange={(e) => setImagePrompt(e.target.value)}
                                placeholder="e.g., 'Please describe this skin mole.'"
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-text-primary focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary focus:outline-none transition-all"
                                rows={2}
                                disabled={isLoading}
                            />
                        </div>
                        <button type="submit" disabled={isLoading || !imageFile} className="mt-4 w-full sm:w-auto bg-brand-primary hover:bg-brand-secondary disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-2.5 px-8 rounded-lg transition-all shadow-sm hover:shadow-md">
                             {isLoading ? <LoadingSpinner /> : 'Analyze Image'}
                        </button>
                    </form>

                     {(imageResponse || error) && (
                        <div className="mt-6 bg-slate-50 border border-slate-100 p-6 rounded-lg text-text-primary">
                            {error && <p className="text-red-600 font-medium">{error}</p>}
                            {imageResponse && (
                                <div className="prose prose-slate max-w-none">
                                    {renderResponse(imageResponse)}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SymptomChecker;
