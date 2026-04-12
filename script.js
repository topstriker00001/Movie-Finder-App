// Configuration
const API_KEY = "c36dd215";
const BASE_URL = "https://www.omdbapi.com/";

// DOM Element References
const elements = {
  searchInput: document.getElementById("searchInput"),
  genreFilter: document.getElementById("genreFilter"),
  searchBtn: document.getElementById("searchBtn"),
  moviesContainer: document.getElementById("moviesContainer"),
  statusMessage: document.getElementById("statusMessage"),
  sorting:document.getElementById("sorting")

  


};


// Application Initialization
function initApp() {
  elements.searchBtn.addEventListener("click", handleSearch);
  elements.searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSearch();
  });
}

/**
 * Main handler triggered on search action
 */
async function handleSearch() {
  const query = elements.searchInput.value.trim();
  const selectedGenre = elements.genreFilter.value;

  if (!query) {
    showStatus("Please enter a movie name to search.");
    return;
  }

  showStatus(`Searching for "${query}"...`);
  clearMovies();

  try {
    const searchData = await fetchMoviesBySearch(query);
    
    if (!searchData || !searchData.Search) {
      showStatus(`No results found for "${query}".`);
      return;
    }

    showStatus("Fetching full details...");
    
    const detailedMovies = await fetchDetailedMovies(searchData.Search);
    const filteredMovies = filterMoviesByGenre(detailedMovies, selectedGenre);
    const sortedMovies = sortMovies(filteredMovies, elements.sorting.value);


    if (filteredMovies.length === 0) {
      showStatus(`No movies found matching the genre "${selectedGenre}".`);
      return;
    }

    clearStatus();
    renderMovies(sortedMovies);

  } catch (error) {
    console.error("Movie search error:", error);
    showStatus("An error occurred while fetching movies. Please check your connection.");
  }
}

/**
 * Fetch basic movie list from OMDB Search endpoint
 */
async function fetchMoviesBySearch(query) {
  const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error("Network response was not ok");
  return response.json();
}


async function fetchDetailedMovies(movies) {
  const fetchPromises = movies.map(async (movie) => {
    const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${movie.imdbID}`);
    if (!response.ok) throw new Error(`Fetch failed for ID ${movie.imdbID}`);
    return response.json();
  });

  return Promise.all(fetchPromises);
}

/**
 * Filter movies by the specified genre string
 */
function filterMoviesByGenre(movies, genre) {
  if (!genre) return movies; // Return all if no genre specified
  
  return movies.filter(movie => {
    // OMDB provides genre as a comma-separated string: "Action, Sci-Fi"
    if (!movie.Genre || movie.Genre === "N/A") return false;
    
    const movieGenres = movie.Genre.split(',').map(g => g.trim());
    return movieGenres.includes(genre);
  });
}
function sortMovies(movies, option) {
  if (!option) return movies;

  return [...movies].sort((a, b) => {
    if (option === "ascending") {
      return parseInt(a.Year) - parseInt(b.Year);
    }

    if (option === "descending") {
      return parseInt(b.Year) - parseInt(a.Year);
    }

    if (option === "rating") {
      return parseFloat(b.imdbRating || 0) - parseFloat(a.imdbRating || 0);
    }
  });}








function renderMovies(movies) {
  const htmlContent = movies.map(movie => {
    const posterUrl = movie.Poster !== "N/A" 
      ? movie.Poster 
      : 'https://placehold.co/300x450/1e293b/94a3b8?text=No+Poster';
    
    
    const genreHtml = movie.Genre !== "N/A" 
      ? movie.Genre.split(',')
          .slice(0, 3)
          .map(g => `<span class="movie-genre">${g.trim()}</span>`)
          .join('')
      : '<span class="movie-genre">Unknown</span>';

    const rating = movie.imdbRating !== "N/A" ? movie.imdbRating : "-";

    return `
      <div class="movie-card">
        <div class="card-image-wrapper">
          <img src="${posterUrl}" alt="${movie.Title}" loading="lazy" onerror="this.src='https://placehold.co/300x450/1e293b/94a3b8?text=Image+Error'">
        </div>
        <div class="card-content">
          <div>
            <h3 class="movie-title" title="${movie.Title}">${movie.Title}</h3>
            <div class="movie-details">
              <span>📅 ${movie.Year}</span>
              <span>⭐ ${rating}/10</span>
            </div>
          </div>
          <div class="movie-meta-info">
            ${genreHtml}
          </div>
        </div>
      </div>
    `;
  }).join("");

  elements.moviesContainer.innerHTML = htmlContent;
}

// UI Helpers
function showStatus(text) {
  elements.statusMessage.textContent = text;
}

function clearStatus() {
  elements.statusMessage.textContent = "";
}

function clearMovies() {
  elements.moviesContainer.innerHTML = "";
}

// Start application
initApp();