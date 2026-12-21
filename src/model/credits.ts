// Visible glTF data attribution, ordered by descending number of visible tiles.
export function creditsFor(lines: Iterable<string>) {
  const counts = new Map<string, number>()
  for (const line of lines) {
    if (typeof line !== 'string') continue
    for (const value of new Set(
      line
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
    ))
      counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([s]) => s)
    .join('; ')
}
