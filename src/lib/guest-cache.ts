import type { Plush, Message, GuestEntry } from "@/data/types";
export type GuestProgress = {
  buddies: Plush[];
  activeId: string;
  background: "sunny" | "sage";
  favoriteIds: string[];
  conversations: Record<string, Message[]>;
  notes: Record<string, GuestEntry[]>;
};
type Stored = {
  version: 1;
  friendshipReset?: 1;
  progress: GuestProgress;
  photos: Record<string, Blob>;
};
let writes: Promise<void> = Promise.resolve();
function openCache(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("companion-guest-progress", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("progress");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function store(value: Stored | null) {
  const db = await openCache();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("progress", "readwrite");
      const table = tx.objectStore("progress");
      if (value) table.put(value, "current");
      else table.delete("current");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
function replacePhotos<T>(input: T, replacements: Map<string, string>): T {
  return JSON.parse(
    JSON.stringify(input, (key, value) =>
      (key === "image" || key === "originalPhoto") && typeof value === "string"
        ? replacements.get(value) || value
        : value,
    ),
  );
}
export function saveGuestProgress(progress: GuestProgress): Promise<void> {
  // Capture Blob data immediately, before a reset or navigation revokes its URL.
  const urls = new Set<string>();
  JSON.stringify(progress, (key, value) => {
    if (
      (key === "image" || key === "originalPhoto") &&
      typeof value === "string" &&
      value.startsWith("blob:")
    )
      urls.add(value);
    return value;
  });
  const photos = Promise.all(
    [...urls].map(async (url) => {
      const result = await fetch(url);
      if (!result.ok) throw new Error("photo_cache_failed");
      return [url, await result.blob()] as const;
    }),
  );
  // Serialize writes so an older snapshot can never overwrite a newer reset.
  const next = writes
    .catch(() => {})
    .then(async () => {
      const replacements = new Map(
        [...urls].map((url, i) => [url, `cached-photo:${i}`]),
      );
      await store({
        version: 1,
        friendshipReset: 1,
        progress: replacePhotos(progress, replacements),
        photos: Object.fromEntries(
          (await photos).map(([url, blob]) => [replacements.get(url)!, blob]),
        ),
      });
    });
  // Attach a handler immediately even if a queued write hasn't reached the photo promise.
  void photos.catch(() => {});
  writes = next;
  return next;
}
export function clearGuestProgress() {
  writes = writes.catch(() => {}).then(() => store(null));
  return writes;
}
export async function loadGuestProgress(): Promise<{
  progress: GuestProgress;
  urls: string[];
} | null> {
  await writes.catch(() => {});
  const db = await openCache();
  let stored: Stored | undefined;
  try {
    stored = await new Promise((resolve, reject) => {
      const request = db
        .transaction("progress")
        .objectStore("progress")
        .get("current");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
  if (
    !stored ||
    stored.version !== 1 ||
    !Array.isArray(stored.progress?.buddies) ||
    !stored.progress.buddies.length
  )
    return null;
  // One-time correction of the original sample levels; later earned progress stays intact.
  if (stored.friendshipReset !== 1) {
    stored.progress.buddies = stored.progress.buddies.map(buddy =>
      buddy.id === "pooh" ? buddy : { ...buddy, friendshipLevel: 1 },
    );
  }
  const replacements = new Map(
    Object.entries(stored.photos).map(([key, blob]) => [
      key,
      URL.createObjectURL(blob),
    ]),
  );
  return {
    progress: replacePhotos(stored.progress, replacements),
    urls: [...replacements.values()],
  };
}
