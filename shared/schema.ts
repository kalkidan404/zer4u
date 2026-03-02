import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, timestamp, varchar, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  analysis: text("analysis"),
  riskScore: integer("risk_score"),
  riskLevel: text("risk_level"), // "Low", "Moderate", "High"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const evidenceFiles = pgTable("evidence_files", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  entryId: integer("entry_id").references(() => journalEntries.id),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trustedContacts = pgTable("trusted_contacts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  email: text("email").notNull(),
  inactivityPeriodDays: integer("inactivity_period_days").notNull().default(7),
  lastActive: timestamp("last_active").defaultNow().notNull(),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).pick({ content: true });
export const insertEvidenceFileSchema = createInsertSchema(evidenceFiles).pick({ entryId: true, url: true, filename: true, fileType: true });
export const insertTrustedContactSchema = createInsertSchema(trustedContacts).pick({ email: true, inactivityPeriodDays: true });

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;

export type EvidenceFile = typeof evidenceFiles.$inferSelect;
export type InsertEvidenceFile = z.infer<typeof insertEvidenceFileSchema>;

export type TrustedContact = typeof trustedContacts.$inferSelect;
export type InsertTrustedContact = z.infer<typeof insertTrustedContactSchema>;
