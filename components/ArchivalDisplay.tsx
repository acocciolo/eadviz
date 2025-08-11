import React from 'react';
import { DisplayedBox } from '../types';
import { MAX_SHELF_LEVELS, BOXES_PER_SHELF_FACE } from '../constants';

interface ArchivalDisplayProps {
  repositoryName: string | null;
  boxes: DisplayedBox[];
  onBoxClick: (box: DisplayedBox) => void;
}

const ShelfSign: React.FC<{ text: string }> = ({ text }) => (
  <div className="mb-12 text-center">
    <div className="inline-block bg-slate-700 text-slate-100 p-5 rounded-lg shadow-2xl transform -rotate-1 skew-y-0.5 border-2 border-slate-600">
      <h1 className="text-3xl md:text-4xl font-bold tracking-wider uppercase" style={{ fontFamily: "'Arial Black', Gadget, sans-serif" }}>
        {text || "Archives"}
      </h1>
    </div>
  </div>
);

const BoxItem: React.FC<{ box: DisplayedBox; onClick: (box: DisplayedBox) => void; }> = ({ box, onClick }) => {
  return (
    <button
      onClick={() => onClick(box)}
      className={`box-item w-28 h-36 m-1.5 p-2.5 rounded border-2 shadow-lg flex flex-col justify-between items-center text-center cursor-pointer hover:shadow-xl hover:-translate-y-1.5 transform transition-all duration-200 ease-out 
                  ${box.color} ${box.textColor} border-opacity-60 ${box.color.replace('bg-','border-').replace('-600', '-700').replace('-400', '-500')}`}
      title={`Open ${box.label} from ${box.collectionTitle}`}
    >
      <span className="block text-sm font-semibold leading-tight break-words w-full overflow-hidden" style={{ maxHeight: 'calc(100% - 24px)'}}>
         {box.label}
      </span>
      <span className="block text-xs opacity-80 mt-auto pt-1">L{box.shelfLevel}</span>
    </button>
  );
};

const ShelfLevelComponent: React.FC<{ boxes: DisplayedBox[]; level: number; onBoxClick: (box: DisplayedBox) => void;}> = ({ boxes, level, onBoxClick }) => {
  const boxesOnThisLevel = boxes.filter(b => b.shelfLevel === level).sort((a,b) => a.positionOnShelf - b.positionOnShelf);
  return (
    <div className="shelf-level bg-slate-300 h-44 flex items-end justify-start p-1 border-b-4 border-slate-400 shadow-inner min-w-max">
      {boxesOnThisLevel.length === 0 && <div className="w-full h-full flex items-center justify-center text-slate-500 italic text-sm">Empty Shelf</div>}
      {boxesOnThisLevel.map(box => (
        <BoxItem key={box.id} box={box} onClick={onBoxClick} />
      ))}
    </div>
  );
};

const ShelfStackComponent: React.FC<{ stackIndex: number; boxes: DisplayedBox[]; onBoxClick: (box: DisplayedBox) => void; }> = ({ stackIndex, boxes, onBoxClick }) => {
  const boxesInStack = boxes.filter(b => b.shelfStack === stackIndex);
  if (boxesInStack.length === 0) return null;

  // Calculate approximate width for the stack based on number of boxes per face
  const approxWidthClass = `min-w-[calc(theme(spacing.28)*${Math.min(BOXES_PER_SHELF_FACE,5)} + theme(spacing.1_5)*${Math.min(BOXES_PER_SHELF_FACE,5)}*2 + theme(spacing.4))]`;


  return (
    <div className={`shelf-unit bg-slate-200 p-2 rounded-md shadow-lg flex flex-col-reverse mx-2.5 my-3 ${approxWidthClass}`}>
      {Array.from({ length: MAX_SHELF_LEVELS }, (_, i) => MAX_SHELF_LEVELS - i).map(level => ( // Render from top (level 6) down to level 1
        <ShelfLevelComponent key={level} boxes={boxesInStack} level={level} onBoxClick={onBoxClick} />
      ))}
       <div className="text-center text-xs text-slate-600 pt-2 font-medium">SHELF UNIT {stackIndex + 1}</div>
    </div>
  );
};


const ArchivalDisplay: React.FC<ArchivalDisplayProps> = ({ repositoryName, boxes, onBoxClick }) => {
  if (!boxes.length && !repositoryName) {
    return (
      <div className="text-center py-10 text-gray-500">
        <p className="text-lg">Load a spreadsheet to visualize archival collections.</p>
        <p className="text-sm mt-2">Make sure your spreadsheet is published as a CSV and the first column contains EAD XML URLs.</p>
      </div>
    );
  }

  const maxShelfStack = boxes.reduce((max, box) => Math.max(max, box.shelfStack), -1);
  const shelfStacksIndices = Array.from({ length: maxShelfStack + 1 }, (_, i) => i);
  
  return (
    <div className="shelf-perspective w-full py-8 px-2 md:px-4">
      {repositoryName && <ShelfSign text={repositoryName} />}
      
      {boxes.length === 0 && repositoryName && (
         <div className="text-center py-10 text-gray-500">
            <p className="text-lg">No boxes found in the loaded EAD files for <span className="font-semibold text-gray-600">{repositoryName}</span>.</p>
            <p className="text-sm mt-1">Please check the EAD XML files or try different ones.</p>
         </div>
      )}

      {boxes.length > 0 && (
        <div className="flex overflow-x-auto pb-6 -mx-2.5"> {/* Horizontal scroll for shelf stacks */}
          {shelfStacksIndices.map(stackIndex => (
            <ShelfStackComponent 
              key={stackIndex} 
              stackIndex={stackIndex} 
              boxes={boxes} 
              onBoxClick={onBoxClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ArchivalDisplay;
