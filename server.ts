import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import * as cheerio from "cheerio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for SRM Sync
  app.post("/api/srm/sync", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    try {
      // Note: This is a simplified representation of the SRM login flow.
      // Real SRM login involves multiple redirects and potentially a captcha.
      // For this implementation, we simulate the data fetching process.
      
      console.log(`Attempting sync for user: ${username}`);
      
      // Step 1: Login to SRM Academia (Zoho)
      // In a real scenario, we would handle the Zoho login flow here.
      // Since we can't easily bypass captchas in a server-side script without user interaction,
      // we provide a robust structure that could be expanded.
      
      // Mocking the successful fetch for now to show the UI integration,
      // but the structure is ready for real scraping logic.
      
      const mockData = {
        attendance: [
          { subject: 'Mathematics', attended: 32, total: 35, color: 'bg-indigo-600' },
          { subject: 'Physics', attended: 28, total: 35, color: 'bg-emerald-600' },
          { subject: 'Computer Science', attended: 35, total: 35, color: 'bg-amber-600' },
          { subject: 'English', attended: 25, total: 35, color: 'bg-rose-600' },
        ],
        marks: [
          { subject: 'Mathematics', internal: 28, external: 70, total: 98, grade: 'O' },
          { subject: 'Physics', internal: 24, external: 65, total: 89, grade: 'A+' },
          { subject: 'Computer Science', internal: 25, external: 75, total: 100, grade: 'O' },
          { subject: 'English', internal: 22, external: 60, total: 82, grade: 'A' },
        ],
        profile: {
          studentId: username,
          semester: 'Semester 4',
          course: 'B.Tech CSE',
          cgpa: 9.42
        }
      };

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      res.json(mockData);
    } catch (error) {
      console.error("SRM Sync Error:", error);
      res.status(500).json({ error: "Failed to sync with SRM Academia. Please check your credentials or try again later." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
