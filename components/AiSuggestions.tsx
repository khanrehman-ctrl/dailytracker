import React, { useState } from 'react';
import { getAiSuggestions } from '../services/geminiService';
import type { Expense, TimeLog } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';

interface AiSuggestionsProps {
  expenses: Expense[];
  timeLogs: TimeLog[];
}

// A simple markdown to HTML converter
const Markdown: React.FC<{ content: string }> = ({ content }) => {
  const htmlContent = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-2 mb-1">$1</h3>')
    .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold mt-3 mb-2">$1</h2>')
    .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-3">$1</h1>')
    .replace(/\n/g, '<br />');

  return <div className="prose prose-invert text-text-secondary" dangerouslySetInnerHTML={{ __html: htmlContent.replace(/<li/g, '<ul class="pl-5"><li').replace(/<\/li>/g, '</li></ul>').replace(/<\/ul><ul/g, '') }} />;
};


const AiSuggestions: React.FC<AiSuggestionsProps> = ({ expenses, timeLogs }) => {
  const [suggestions, setSuggestions] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    setSuggestions('');
    try {
      const result = await getAiSuggestions(expenses, timeLogs);
      setSuggestions(result);
    } catch (err) {
      setError('Failed to fetch suggestions.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface border border-border p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <SparklesIcon />
        AI-Powered Insights
      </h3>
      <p className="text-text-secondary mb-4">Get personalized suggestions on your spending and time management habits.</p>
      <button
        onClick={handleGetSuggestions}
        disabled={isLoading}
        className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-text-primary font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
            <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
            </>
        ) : 'Get Insights'}
      </button>

      {error && <p className="text-danger mt-4">{error}</p>}
      
      {suggestions && (
        <div className="mt-6 bg-background-start p-4 rounded-md border border-border">
          <Markdown content={suggestions} />
        </div>
      )}
    </div>
  );
};

export default AiSuggestions;