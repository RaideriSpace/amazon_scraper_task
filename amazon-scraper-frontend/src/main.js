// src/main.js
document.addEventListener("DOMContentLoaded", () => {
  // DOM element references
  const searchBtn = document.getElementById("searchBtn");
  const keywordInput = document.getElementById("keyword");
  const resultsDiv = document.getElementById("results");
  const loadMoreBtn = document.getElementById("loadMoreBtn");

  // State variables for pagination
  let allResults = [];
  let itemsToShow = 10;
  const itemsPerPage = 10;

  // Event listeners for user interactions
  searchBtn.addEventListener("click", handleSearch);
  keywordInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSearch();
  });
  loadMoreBtn.addEventListener("click", handleLoadMore);

  /**
   * Handles the search request when the search button is clicked or Enter is pressed.
   * Fetches data from the backend API and manages the UI state.
   */
  async function handleSearch() {
    const keyword = keywordInput.value.trim();
    if (!keyword) {
      alert("Please enter a keyword to search.");
      return;
    }

    // Update UI for loading state
    resultsDiv.innerHTML = '<p class="loading-message">Searching Amazon...</p>';
    searchBtn.disabled = true;
    loadMoreBtn.classList.add("hidden");

    // Implement a timeout for the fetch request using AbortController
    const controller = new AbortController();
    const signal = controller.signal;
    const FETCH_TIMEOUT = 28000;
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    try {
      const resp = await fetch(
        `http://localhost:3000/api/scrape?keyword=${encodeURIComponent(
          keyword
        )}`,
        { signal }
      );
      clearTimeout(timeoutId);

      // Handle non-200 HTTP responses
      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(
          `Server returned ${resp.status} ${resp.statusText} ${text}`
        );
      }

      const data = await resp.json();

      // Check for backend-reported captcha
      if (data.captcha) {
        resultsDiv.innerHTML =
          '<p class="error-message">Scraping was blocked by an Amazon captcha. Please try again later or adjust your network/proxy.</p>';
        return;
      }

      // Store all results and reset pagination state
      allResults = Array.isArray(data.results) ? data.results : [];
      itemsToShow = itemsPerPage;
      displayResults(allResults);
    } catch (err) {
      console.error("Error fetching data:", err);
      if (err.name === "AbortError") {
        resultsDiv.innerHTML = `<p class="error-message">Request timed out: the server took too long. Please try again.</p>`;
      } else {
        resultsDiv.innerHTML = `<p class="error-message">Error loading results. ${err.message}</p>`;
      }
    } finally {
      // Clear the timeout and re-enable the button regardless of success or failure
      clearTimeout(timeoutId);
      searchBtn.disabled = false;
    }
  }

  /**
   * Handles the "Load More" button click, incrementing the number of items to show.
   */
  function handleLoadMore() {
    itemsToShow += itemsPerPage;
    displayResults(allResults);
  }

  /**
   * Renders a subset of the results array to the DOM based on the pagination state.
   * @param {Array} results - The full array of scraped product data.
   */
  function displayResults(results) {
    if (!results || results.length === 0) {
      resultsDiv.innerHTML =
        '<p class="no-results-message">No results found.</p>';
      loadMoreBtn.classList.add("hidden");
      return;
    }

    // Clear previous results and render a slice of the full array
    resultsDiv.innerHTML = "";
    const itemsToRender = results.slice(0, itemsToShow);

    itemsToRender.forEach((item) => {
      const productDiv = document.createElement("div");
      productDiv.classList.add("product");

      const imageContainer = document.createElement("div");
      imageContainer.classList.add("product-image-container");
      const img = document.createElement("img");
      img.src = item.image || "https://via.placeholder.com/200?text=No+Image";
      img.alt = item.title || "Untitled Product";
      imageContainer.appendChild(img);

      productDiv.innerHTML = `
        <h3>${item.title || "Untitled Product"}</h3>
        <div class="product-info">
          <p class="rating">⭐ ${item.rating || "N/A"}</p>
          <p class="reviews">${item.reviews || "0"} reviews</p>
        </div>
      `;
      productDiv.prepend(imageContainer);
      resultsDiv.appendChild(productDiv);
    });

    // Show/hide the "Load More" button
    if (itemsToShow < results.length) loadMoreBtn.classList.remove("hidden");
    else loadMoreBtn.classList.add("hidden");
  }
});
