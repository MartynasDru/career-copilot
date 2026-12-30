import { notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import { companies } from "../../drizzle/schema";
import { db } from "./db";

const CompanyList = z
  .array(
    z.object({
      name: z.string().trim().min(1),
      board: z.enum(companies.board.enumValues),
      boardId: z.string().trim().min(1),
    }),
  )
  // An empty list would delete every company from the table.
  .min(1)
  .refine(
    (list) => new Set(list.map(({ name }) => name)).size === list.length,
    "Two companies have the same name",
  );

export type Company = z.infer<typeof CompanyList>[number];

/** Turns the text of data/companies.json into a list, or throws if something in it is wrong. */
export function parseCompanies(text: string): Company[] {
  const result = CompanyList.safeParse(JSON.parse(text));

  if (!result.success) {
    throw new Error(
      `data/companies.json is wrong:\n${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
}

/** Returns every company in the table. */
export async function getCompanies() {
  return db
    .select({
      id: companies.id,
      name: companies.name,
      board: companies.board,
      boardId: companies.boardId,
    })
    .from(companies)
    .orderBy(companies.id);
}

/** Makes the companies table match the list. Jobs of a removed company stay saved. */
export async function syncCompanies(list: Company[]) {
  // In a transaction either both steps are saved or neither is.
  return db.transaction(async (tx) => {
    const removed = await tx
      .delete(companies)
      .where(
        notInArray(
          companies.name,
          list.map(({ name }) => name),
        ),
      )
      .returning({ name: companies.name });

    await tx
      .insert(companies)
      .values(list)
      .onConflictDoUpdate({
        target: companies.name,
        // "excluded" is Postgres's name for the new row that met an existing one.
        set: {
          board: sql`excluded.board`,
          boardId: sql`excluded.board_id`,
        },
      });

    return { saved: list.length, removed: removed.length };
  });
}
