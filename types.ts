export interface EadBoxContentItem {
  id: string;
  title: string;
  type: string; // e.g., 'file', 'item', 'folder'
}

export interface EadBox {
  id: string; // e.g., "collectionId-Box 1"
  label: string; // The label shown on the physical box visual, e.g. "Box 1"
  contents: EadBoxContentItem[];
  collectionId: string; // To link back to the source EAD/collection
  collectionTitle: string; // Title of the EAD Collection
}

export interface ParsedEadFile {
  id: string; // Unique ID for this EAD file processing (e.g., input URL hash)
  repositoryName: string;
  collectionTitle: string;
  boxes: EadBox[]; // Boxes derived from this single EAD file
}

// Represents a box ready for display, with layout info
export interface DisplayedBox extends EadBox {
  color: string; // Tailwind background color class
  textColor: string; // Tailwind text color class
  aisle: number; // Currently conceptual, always 0
  shelfStack: number; // The vertical stack of shelves it belongs to in an aisle
  shelfLevel: number; // 1-6 from bottom up
  positionOnShelf: number; // Order on that specific shelf level
}

export interface GSheetRow {
  eadUrl: string;
}
