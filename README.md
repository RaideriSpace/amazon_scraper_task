# 🚀 Amazon Scraper

This is a full-stack project for web scraping Amazon. It is divided into two main parts: a **backend** built with Node.js and Playwright to extract data, and a **frontend** using HTML, CSS, and JavaScript to display the results in a user-friendly interface.

## ✨ Key Features

-   **Robust Backend:** Utilizes Playwright to simulate real user navigation and extract data efficiently and safely.
-   **Captcha Detection:** Includes logic to identify when Amazon blocks a request with a Captcha.
-   **Fault Tolerance:** Manages timeouts and errors gracefully, ensuring the application does not hang indefinitely.
-   **Interactive Frontend:** A simple and responsive user interface that allows users to search for products, display results, and load more items dynamically.
-   **Dynamic Pagination:** The frontend manages the display of results in batches of 10, with a "Load More" button.

---

## 🛠️ Project Structure

The project is organized into two main folders:

-   `backend/`: Contains the server-side code (`index.js`), `package.json`, and the backend-specific `README.md`.
-   `frontend/`: Contains the client-side code (`index.html`), the script (`src/main.js`), the style sheet (`src/style.css`), and the frontend `package.json`.

### Prerequisites

You need to have [Node.js](https://nodejs.org/en/) (version 14 or higher) installed on your machine.

---

## 🚀 How to Run the Project

You will need to run the backend and the frontend in separate terminals.

### 1. Set Up and Start the Backend

1.  Navigate to the `backend/` folder in your terminal:
    ```bash
    cd backend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Start the server:
    ```bash
    npm start
    ```
    The backend will start on port `3000`. You should see the message: `🚀 Backend running at http://localhost:3000`.

### 2. Set Up and Start the Frontend

1.  In a **new terminal**, navigate to the `frontend/` folder:
    ```bash
    cd frontend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Start the Vite development server:
    ```bash
    npm run dev
    ```
    The frontend will start, typically on port `5173`. The terminal will provide the exact URL.

4.  Open the URL provided by Vite in your browser (`http://localhost:5173`) and start using the application!

---

## ⚙️ Project Dependencies

### Backend (`backend/package.json`)

-   **express**: Web framework for creating the server.
-   **cors**: Middleware for handling cross-origin requests.
-   **playwright**: Browser automation library for web scraping.

### Frontend (`frontend/package.json`)

-   **vite**: A modern and fast build tool for frontend development.

---

## ⚠️ Notes and Limitations

-   **Bot Detection:** Amazon has advanced systems for detecting scraping activity. Making too many requests in a short amount of time may result in IP blocks or Captcha detection.
-   **Page Structure:** The scraping code relies on the specific HTML structure of the Amazon search results page. If Amazon changes its CSS selectors, you will need to update the code in the `backend/index.js` file.