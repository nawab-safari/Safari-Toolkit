export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Parses a 1-based page range string like "1-3, 5, 7-8" into 0-based page indices.
 */
export function parsePageRanges(input: string, maxPages: number): { indices: number[]; error: string | null } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { indices: [], error: 'Please enter at least one page number (for example: 1-3, 5).' };
  }

  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  const result = new Set<number>();

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages || start > end) {
        return {
          indices: [],
          error: `Range "${part}" is out of bounds. This PDF has ${maxPages} page${maxPages === 1 ? '' : 's'}.`,
        };
      }
      for (let p = start; p <= end; p++) result.add(p - 1);
      continue;
    }

    if (/^\d+$/.test(part)) {
      const page = Number(part);
      if (page < 1 || page > maxPages) {
        return {
          indices: [],
          error: `Page ${page} does not exist. This PDF has ${maxPages} page${maxPages === 1 ? '' : 's'}.`,
        };
      }
      result.add(page - 1);
      continue;
    }

    return {
      indices: [],
      error: `Could not understand "${part}". Use numbers and dashes like 1-3, 5.`,
    };
  }

  return { indices: Array.from(result).sort((a, b) => a - b), error: null };
}

export async function loadImageFromFile(file: File): Promise<{ bitmap: ImageBitmap; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  return { bitmap, width: bitmap.width, height: bitmap.height };
}
