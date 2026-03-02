import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replit_integrations/auth";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import multer from "multer";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Authentication
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Example integrations
  registerAudioRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  app.get(api.journal.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const entries = await storage.getJournalEntries(userId);
    res.json(entries);
  });

  app.post(api.journal.create.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.journal.create.input.parse(req.body);
      
      // Real-time analysis
      let analysisResult = { analysis: "", riskScore: 0, riskLevel: "Low" };
      try {
        const aiResponse = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { 
              role: "system", 
              content: "You are a safety assistant. Analyze the journal entry for safety risks. Provide a risk score from 1 to 10 and a risk level (Low, Moderate, High). Also provide a brief analysis (max 2 sentences). Respond in JSON format: { \"analysis\": \"...\", \"riskScore\": 5, \"riskLevel\": \"Moderate\" }" 
            },
            { role: "user", content: input.content }
          ],
          response_format: { type: "json_object" }
        });
        const content = aiResponse.choices[0]?.message?.content;
        if (content) {
          analysisResult = JSON.parse(content);
        }
      } catch (aiErr) {
        console.error("AI Analysis failed:", aiErr);
      }

      const entry = await storage.createJournalEntry(userId, { 
        ...input, 
        analysis: analysisResult.analysis,
        riskScore: analysisResult.riskScore,
        riskLevel: analysisResult.riskLevel
      });

      // Safety action if threshold met
      if (analysisResult.riskScore >= 8) {
        const contact = await storage.getTrustedContact(userId);
        if (contact) {
          console.log(`[SAFETY ALERT] High risk detected for user ${userId}. Simulating alert to ${contact.email}`);
          // In a real app, send an actual email/SMS here
        }
      }

      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.journal.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.journal.update.input.parse(req.body);
      const entry = await storage.updateJournalEntry(userId, Number(req.params.id), input);
      if (!entry) {
        return res.status(404).json({ message: "Journal entry not found" });
      }
      res.json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.journal.delete.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteJournalEntry(userId, Number(req.params.id));
    res.status(204).send();
  });

  app.get(api.evidence.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const files = await storage.getEvidenceFiles(userId);
    res.json(files);
  });

  app.post(api.evidence.create.path, isAuthenticated, upload.single('file'), async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      // Simulate file upload logic. In a real app we'd save to cloud storage.
      const fileUrl = req.file ? `/uploads/${req.file.filename}` : "simulated_url";
      const filename = req.file ? req.file.originalname : "simulated_file.txt";
      const fileType = req.file ? req.file.mimetype : "text/plain";
      
      const file = await storage.createEvidenceFile(userId, {
        url: fileUrl,
        filename: filename,
        fileType: fileType,
        entryId: req.body.entryId ? Number(req.body.entryId) : undefined
      });
      res.status(201).json(file);
    } catch (err) {
      return res.status(400).json({ message: "Failed to upload file" });
    }
  });

  app.get(api.trustedContact.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const contact = await storage.getTrustedContact(userId);
    res.json(contact || null);
  });

  app.put(api.trustedContact.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.trustedContact.update.input.parse(req.body);
      const contact = await storage.updateTrustedContact(userId, input);
      res.json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.post(api.trustedContact.trigger.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const contact = await storage.getTrustedContact(userId);
    if (!contact) {
      return res.status(400).json({ message: "No trusted contact configured" });
    }
    // Simulate sending email
    res.json({ message: `Trigger activated. Email simulated to ${contact.email}` });
  });

  app.post(api.analysis.analyze.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const entries = await storage.getJournalEntries(userId);
    const last10 = entries.slice(0, 10).map(e => e.content).join("\n\n");
    
    if (!last10) {
      return res.status(400).json({ message: "No entries to analyze" });
    }

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: "You are a trauma-aware relationship safety assistant. Analyze the provided journal entries for patterns such as gaslighting, emotional manipulation, blame shifting, financial control, isolation attempts, and escalation of aggression. Do NOT diagnose. Do NOT accuse. Be neutral and factual. Respond in this structure:\n1. Detected Patterns (bullet points)\n2. Frequency Observations\n3. Escalation Trend (Low / Moderate / Increasing)\n4. Suggested Reflection Questions (3 questions)\n5. Reminder that this tool does not replace professional help." },
          { role: "user", content: last10 }
        ]
      });

      const analysis = response.choices[0]?.message?.content || "Could not generate analysis.";
      res.json({ analysis });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  return httpServer;
}
