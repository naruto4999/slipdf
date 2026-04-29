function parsePositiveInteger(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  return parsed > 0 ? parsed : null;
}

export function parsePageRangeInput(input: string, totalPages: number): number[] {
  if (!input.trim()) {
    throw new Error("Enter one or more page numbers or ranges.");
  }

  const parsedPages = new Set<number>();

  for (const token of input.split(",")) {
    const trimmed = token.trim();
    if (!trimmed) {
      continue;
    }

    if (trimmed.includes("-")) {
      const [startText, endText] = trimmed.split("-").map((part) => part.trim());
      const start = parsePositiveInteger(startText);
      const end = parsePositiveInteger(endText);

      if (start === null || end === null || start > end) {
        throw new Error(`Invalid range: ${trimmed}`);
      }

      if (end > totalPages) {
        throw new Error(`Range exceeds document length: ${trimmed}`);
      }

      for (let page = start; page <= end; page += 1) {
        parsedPages.add(page - 1);
      }

      continue;
    }

    const page = parsePositiveInteger(trimmed);
    if (page === null) {
      throw new Error(`Invalid page number: ${trimmed}`);
    }

    if (page > totalPages) {
      throw new Error(`Page exceeds document length: ${trimmed}`);
    }

    parsedPages.add(page - 1);
  }

  if (parsedPages.size === 0) {
    throw new Error("Enter one or more page numbers or ranges.");
  }

  return Array.from(parsedPages).sort((left, right) => left - right);
}
