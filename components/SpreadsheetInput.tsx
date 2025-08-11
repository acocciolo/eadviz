import React, { useState } from 'react';

interface SpreadsheetInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

const SpreadsheetInput: React.FC<SpreadsheetInputProps> = ({ onSubmit, isLoading }) => {
  const [url, setUrl] = useState<string>('');
  // Example URL for testing (replace with a real public CSV export URL):
  // const [url, setUrl] = useState<string>('https://docs.google.com/spreadsheets/d/e/YOUR_SHEET_ID/pub?output=csv');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(url);
  };

  return (
    <div className="p-6 bg-white shadow-lg rounded-lg mb-8">
      <h2 className="text-2xl font-semibold text-gray-700 mb-4">Load EAD Collections</h2>
      <p className="text-sm text-gray-500 mb-3">
        Enter the URL of your Google Spreadsheet published as a CSV file.
        The first column should contain direct URLs to EAD XML files.
      </p>
      <p className="text-xs text-gray-400 mb-3">
        To get the CSV URL: In Google Sheets, go to "File" &gt; "Share" &gt; "Publish to web". Choose "Comma-separated values (.csv)" and copy the generated link.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter Google Spreadsheet CSV URL"
          className="flex-grow p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
          required
          aria-label="Google Spreadsheet CSV URL"
        />
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 px-6 rounded-md transition-colors duration-150 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : 'Load Collections'}
        </button>
      </form>
    </div>
  );
};

export default SpreadsheetInput;
