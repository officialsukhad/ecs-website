interface Searchable {
  label: string;
  keywords: string;
}

/** Ranks matches at the start of the name first, then inside it, then in the description. */
export function searchResults<T extends Searchable>(items: T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items
    .map((item) => {
      const label = item.label.toLowerCase();
      const score = label.startsWith(needle)
        ? 0
        : label.includes(` ${needle}`)
          ? 1
          : label.includes(needle)
            ? 2
            : item.keywords.toLowerCase().includes(needle)
              ? 3
              : -1;
      return { item, score };
    })
    .filter(({ score }) => score >= 0)
    .sort((a, b) => a.score - b.score)
    .map(({ item }) => item);
}
