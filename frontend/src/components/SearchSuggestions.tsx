import React, { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, MapPin, Building } from 'lucide-react';

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'job' | 'company' | 'location' | 'skill';
  count?: number;
}

interface SearchSuggestionsProps {
  onSelect: (suggestion: SearchSuggestion) => void;
  onSearch: (query: string) => void;
  className?: string;
}

const popularSearches: SearchSuggestion[] = [
  { id: '1', text: 'Software Engineer', type: 'job', count: 45 },
  { id: '2', text: 'React Developer', type: 'job', count: 32 },
  { id: '3', text: 'Python Developer', type: 'job', count: 28 },
  { id: '4', text: 'Data Scientist', type: 'job', count: 23 },
  { id: '5', text: 'Remote', type: 'location', count: 67 },
  { id: '6', text: 'San Francisco', type: 'location', count: 34 },
  { id: '7', text: 'Google', type: 'company', count: 12 },
  { id: '8', text: 'Microsoft', type: 'company', count: 15 },
];

const trendingSkills: SearchSuggestion[] = [
  { id: '9', text: 'React', type: 'skill', count: 89 },
  { id: '10', text: 'Python', type: 'skill', count: 76 },
  { id: '11', text: 'JavaScript', type: 'skill', count: 65 },
  { id: '12', text: 'AWS', type: 'skill', count: 43 },
  { id: '13', text: 'Docker', type: 'skill', count: 38 },
  { id: '14', text: 'Kubernetes', type: 'skill', count: 29 },
];

export default function SearchSuggestions({ onSelect, onSearch, className = '' }: SearchSuggestionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState<SearchSuggestion[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchQuery.trim()) {
      const allSuggestions = [...popularSearches, ...trendingSkills];
      const filtered = allSuggestions.filter(suggestion =>
        suggestion.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredSuggestions(filtered.slice(0, 8));
      setIsOpen(true);
    } else {
      setFilteredSuggestions([]);
      setIsOpen(false);
    }
  }, [searchQuery]);

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setSearchQuery(suggestion.text);
    onSelect(suggestion);
    setIsOpen(false);
    onSearch(suggestion.text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      onSearch(searchQuery.trim());
      setIsOpen(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'job':
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'company':
        return <Building className="h-4 w-4 text-green-500" />;
      case 'location':
        return <MapPin className="h-4 w-4 text-purple-500" />;
      case 'skill':
        return <Search className="h-4 w-4 text-orange-500" />;
      default:
        return <Search className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'job':
        return 'bg-blue-100 text-blue-800';
      case 'company':
        return 'bg-green-100 text-green-800';
      case 'location':
        return 'bg-purple-100 text-purple-800';
      case 'skill':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search jobs, companies, or skills..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300"
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
          {filteredSuggestions.length > 0 ? (
            <div className="p-2">
              {filteredSuggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
                >
                  <div className="flex items-center space-x-3">
                    {getIcon(suggestion.type)}
                    <span className="font-medium text-gray-900">{suggestion.text}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(suggestion.type)}`}>
                      {suggestion.type}
                    </span>
                  </div>
                  {suggestion.count && (
                    <span className="text-sm text-gray-500">{suggestion.count} jobs</span>
                  )}
                </button>
              ))}
            </div>
          ) : searchQuery.trim() ? (
            <div className="p-4 text-center text-gray-500">
              No suggestions found for "{searchQuery}"
            </div>
          ) : (
            <div className="p-4">
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Popular Searches</h3>
                <div className="space-y-1">
                  {popularSearches.slice(0, 4).map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
                    >
                      <div className="flex items-center space-x-2">
                        {getIcon(suggestion.type)}
                        <span className="text-sm text-gray-700">{suggestion.text}</span>
                      </div>
                      <span className="text-xs text-gray-500">{suggestion.count} jobs</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Trending Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {trendingSkills.slice(0, 6).map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm hover:bg-blue-100 transition-colors duration-200"
                    >
                      {suggestion.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 