import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v from 'valibot';
import { savedRecipeSchema, type Recipe, type SavedRecipe } from '../../src/shared/types.ts';

/**
 * Saved recipes in `data/recipes.json` (gitignored). Owns ids, creation times, and newest-first order.
 * It does not validate recipe content; callers validate before saving.
 */

const recipesFilePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../data/recipes.json');

const recipeStoreFileSchema = v.object({
  recipes: v.array(savedRecipeSchema),
});

// Saves run one at a time, so two concurrent create-recipe calls cannot overwrite each other.
let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task);
  writeQueue = run.catch(() => undefined);
  return run;
}

function isNotFound(error: unknown): boolean {
  return error instanceof Error && 'code' in error && (error as NodeJS.ErrnoException).code === 'ENOENT';
}

async function readRecipeFile(): Promise<SavedRecipe[]> {
  let raw: string;
  try {
    raw = await fs.readFile(recipesFilePath, 'utf8');
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
  const parsed = v.safeParse(recipeStoreFileSchema, JSON.parse(raw));
  if (!parsed.success) {
    throw new Error('Invalid recipes store file');
  }
  return parsed.output.recipes;
}

async function writeRecipeFile(recipes: SavedRecipe[]): Promise<void> {
  await fs.mkdir(path.dirname(recipesFilePath), { recursive: true });
  // Write to a temp file, then rename, so a crash mid-write never leaves a half-written file.
  const tempPath = `${recipesFilePath}.${randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify({ recipes }, null, 2) + '\n', 'utf8');
  await fs.rename(tempPath, recipesFilePath);
}

export function saveRecipe(recipe: Recipe): Promise<SavedRecipe> {
  return withWriteLock(async () => {
    const recipes = await readRecipeFile();
    const saved: SavedRecipe = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      recipe,
    };
    recipes.push(saved);
    await writeRecipeFile(recipes);
    return saved;
  });
}

/** Newest first. Reversing before the stable sort keeps later saves first when timestamps tie. */
export async function listRecipes(): Promise<SavedRecipe[]> {
  const recipes = await readRecipeFile();
  return [...recipes].reverse().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
