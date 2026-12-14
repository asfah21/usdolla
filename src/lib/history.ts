import type { HistoryEntry } from "@/lib/dal";

export type HistoryGroup = {
  label: string;
  entries: HistoryEntry[];
};

function dayKey(date: Date) {
  return date.toDateString();
}

/**
 * Groups entries (already newest first) into Today / Yesterday / "Mon d" buckets.
 * Implemented outside the React tree so no clock read happens during render.
 */
export function groupHistoryByDay(entries: HistoryEntry[]): HistoryGroup[] {
  const today = new Date();
  const todayKey = dayKey(today);
  const yesterdayKey = dayKey(new Date(today.getTime() - 24 * 60 * 60 * 1000));

  const olderFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  const groups: HistoryGroup[] = [];
  const index = new Map<string, HistoryGroup>();

  for (const entry of entries) {
    const key = dayKey(entry.createdAt);
    const label =
      key === todayKey
        ? "Today"
        : key === yesterdayKey
          ? "Yesterday"
          : olderFormatter.format(entry.createdAt);

    let group = index.get(key);
    if (!group) {
      group = { label, entries: [] };
      index.set(key, group);
      groups.push(group);
    }

    group.entries.push(entry);
  }

  return groups;
}
