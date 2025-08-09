// index.js
import express from "express";
import cors from "cors";
import { chromium } from "playwright";

// Create an Express application instance.
const app = express();
// Define the server port, using the environment variable PORT or 3000 as default.
const PORT = process.env.PORT || 3000;
// Enable CORS (Cross-Origin Resource Sharing) to allow requests from other origins,
// such as your frontend running on a different port.
app.use(cors());

/**
 * Main function to perform web scraping on Amazon.
 * @param {string} keyword - The search keyword.
 * @param {number} timeoutMs - Total timeout for the scraping operation.
 * @returns {Promise<object>} An object with the results or error information.
 */
async function scrapeAmazon(keyword, timeoutMs = 25000) {
  let browser = null;
  let closed = false;

  // Function to safely close the browser instance.
  // Prevents errors if the browser is already closed.
  const safeClose = async () => {
    if (browser && !closed) {
      closed = true;
      try {
        await browser.close();
      } catch (e) {
        // Ignore closing errors, as the browser might have already been closed by a timeout, for example.
      }
    }
  };

  // Wrap the scraping logic in a Promise to allow for timeout control.
  const worker = (async () => {
    console.log(`[scrape] starting for "${keyword}"`);
    const url = `https://www.amazon.com/s?k=${encodeURIComponent(keyword)}`;

    // Launch the Chromium browser.
    browser = await chromium.launch({
      headless: true, // Run in "headless" mode (without a GUI), ideal for servers.
      // Arguments to run in environments like Docker, preventing sandbox errors.
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    // Create a new browser context with specific configurations.
    const context = await browser.newContext({
      // Set a User-Agent to simulate a real browser and avoid blocking.
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
      // Define the viewport size.
      viewport: { width: 1280, height: 800 },
    });

    const page = await context.newPage();

    // Navigate to the Amazon URL, waiting for the main DOM to load.
    // Specific timeout for this operation.
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });

    // --- Captcha Detection Logic ---
    // A crucial part for web scraping on Amazon, which often blocks bots.
    const captchaSelectors = [
      'form[action*="validateCaptcha"]',
      'form[action*="/errors/validateCaptcha"]',
      "#captchacharacters",
      'input[name="amzn-captcha-input"]',
      'img[alt*="captcha"]',
    ];
    // Iterate over known Captcha selectors.
    for (const sel of captchaSelectors) {
      if (await page.$(sel)) {
        console.warn(
          `[scrape] captcha detected for "${keyword}" (selector: ${sel})`
        );
        return {
          captcha: true,
          results: [],
          message: "Captcha detected by Amazon",
        };
      }
    }
    // Additional heuristic based on the page title or URL.
    if (
      (await page.title()).toLowerCase().includes("verify") ||
      (await page.url()).includes("captcha")
    ) {
      console.warn(`[scrape] captcha detected by title/url for "${keyword}"`);
      return {
        captcha: true,
        results: [],
        message: "Captcha detected by Amazon",
      };
    }

    // --- Wait for results and data extraction ---
    // Try to wait for the item selector to appear on the screen.
    try {
      await page.waitForSelector('[data-component-type="s-search-result"]', {
        timeout: 8000, // Short timeout for this wait, as the page should load quickly.
      });
    } catch (err) {
      // If the selector doesn't appear, it means the search returned no valid results.
      console.warn(`[scrape] results selector did not appear for "${keyword}"`);
      return {
        captcha: false,
        results: [],
        message: "No results found (selector did not appear)",
      };
    }

    // Extract all data from the found elements in the DOM.
    const results = await page.$$eval(
      '[data-component-type="s-search-result"]',
      (items) =>
        items.map((item) => {
          // Extract the title, with a fallback to null.
          // Tried different selectors to increase robustness.
          const title =
            item.querySelector("h2 span")?.textContent?.trim() || null;
          // Extract the rating.
          const rating =
            item.querySelector(".a-icon-alt")?.textContent?.trim() || null;
          // Extract the number of reviews, with alternative selectors.
          const reviewsEl =
            item.querySelector("a span.a-size-base") ||
            item.querySelector(".a-size-base.s-underline-text") ||
            null;
          const reviews = reviewsEl?.textContent?.trim() || null;
          // Extract the image URL, checking 'src' and 'data-src' for lazy-loaded images.
          const img = item.querySelector("img");
          const image = img?.src || img?.getAttribute("data-src") || null;
          return { title, rating, reviews, image };
        })
    );

    console.log(`[scrape] finished for "${keyword}" — ${results.length} items`);
    return { captcha: false, results };
  })();

  // --- Global Timeout Logic ---
  // Create a Promise that rejects with an error after `timeoutMs`.
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("SCRAPE_TIMEOUT")), timeoutMs)
  );

  try {
    // Race the worker Promise against the timeout Promise.
    // The one that resolves/rejects first will be the result.
    return await Promise.race([worker, timeout]);
  } finally {
    // Ensure the browser is closed, regardless of the outcome.
    await safeClose();
  }
}

// --- API Route ---
app.get("/api/scrape", async (req, res) => {
  const { keyword } = req.query;
  if (!keyword)
    return res.status(400).json({ error: "'keyword' parameter is required" });

  // Set a timeout for the server's HTTP response.
  // This prevents the client's request from hanging indefinitely.
  res.setTimeout(30000, () => {
    if (!res.headersSent)
      res.status(504).json({ error: "Request timeout (server)" });
  });

  try {
    const data = await scrapeAmazon(keyword, 25000);
    // Check if the response has already been sent before returning the data.
    if (!res.headersSent) return res.json(data);
  } catch (err) {
    console.error("[/api/scrape] error:", err.message);
    if (!res.headersSent) {
      if (err.message === "SCRAPE_TIMEOUT")
        return res.status(504).json({ error: "Scraping timeout" });
      return res.status(500).json({ error: err.message });
    }
  }
});

// Start the Express server.
app.listen(PORT, () =>
  console.log(`🚀 Backend running at http://localhost:${PORT}`)
);
