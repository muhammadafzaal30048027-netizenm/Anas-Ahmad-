import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Matchmaker will use mock responses.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Fallback mock matchmaker responses if API key is missing
const fallbackMatches = [
  {
    book: {
      title: "The Great Catsby",
      author: "F. Scott Fitzgerald",
      genre: "Classic Fiction",
      description: "A story of passion, ambition, and the luxurious, lazy life of a cat with grand dreams on Long Island.",
      whyMatchesReader: "Perfect for readers who love sweeping narratives with high society and dramatic paws."
    },
    petMatch: {
      item: "Sherlock Bones custom cotton bandana",
      vibeMatch: "For the intellectual, sleek observer",
      description: "A gorgeous emerald green bandana displaying small books and gold paw prints."
    },
    cozyVerdict: "Read this as your pet rolls around in our quiet, plush garden corner in Gulberg III, Lahore, with a warm Puppuccino nearby!"
  },
  {
    book: {
      title: "Sherlock Bones & The Hound of the Baskervilles",
      author: "Arthur Conan Doyle",
      genre: "Mystery / Thriller",
      description: "A fast-paced thrilling hunt across stormy moors to solve an ancient family curse.",
      whyMatchesReader: "For when you want suspense and clever deductions to keep you on the edge of your seat."
    },
    petMatch: {
      item: "Paws & Read premium interactive squeeze puzzle toy",
      vibeMatch: "For hyperactive, highly curious sniffers",
      description: "Keep your pup occupied while you flip the pages in absolute peace."
    },
    cozyVerdict: "Pair this with a deep-aroma hazelnut latte while your companion solves their chew-toy riddle under the Lahore winter sun."
  }
];

// AI Matchmaker Endpoint
app.post("/api/matchmaker", async (req, res) => {
  try {
    const { readingInterest, petVibe } = req.body;

    if (!readingInterest || !petVibe) {
      return res.status(400).json({ error: "Please provide both your reading interest and your pet's vibe." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Return a random fallback response but personalize it slightly to avoid boring static mock
      const mockResult = { ...fallbackMatches[Math.floor(Math.random() * fallbackMatches.length)] };
      mockResult.cozyVerdict = `[Demo Mode] Connecting your love for "${readingInterest}" and your pet's "${petVibe}" vibe in Lahore! ${mockResult.cozyVerdict}`;
      return res.json(mockResult);
    }

    const systemPrompt = `You are the senior AI Librarian & Pet Concierge at "Books and Paws Lahore", a beautiful pet-friendly literary garden cafe in Lahore, Pakistan.
We curate customized book-and-pet pairs.
Recommend:
1. A real or thematic Book suggestion (title, author, genre, a brief engaging description, and why it matches their interest: "${readingInterest}").
2. A styled pet accessory, chew toy, or cafe item that fits their pet's vibe: "${petVibe}" (e.g. custom check bandanas, literary bow-ties, organic catnip teas, puppuccinos, crinkly cat books).
3. A cozy Lahori verdict (mentioning warm, leafy Lahore cafe vibes, rooftop reading, or comforting chai/treats).

Respond ONLY with a valid JSON block containing no extra text or markdown formatting outside the JSON, adhering fully to this exact schema (no additional properties):
{
  "book": {
    "title": "string",
    "author": "string",
    "genre": "string",
    "description": "string",
    "whyMatchesReader": "string"
  },
  "petMatch": {
    "item": "string",
    "vibeMatch": "string",
    "description": "string"
  },
  "cozyVerdict": "string"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemPrompt },
        { text: `Create a customized match. Reader Loves: "${readingInterest}". Pet Vibe: "${petVibe}".` }
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.8
      }
    });

    const textOutput = response.text || "";
    try {
      const parsed = JSON.parse(textOutput.trim());
      res.json(parsed);
    } catch (parseErr) {
      console.error("Failed to parse Gemini JSON output:", textOutput, parseErr);
      // Fallback: build a simple custom object if something went wrong in formatting
      res.json({
        book: {
          title: `Tales of ${readingInterest || "Adventure"}`,
          author: "Classic Curated",
          genre: "Curated Choice",
          description: "An exceptionally fitting story chosen specially for premium Lahori book lovers.",
          whyMatchesReader: `Directly caters to your passion for ${readingInterest}.`
        },
        petMatch: {
          item: "Handcrafted Lahori Bookish Collar",
          vibeMatch: `Vibe-match for your active ${petVibe}`,
          description: "Comfortable organic fabric collar with mini newspaper prints."
        },
        cozyVerdict: "Curl up in our sunlit veranda in Lahore with a cup of Kashmiri tea and your wonderful friend!"
      });
    }

  } catch (error: any) {
    console.error("Matchmaker API Error:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Setup Vite Dev Server / Static files handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Books & Paws Lahore server active on http://localhost:${PORT}`);
  });
}

startServer();
