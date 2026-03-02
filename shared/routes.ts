import { z } from 'zod';
import { insertJournalEntrySchema, insertEvidenceFileSchema, insertTrustedContactSchema, journalEntries, evidenceFiles, trustedContacts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  journal: {
    list: {
      method: 'GET' as const,
      path: '/api/journal' as const,
      responses: {
        200: z.array(z.custom<typeof journalEntries.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/journal' as const,
      input: insertJournalEntrySchema,
      responses: {
        201: z.custom<typeof journalEntries.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/journal/:id' as const,
      input: insertJournalEntrySchema.partial(),
      responses: {
        200: z.custom<typeof journalEntries.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/journal/:id' as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  evidence: {
    list: {
      method: 'GET' as const,
      path: '/api/evidence' as const,
      responses: {
        200: z.array(z.custom<typeof evidenceFiles.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/evidence' as const,
      input: insertEvidenceFileSchema,
      responses: {
        201: z.custom<typeof evidenceFiles.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  trustedContact: {
    get: {
      method: 'GET' as const,
      path: '/api/trusted-contact' as const,
      responses: {
        200: z.custom<typeof trustedContacts.$inferSelect>().nullable(),
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/trusted-contact' as const,
      input: insertTrustedContactSchema,
      responses: {
        200: z.custom<typeof trustedContacts.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    trigger: {
      method: 'POST' as const,
      path: '/api/trusted-contact/trigger' as const,
      responses: {
        200: z.object({ message: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  analysis: {
    analyze: {
      method: 'POST' as const,
      path: '/api/analyze' as const,
      responses: {
        200: z.object({ analysis: z.string() }),
        401: errorSchemas.unauthorized,
        500: errorSchemas.internal,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type JournalListResponse = z.infer<typeof api.journal.list.responses[200]>;
export type EvidenceListResponse = z.infer<typeof api.evidence.list.responses[200]>;
export type TrustedContactResponse = z.infer<typeof api.trustedContact.get.responses[200]>;
