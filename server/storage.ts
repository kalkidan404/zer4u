import { db } from "./db";
import { 
  journalEntries, 
  evidenceFiles, 
  trustedContacts,
  type JournalEntry,
  type InsertJournalEntry,
  type EvidenceFile,
  type InsertEvidenceFile,
  type TrustedContact,
  type InsertTrustedContact
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  getJournalEntry(userId: string, id: number): Promise<JournalEntry | undefined>;
  createJournalEntry(userId: string, entry: InsertJournalEntry & { analysis?: string, riskScore?: number, riskLevel?: string }): Promise<JournalEntry>;
  updateJournalEntry(userId: string, id: number, entry: Partial<JournalEntry>): Promise<JournalEntry | undefined>;
  deleteJournalEntry(userId: string, id: number): Promise<void>;

  getEvidenceFiles(userId: string): Promise<EvidenceFile[]>;
  createEvidenceFile(userId: string, file: InsertEvidenceFile): Promise<EvidenceFile>;

  getTrustedContact(userId: string): Promise<TrustedContact | undefined>;
  updateTrustedContact(userId: string, contact: InsertTrustedContact): Promise<TrustedContact>;
}

export class DatabaseStorage implements IStorage {
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries).where(eq(journalEntries.userId, userId)).orderBy(desc(journalEntries.createdAt));
  }

  async getJournalEntry(userId: string, id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db.select().from(journalEntries).where(and(eq(journalEntries.userId, userId), eq(journalEntries.id, id)));
    return entry;
  }

  async createJournalEntry(userId: string, entry: InsertJournalEntry & { analysis?: string, riskScore?: number, riskLevel?: string }): Promise<JournalEntry> {
    const [newEntry] = await db.insert(journalEntries).values({ ...entry, userId }).returning();
    return newEntry;
  }

  async updateJournalEntry(userId: string, id: number, entry: Partial<JournalEntry>): Promise<JournalEntry | undefined> {
    const [updated] = await db.update(journalEntries)
      .set({ ...entry, updatedAt: new Date() })
      .where(and(eq(journalEntries.userId, userId), eq(journalEntries.id, id)))
      .returning();
    return updated;
  }

  async deleteJournalEntry(userId: string, id: number): Promise<void> {
    await db.delete(journalEntries).where(and(eq(journalEntries.userId, userId), eq(journalEntries.id, id)));
  }

  async getEvidenceFiles(userId: string): Promise<EvidenceFile[]> {
    return await db.select().from(evidenceFiles).where(eq(evidenceFiles.userId, userId)).orderBy(desc(evidenceFiles.createdAt));
  }

  async createEvidenceFile(userId: string, file: InsertEvidenceFile): Promise<EvidenceFile> {
    const [newFile] = await db.insert(evidenceFiles).values({ ...file, userId }).returning();
    return newFile;
  }

  async getTrustedContact(userId: string): Promise<TrustedContact | undefined> {
    const [contact] = await db.select().from(trustedContacts).where(eq(trustedContacts.userId, userId));
    return contact;
  }

  async updateTrustedContact(userId: string, contact: InsertTrustedContact): Promise<TrustedContact> {
    const [updated] = await db.insert(trustedContacts)
      .values({ ...contact, userId })
      .onConflictDoUpdate({
        target: trustedContacts.userId,
        set: { ...contact }
      })
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
