import React, { useState, useCallback, useEffect } from 'react';
import SpreadsheetInput from './components/SpreadsheetInput';
import ArchivalDisplay from './components/ArchivalDisplay';
import BoxDetailModal from './components/BoxDetailModal';
import { fetchAndParseSpreadsheet } from './services/spreadsheetParser';
import { parseEadFromUrl } from './services/eadParser';
import { GSheetRow, ParsedEadFile, DisplayedBox, EadBox } from './types';
import { MAX_SHELF_LEVELS, BOXES_PER_SHELF_FACE, COLLECTION_VISUALS } from './constants';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [repositoryName, setRepositoryName] = useState<string | null>(null);
  const [allProcessedEads, setAllProcessedEads] = useState<ParsedEadFile[]>([]);
  const [displayedBoxes, setDisplayedBoxes] = useState<DisplayedBox[]>([]);
  const [selectedBox, setSelectedBox] = useState<DisplayedBox | null>(null);

  const processAndLayoutBoxes = useCallback((parsedEads: ParsedEadFile[]) => {
    const newLayoutBoxes: DisplayedBox[] = [];
    let currentAisle = 0; 
    let currentShelfStack = 0;
    let currentShelfLevel = 1; // Start from bottom shelf (level 1)
    let currentPositionOnShelf = 0;

    parsedEads.forEach((eadFile, eadIndex) => {
      const visualStyle = COLLECTION_VISUALS[eadIndex % COLLECTION_VISUALS.length];
      
      eadFile.boxes.forEach((box: EadBox) => {
        if (currentPositionOnShelf >= BOXES_PER_SHELF_FACE) {
          currentPositionOnShelf = 0;
          currentShelfLevel++;
        }
        if (currentShelfLevel > MAX_SHELF_LEVELS) {
          currentShelfLevel = 1;
          currentPositionOnShelf = 0; 
          currentShelfStack++;
        }

        newLayoutBoxes.push({
          ...box,
          color: visualStyle.bg,
          textColor: visualStyle.text,
          aisle: currentAisle,
          shelfStack: currentShelfStack,
          shelfLevel: currentShelfLevel,
          positionOnShelf: currentPositionOnShelf,
        });
        currentPositionOnShelf++;
      });
      
      // Optional: If an EAD file contributed boxes, start the next EAD on a new shelf stack
      // This creates more visual separation between collections if desired.
      if (eadFile.boxes.length > 0 && eadIndex < parsedEads.length -1 ) { // only if not the last EAD
         if (currentPositionOnShelf > 0 || currentShelfLevel > 1) { // If current stack is used
            currentShelfStack++;
            currentShelfLevel = 1;
            currentPositionOnShelf = 0;
         }
      }
    });
    setDisplayedBoxes(newLayoutBoxes);
  }, []);


  const handleSpreadsheetSubmit = useCallback(async (url: string) => {
    if (!url) {
      setError("Please enter a valid Spreadsheet URL.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setAllProcessedEads([]);
    setDisplayedBoxes([]);
    setRepositoryName(null);

    try {
      const gSheetRows: GSheetRow[] = await fetchAndParseSpreadsheet(url);
      if (gSheetRows.length === 0) {
        setError("No valid EAD URLs found in the spreadsheet, or the spreadsheet is empty/misformatted. Ensure URLs are in the first column and the sheet is published as CSV.");
        setIsLoading(false);
        return;
      }

      const eadFetchPromises = gSheetRows
        .filter(row => row.eadUrl && row.eadUrl.trim() !== '')
        .map((row, index) => parseEadFromUrl(row.eadUrl, `collection-${index}`)); // Simpler unique prefix
      
      const results = await Promise.allSettled(eadFetchPromises);
      
      const successfulEads: ParsedEadFile[] = [];
      let firstValidRepoName: string | null = null;
      const errorsEncountered: string[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value) {
          const parsedEad = result.value;
          successfulEads.push(parsedEad);
          if (!firstValidRepoName && parsedEad.repositoryName && parsedEad.repositoryName !== "Unknown Repository") {
            firstValidRepoName = parsedEad.repositoryName;
          }
        } else {
          const eadUrl = gSheetRows[index]?.eadUrl || 'Unknown URL';
          const reason = result.status === 'rejected' ? (result.reason as Error)?.message || String(result.reason) : 'Unknown processing error';
          console.error(`Failed to process EAD from ${eadUrl}:`, reason);
          errorsEncountered.push(`Failed: ${eadUrl.substring(0,60)}... (${reason})`);
        }
      });
      
      setAllProcessedEads(successfulEads);
      
      if (firstValidRepoName) {
        setRepositoryName(firstValidRepoName);
      } else if (successfulEads.length > 0 && successfulEads[0].repositoryName) {
         setRepositoryName(successfulEads[0].repositoryName); 
      }


      if (successfulEads.length > 0) {
        processAndLayoutBoxes(successfulEads);
      } else {
         setError("No EAD files could be successfully processed. Check console for details.");
      }

      if(errorsEncountered.length > 0){
        setError(prevError => (prevError ? prevError + "\\n\\n" : "") + "Some EADs failed to load or parse:\\n" + errorsEncountered.slice(0,5).join("\\n") + (errorsEncountered.length > 5 ? `\\n...and ${errorsEncountered.length-5} more.` : ""));
      }

    } catch (err: unknown) { // Catch unknown for better type safety
      console.error("Error in spreadsheet/EAD processing pipeline:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during processing.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [processAndLayoutBoxes]); // processAndLayoutBoxes is stable

  const handleBoxClick = useCallback((box: DisplayedBox) => {
    setSelectedBox(box);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedBox(null);
  }, []);
  
  useEffect(() => {
    if(allProcessedEads.length > 0) {
        processAndLayoutBoxes(allProcessedEads);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProcessedEads]); // processAndLayoutBoxes is memoized and its dependencies are empty


  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      <header className="w-full bg-slate-800 text-white p-4 shadow-md sticky top-0 z-20"> {/* Higher z-index for header */}
        <h1 className="text-2xl sm:text-3xl font-bold text-center tracking-tight">EAD Archive Visualizer</h1>
      </header>
      
      <main className="w-full max-w-screen-xl mx-auto p-3 sm:p-5 flex-grow"> {/* max-w-screen-xl for wider view */}
        <SpreadsheetInput onSubmit={handleSpreadsheetSubmit} isLoading={isLoading} />
        
        {error && (
          <div className="my-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-md shadow whitespace-pre-wrap break-words"> {/* whitespace-pre-wrap and break-words for better error display */}
            <h3 className="font-bold text-lg mb-1">Error Occurred:</h3>
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        <ArchivalDisplay 
          repositoryName={repositoryName} 
          boxes={displayedBoxes} 
          onBoxClick={handleBoxClick} 
        />
      </main>

      <BoxDetailModal box={selectedBox} onClose={handleCloseModal} />

      <footer className="w-full text-center p-4 text-sm text-slate-500 border-t border-slate-300 mt-auto">
        EAD Visualizer &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
