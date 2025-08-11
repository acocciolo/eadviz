import { ParsedEadFile, EadBox, EadBoxContentItem } from '../types';

function generateRandomId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export async function parseEadFromUrl(eadUrl: string, uniqueCollectionPrefix: string): Promise<ParsedEadFile> {
  try {
    const response = await fetch(eadUrl, { headers: { 'Accept': 'application/xml, text/xml' }});
    if (!response.ok) {
      throw new Error(`Failed to fetch EAD XML from ${eadUrl}: ${response.statusText}`);
    }
    const xmlText = await response.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "application/xml");

    const parserErrorNode = xmlDoc.querySelector("parsererror");
    if (parserErrorNode) {
        console.error(`Error parsing XML from ${eadUrl}:`, parserErrorNode.textContent);
        throw new Error(`Error parsing XML content from ${eadUrl}. Check if it's valid XML.`);
    }

    const archdescNode = xmlDoc.querySelector("ead > archdesc");
    if (!archdescNode) throw new Error(`Could not find <archdesc> in EAD from ${eadUrl}.`);

    const getElementText = (selector: string, parent: Element = archdescNode): string => {
        return parent.querySelector(selector)?.textContent?.trim() || "";
    }

    const repositoryName = getElementText("did > repository > corpname") || getElementText("did > repository > name") || "Unknown Repository";
    const collectionTitle = getElementText("did > unittitle") || `Collection from ${eadUrl.split('/').pop()}`;

    const boxesMap = new Map<string, { label: string, contents: EadBoxContentItem[], collectionTitle: string }>();

    const componentSelectors = Array.from({length: 12}, (_, i) => `c${String(i+1).padStart(2, '0')}`).join(', '); // c01, c02 ... c12
    const allComponents = Array.from(archdescNode.querySelectorAll(`dsc > c, dsc > ${componentSelectors}`));

    for (const compElement of allComponents) {
      const didElement = compElement.querySelector(":scope > did"); // :scope ensures direct child
      if (!didElement) continue;

      const containerElement = didElement.querySelector("container[type='box']");
      const unitTitle = didElement.querySelector("unittitle")?.textContent?.trim() || "Untitled Component";
      const componentId = compElement.getAttribute('id') || `comp-${generateRandomId()}`;
      const componentLevel = compElement.getAttribute('level') || 'item';

      if (containerElement) {
        const boxNumberFromText = containerElement.textContent?.trim();
        const boxLabelFromAttr = containerElement.getAttribute('label')?.trim();
        
        let boxIdentifier = boxLabelFromAttr || boxNumberFromText;
        if (!boxIdentifier) continue; // Skip if no usable box identifier

        // Normalize box ID: "Box 1", "Box A", etc.
        boxIdentifier = `Box ${boxIdentifier.replace(/^box\s*/i, '')}`; 
        const boxDisplayLabel = boxIdentifier;

        if (!boxesMap.has(boxIdentifier)) {
          boxesMap.set(boxIdentifier, { label: boxDisplayLabel, contents: [], collectionTitle });
        }
        const currentBox = boxesMap.get(boxIdentifier)!;
        
        currentBox.contents.push({ id: componentId, title: unitTitle, type: componentLevel });

        // Add direct sub-components (like items within a folder that is in a box)
        const directSubComponents = Array.from(compElement.querySelectorAll(":scope > c, :scope > c01, :scope > c02, :scope > c03")); // Limit depth for simplicity
         for (const subComp of directSubComponents) {
            const subDid = subComp.querySelector(":scope > did");
            const subUnittitle = subDid?.querySelector("unittitle")?.textContent?.trim();
            if (subUnittitle) {
                currentBox.contents.push({
                    id: subComp.getAttribute('id') || `item-${generateRandomId()}`,
                    title: subUnittitle,
                    type: subComp.getAttribute('level') || 'item'
                });
            }
         }
      }
    }
    
    const resultingBoxes: EadBox[] = [];
    for (const [boxMapKey, boxData] of boxesMap.entries()) {
      resultingBoxes.push({
        id: `${uniqueCollectionPrefix}-${boxMapKey.replace(/\s+/g, '-')}`, // e.g. collection-0-Box-1
        label: boxData.label, // "Box 1"
        contents: boxData.contents,
        collectionId: uniqueCollectionPrefix,
        collectionTitle: boxData.collectionTitle
      });
    }
    
    // If no boxes are found via <container type="box">, create one virtual box for the whole collection?
    if (resultingBoxes.length === 0 && allComponents.length > 0) {
        const virtualBoxContents: EadBoxContentItem[] = [];
        allComponents.forEach(comp => {
            const did = comp.querySelector(":scope > did");
            const title = did?.querySelector("unittitle")?.textContent?.trim();
            if (title) {
                virtualBoxContents.push({
                    id: comp.getAttribute('id') || `vitem-${generateRandomId()}`,
                    title: title,
                    type: comp.getAttribute('level') || 'collection content'
                });
            }
        });
        if (virtualBoxContents.length > 0) {
            resultingBoxes.push({
                id: `${uniqueCollectionPrefix}-virtual-box`,
                label: "Collection Contents",
                contents: virtualBoxContents,
                collectionId: uniqueCollectionPrefix,
                collectionTitle: collectionTitle
            });
        }
    }


    return {
      id: uniqueCollectionPrefix,
      repositoryName,
      collectionTitle,
      boxes: resultingBoxes,
    };

  } catch (error) {
    console.error(`Error processing EAD from ${eadUrl}:`, error);
    if (error instanceof Error) {
       throw error; // Re-throw if already an Error object
    }
    // Wrap other types of thrown values (e.g. strings) in an Error object
    throw new Error(`An unexpected error occurred while processing EAD: ${eadUrl}. Detail: ${String(error)}`);
  }
}
