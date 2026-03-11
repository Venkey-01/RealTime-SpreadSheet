export const evaluateFormula = (
  formula: string,
  getCellValue: (cellId: string) => string,
  visited: Set<string> = new Set()
): string => {
  if (!formula || !formula.startsWith('=')) return formula;

  const expression = formula.substring(1).toUpperCase().replace(/\s+/g, '');

  try {
    // 1. Handle SUM function: =SUM(A1:A5)
    const sumMatch = expression.match(/^SUM\(([A-Z]+[0-9]+):([A-Z]+[0-9]+)\)$/);
    if (sumMatch) {
      const startCell = sumMatch[1];
      const endCell = sumMatch[2];
      const cells = getRange(startCell, endCell);
      
      const sum = cells.reduce((acc, cellId) => {
        if (visited.has(cellId)) return acc; // Prevent infinite loops
        
        let cellResolved = getCellValue(cellId);
        if (cellResolved.startsWith('=')) {
          const newVisited = new Set(visited);
          newVisited.add(cellId);
          cellResolved = evaluateFormula(cellResolved, getCellValue, newVisited);
        }
        
        return acc + (parseFloat(cellResolved) || 0);
      }, 0);
      return sum.toString();
    }

    // 2. Handle Simple Arithmetic (=A1+B1)
    const parsedExpression = expression.replace(/[A-Z]+[0-9]+/g, (match) => {
      if (visited.has(match)) return '0'; // Prevent infinite loops
      
      let cellResolved = getCellValue(match);
      if (cellResolved.startsWith('=')) {
        const newVisited = new Set(visited);
        newVisited.add(match);
        cellResolved = evaluateFormula(cellResolved, getCellValue, newVisited);
      }
      return (parseFloat(cellResolved) || 0).toString();
    });

    if (/^[0-9+\-*/().]+$/.test(parsedExpression)) {
        // eslint-disable-next-line no-new-func
        return new Function(`return ${parsedExpression}`)().toString();
    }
    
    return '#ERROR!';
  } catch (e) {
    return '#ERROR!';
  }
};

const getRange = (start: string, end: string): string[] => {
  const startCol = start.match(/[A-Z]+/)![0];
  const startRow = parseInt(start.match(/[0-9]+/)![0]);
  const endCol = end.match(/[A-Z]+/)![0];
  const endRow = parseInt(end.match(/[0-9]+/)![0]);
  
  const range = [];
  for (let c = startCol.charCodeAt(0); c <= endCol.charCodeAt(0); c++) {
    for (let r = startRow; r <= endRow; r++) {
      range.push(`${String.fromCharCode(c)}${r}`);
    }
  }
  return range;
};
