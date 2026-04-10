import { IntakeResult, StagingEntry, RejectionReason } from "./types";
import { validatePdfFile } from "./validation";

export async function processFileIntake(
  files: File[],
  existingEntriesCount: number = 0
): Promise<IntakeResult> {
  const result: IntakeResult = {
    accepted: [],
    rejected: [],
  };

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const validation = await validatePdfFile(file);

    if (validation.status === "browser_safe") {
      const entry: StagingEntry = {
        id: crypto.randomUUID(),
        file,
        status: "browser_safe",
        order: existingEntriesCount + i,
      };
      result.accepted.push(entry);
    } else {
      result.rejected.push({
        file,
        reason: validation.reason as RejectionReason,
      });
    }
  }

  return result;
}

export function reorderEntries(
  entries: StagingEntry[],
  id: string,
  direction: "up" | "down"
): StagingEntry[] {
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return entries;
  if (direction === "up" && index === 0) return entries;
  if (direction === "down" && index === entries.length - 1) return entries;

  const newEntries = [...entries];
  const targetIndex = direction === "up" ? index - 1 : index + 1;

  // Swap order values
  const currentOrder = newEntries[index].order;
  newEntries[index].order = newEntries[targetIndex].order;
  newEntries[targetIndex].order = currentOrder;

  // Re-sort and normalize order if needed
  return newEntries.sort((a, b) => a.order - b.order);
}
