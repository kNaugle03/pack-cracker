import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { MtgSetJsonFile } from "./mtgSet.types";

const SETS_DIR = path.resolve(
  process.cwd(),
  "src",
  "data",
  "mtg",
  "sets"
);

export class MtgSetFileStore {
  private normalizeSetCode(setCode: string): string {
    return setCode.trim().toLowerCase();
  }

  private getFilePath(setCode: string): string {
    const normalizedSetCode = this.normalizeSetCode(setCode);
    return path.join(SETS_DIR, `${normalizedSetCode}.json`);
  }

  getFileUrl(setCode: string): string {
    const normalizedSetCode = this.normalizeSetCode(setCode);
    return `/data/mtg/sets/${normalizedSetCode}.json`;
  }

  exists(setCode: string): boolean {
    return existsSync(this.getFilePath(setCode));
  }

  async read(setCode: string): Promise<MtgSetJsonFile> {
    const filePath = this.getFilePath(setCode);
    const rawJson = await readFile(filePath, "utf-8");

    return JSON.parse(rawJson) as MtgSetJsonFile;
  }

  async write(setCode: string, data: MtgSetJsonFile): Promise<void> {
    await mkdir(SETS_DIR, { recursive: true });

    const filePath = this.getFilePath(setCode);
    const json = JSON.stringify(data, null, 2);

    await writeFile(filePath, json, "utf-8");
  }
}

export const mtgSetFileStore = new MtgSetFileStore();