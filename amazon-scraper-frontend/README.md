# 🚀 Amazon Scraper Frontend

This is the frontend of your Amazon web scraping application. It's a simple single-page application that interacts with a backend API to fetch and display product data.

## ✨ Features

-   **User-Friendly Interface:** A clean, dark-themed UI for searching products.
-   **Dynamic Results Display:** Fetches and renders product data dynamically from a backend API.
-   **Pagination:** Displays results in increments of 10, with a "Load More" button to fetch additional items.
-   **Robust Error Handling:** Provides clear feedback to the user for loading states, network errors, and backend-reported issues like Captchas.
-   **Modern Development Setup:** Uses **Vite** for a fast and efficient development experience.

## 🛠️ Project Setup

Make sure you have Node.js installed in your environment.

1.  **Clone the repository:**
    ```bash
    git clone [YOUR_REPOSITORY_URL]
    cd amazon-scraper-frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    This will install Vite and any other development dependencies.

## ▶️ Running Instructions

1.  **Start the Development Server:**
    In your terminal, execute the following command:
    ```bash
    npm run dev
    ```
    Vite will start a development server, usually on `http://localhost:5173`. You will see the URL in the console.

2.  **Open in Browser:**
    Open the URL provided by Vite in your browser. The application will be ready for you to enter a search keyword and interact with the backend API.

3.  **Backend Requirement:**
    This frontend is designed to work with a backend API running on `http://localhost:3000`. Ensure your backend server is running before using this application.

## 📦 Dependencies

-   `vite`: A modern build tool for frontend development.