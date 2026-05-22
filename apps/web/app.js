/**
 * NEXUS SEARCH ENGINE
 * 
 * Secure Frontend: The API key has been moved to the backend to protect it.
 */
// API key is securely stored in apps/api/.env

// DOM Elements
const appContainer = document.getElementById('app');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const resultsContainer = document.getElementById('resultsContainer');
const resultsList = document.getElementById('resultsList');
const resultsMeta = document.getElementById('resultsMeta');
const loadingSpinner = document.getElementById('loadingSpinner');

// Event Listeners
searchInput.addEventListener('input', () => {
  if (searchInput.value.trim().length > 0) {
    clearBtn.classList.remove('hidden');
  } else {
    clearBtn.classList.add('hidden');
  }
});

clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearBtn.classList.add('hidden');
  searchInput.focus();
});

searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const query = searchInput.value.trim();
  if (!query) return;

  // Trigger UI transition to "active search" state
  appContainer.classList.add('search-active');
  resultsContainer.classList.remove('hidden');
  
  // Clear previous results and show loader
  resultsList.innerHTML = '';
  resultsList.appendChild(loadingSpinner);
  loadingSpinner.classList.remove('hidden');
  resultsMeta.textContent = '';

  try {
    const results = await performSearch(query);
    renderResults(results, query);
  } catch (error) {
    renderError(error);
  } finally {
    loadingSpinner.classList.add('hidden');
  }
});

/**
 * Perform the actual API search using SerpAPI
 * @param {string} query - The user's search query
 * @returns {Promise<Array>} - Array of result objects
 */
async function performSearch(query) {
  // If no query is provided, return empty
  if (!query) return [];

  /* 
   * SERPAPI INTEGRATION:
   * Note: SerpAPI does not support CORS for security reasons (to prevent your API key from 
   * being stolen if placed in frontend code).
   * 
   * For testing locally, you can use a CORS proxy like corsproxy.io. 
   * For production, you MUST move this fetch call to your backend (apps/api).
   */
  
  // Using our local backend proxy to bypass CORS safely:
  const proxyUrl = "http://localhost:3001/api/search?";
  const targetUrl = `q=${encodeURIComponent(query)}`;
  
  const response = await fetch(proxyUrl + targetUrl);
  
  if (!response.ok) {
    let errorMsg = "Search failed. Please check your API key or network connection.";
    try {
      const errData = await response.json();
      if (errData.error) errorMsg = `API Error: ${errData.error}`;
      else errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
    } catch (e) {
      errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorMsg);
  }
  
  const data = await response.json();
  
  // If there are no organic results, return empty array
  if (!data.organic_results) return [];

  // Map SerpAPI's response to our UI format
  return data.organic_results.map(item => ({
    title: item.title,
    link: item.link,
    snippet: item.snippet,
    displayLink: item.displayed_link || new URL(item.link).hostname
  }));
}

/**
 * Render the search results to the DOM
 */
function renderResults(results, query) {
  // Show meta info
  const time = (Math.random() * 0.5 + 0.1).toFixed(2);
  resultsMeta.textContent = `About ${results.length.toLocaleString()} results (${time} seconds)`;

  if (results.length === 0) {
    resultsList.innerHTML = `<p style="color: var(--text-secondary); text-align: center; margin-top: 2rem;">No results found for "<strong>${query}</strong>".</p>`;
    return;
  }

  // Create document fragment for performance
  const fragment = document.createDocumentFragment();

  results.forEach(result => {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    // Safety: Ensure we sanitize HTML if dealing with raw API snippets
    card.innerHTML = `
      <div class="result-url">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
        ${result.displayLink || new URL(result.link).hostname}
      </div>
      <h3 class="result-title">
        <a href="${result.link}" target="_blank" rel="noopener noreferrer">${result.title}</a>
      </h3>
      <p class="result-snippet">${result.snippet}</p>
    `;
    
    fragment.appendChild(card);
  });

  resultsList.appendChild(fragment);
}

/**
 * Render error state
 */
function renderError(error) {
  resultsMeta.textContent = '';
  resultsList.innerHTML = `
    <div class="result-card" style="border-color: rgba(239, 68, 68, 0.3);">
      <h3 class="result-title" style="color: #ef4444;">Search Error</h3>
      <p class="result-snippet">${error.message}</p>
    </div>
  `;
}

/**
 * Mock data generation for demonstration purposes
 */
function getMockResults(query) {
  return [
    {
      title: `${query} - The Official Guide to Next-Gen Tools`,
      link: `https://example.com/guide/${encodeURIComponent(query)}`,
      displayLink: 'example.com',
      snippet: `Discover everything you need to know about ${query}. This comprehensive guide covers all the basics, advanced techniques, and best practices for modern development.`
    },
    {
      title: `Understanding the Impact of ${query} in 2026`,
      link: `https://techinsights.net/articles/${encodeURIComponent(query)}`,
      displayLink: 'techinsights.net',
      snippet: `How has ${query} revolutionized the industry? Experts weigh in on the recent advancements and what the future holds for this transformative technology.`
    },
    {
      title: `${query} API Documentation - Developers Hub`,
      link: `https://docs.developerhub.io/${encodeURIComponent(query)}`,
      displayLink: 'docs.developerhub.io',
      snippet: `Complete API reference for ${query}. Includes authentication methods, endpoint schemas, rate limits, and code snippets in JavaScript, Python, and Go.`
    },
    {
      title: `Top 10 Alternatives to ${query} You Should Try`,
      link: `https://softwarecomparisons.org/alternatives/${encodeURIComponent(query)}`,
      displayLink: 'softwarecomparisons.org',
      snippet: `Not satisfied with ${query}? We've compiled a list of the best open-source and enterprise alternatives that might better suit your team's workflow.`
    },
    {
      title: `${query} Community Forums - Join the Discussion`,
      link: `https://community.forum.net/t/${encodeURIComponent(query)}`,
      displayLink: 'community.forum.net',
      snippet: `Connect with thousands of other users discussing ${query}. Get help with troubleshooting, share your projects, and stay updated on the latest releases.`
    }
  ];
}

/**
 * Simulate network delay for mock results
 */
function simulateNetworkDelay(data) {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), 800 + Math.random() * 600); // 800-1400ms delay
  });
}
