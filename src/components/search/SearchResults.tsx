'use client'

interface SearchResult {
  title: string
  url: string
  description: string
  snippet: string
}

interface SearchResultsProps {
  query: string
  results: SearchResult[]
}

export function SearchResults({ query, results }: SearchResultsProps) {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <h3 className="font-medium text-blue-900 dark:text-blue-100">Search Results for: "{query}"</h3>
      </div>
      
      <div className="space-y-3">
        {results.map((result, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-md p-3 shadow-sm border border-blue-200 dark:border-blue-800">
            <a 
              href={result.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="block hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded transition-colors"
            >
              <h4 className="font-medium text-blue-600 dark:text-blue-400 hover:underline line-clamp-2">
                {result.title}
              </h4>
              <p className="text-sm text-green-700 dark:text-green-400 mt-1 truncate">
                {result.url}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">
                {result.description || result.snippet}
              </p>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}