export const MAX_SHELF_LEVELS = 6;
export const BOXES_PER_SHELF_FACE = 5; // How many boxes fit horizontally on one shelf level in a stack before wrapping to next stack.

// Paired background and text colors for collections
export const COLLECTION_VISUALS: {bg: string, text: string}[] = [
  { bg: 'bg-sky-600', text: 'text-sky-100' },
  { bg: 'bg-emerald-600', text: 'text-emerald-100' },
  { bg: 'bg-amber-600', text: 'text-amber-100' },
  { bg: 'bg-rose-600', text: 'text-rose-100' },
  { bg: 'bg-fuchsia-600', text: 'text-fuchsia-100' },
  { bg: 'bg-indigo-600', text: 'text-indigo-100' },
  { bg: 'bg-lime-600', text: 'text-lime-100' },
  { bg: 'bg-cyan-600', text: 'text-cyan-100' },
  { bg: 'bg-sky-400', text: 'text-sky-50' },
  { bg: 'bg-emerald-400', text: 'text-emerald-50' },
  { bg: 'bg-amber-400', text: 'text-amber-50' },
  { bg: 'bg-rose-400', text: 'text-rose-50' },
  { bg: 'bg-fuchsia-400', text: 'text-fuchsia-50' },
  { bg: 'bg-indigo-400', text: 'text-indigo-50' },
  { bg: 'bg-lime-400', text: 'text-lime-50' },
  { bg: 'bg-cyan-400', text: 'text-cyan-50' },
];

export const PLACEHOLDER_EAD_URLS: string[] = [
 // Users would replace these with actual EAD XML URLs from their spreadsheet
 // For development, you might host some sample EAD XML files somewhere
 // e.g. "https://raw.githubusercontent.com/someuser/ead-samples/main/sample1.xml"
];
