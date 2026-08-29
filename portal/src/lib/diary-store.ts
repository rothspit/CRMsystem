import { promises as fs } from "fs";
import path from "path";
import { seedDiaries } from "./seed";
import type { Diary } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DIARY_FILE = path.join(DATA_DIR, "diaries.json");

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DIARY_FILE);
  } catch {
    await fs.writeFile(DIARY_FILE, JSON.stringify(seedDiaries, null, 2), "utf8");
  }
}

export async function listDiaries(opts?: {
  storeId?: string;
  castId?: string;
  includeHidden?: boolean;
}): Promise<Diary[]> {
  await ensureFile();
  const raw = await fs.readFile(DIARY_FILE, "utf8");
  let items = JSON.parse(raw) as Diary[];
  if (!opts?.includeHidden) items = items.filter((d) => d.status === "published");
  if (opts?.storeId) items = items.filter((d) => d.storeId === opts.storeId);
  if (opts?.castId) items = items.filter((d) => d.castId === opts.castId);
  return items.sort(
    (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime(),
  );
}

export async function getDiaryById(id: string): Promise<Diary | undefined> {
  const all = await listDiaries({ includeHidden: true });
  return all.find((d) => d.id === id);
}

export async function appendDiary(diary: Diary): Promise<Diary> {
  await ensureFile();
  const raw = await fs.readFile(DIARY_FILE, "utf8");
  const items = JSON.parse(raw) as Diary[];
  items.unshift(diary);
  await fs.writeFile(DIARY_FILE, JSON.stringify(items, null, 2), "utf8");
  return diary;
}
