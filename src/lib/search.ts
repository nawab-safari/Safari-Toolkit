import type { ToolRegistryEntry } from '../data/tools';

/**
 * Lightweight Levenshtein edit distance for typo-tolerant search.
 */
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}

function scoreToken(queryToken: string, candidateText: string): number {
  if (candidateText.includes(queryToken)) return 10;

  const words = candidateText.split(/\s+/);
  let best = 0;

  for (const word of words) {
    if (!word) continue;
    const distance = levenshtein(queryToken, word);
    const maxAllowed = queryToken.length <= 3 ? 1 : queryToken.length <= 6 ? 2 : 3;
    if (distance <= maxAllowed) {
      const score = 8 - distance * 2;
      if (score > best) best = score;
    }
  }

  return best;
}

export function searchTools(
  tools: ToolRegistryEntry[],
  query: string,
  categoryNames: Map<string, string>
): ToolRegistryEntry[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return tools.slice(0, 6);

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  const scored = tools
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const desc = tool.description.toLowerCase();
      const cat = (categoryNames.get(tool.category) ?? tool.category).toLowerCase();
      const kw = tool.keywords.join(' ').toLowerCase();

      let total = 0;
      for (const token of tokens) {
        const tokenScore = Math.max(
          scoreToken(token, name) * 3,
          scoreToken(token, kw) * 2,
          scoreToken(token, cat) * 1.5,
          scoreToken(token, desc)
        );
        if (tokenScore === 0) return { tool, score: 0 };
        total += tokenScore;
      }

      if (name.startsWith(trimmed)) total += 15;
      return { tool, score: total };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.tool);
}
