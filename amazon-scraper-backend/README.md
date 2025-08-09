# 🚀 Amazon Scraper Backend

This is the backend for your web scraping application, built with Node.js and the Playwright library. It exposes a simple REST API that fetches products from Amazon based on a keyword and returns the results in JSON format.

## ✨ Features

-   **Amazon Scraping:** Searches for products based on a given keyword.
-   **Captcha Detection:** Includes heuristics to detect if Amazon requested a Captcha verification, returning a clear response to the client.
-   **Fault Tolerance:** Manages timeouts for both navigation and the API request, ensuring the server doesn't get stuck in case of failures.
-   **Simple REST API:** A single endpoint to perform the search.
-   **Containerization-Friendly:** Configured with security arguments (`--no-sandbox`) to run smoothly in container environments like Docker.

## 🛠️ Project Setup

Make sure you have Node.js installed in your environment.

1.  **Clone the repository:**
    ```bash
    git clone [YOUR_REPOSITORY_URL]
    cd playwright-amazon-scraper
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    This will install `express`, `cors`, and `playwright`, as well as the necessary browsers for Playwright's execution.

## ▶️ Running Instructions

1.  **Start the Server:**
    In your terminal, run the following command:
    ```bash
    npm start
    ```
    The server will start on port `3000` (or the port defined by the `PORT` environment variable). You will see the following message in the console:
    ```
    🚀 Backend running at http://localhost:3000
    ```

2.  **Test the API:**
    You can test the API endpoint using a tool like Postman, Insomnia, or directly in your browser.
    
    Open your browser and navigate to the URL below, replacing `[KEYWORD]` with the term you want to search for.
    
    ```
    http://localhost:3000/api/scrape?keyword=[KEYWORD]
    ```
    
    Example:
    ```
    http://localhost:3000/api/scrape?keyword=gaming+mouse
    ```

3.  **Integrate with the Frontend:**
    Your frontend (HTML/CSS/JS) should make a request to this endpoint to fetch the data and display it in the interface.
    
    ```javascript
    fetch('http://localhost:3000/api/scrape?keyword=gaming+mouse')
        .then(response => response.json())
        .then(data => console.log(data))
        .catch(error => console.error('Error:', error));
    ```

## ⚠️ Captcha Detection

Amazon has strict bot detection systems. If you make too many requests in a short period, the backend might detect a Captcha. The API will return a JSON object with `captcha: true` and a corresponding message.

```json
{
  "captcha": true,
  "results": [],
  "message": "Captcha detected by Amazon"
}
```

In this case, the only way to continue scraping is to either solve the Captcha manually or wait for a period before trying again.

## 📦 Dependencies

- `express`: Web framework for Node.js.
- `cors`: Middleware to enable CORS.
- `playwright`: Libraty for browser automation. 