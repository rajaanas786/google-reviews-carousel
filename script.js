document.addEventListener("DOMContentLoaded", function () {
  const carousel = document.getElementById("carousel");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dotsContainer = document.getElementById("dotsContainer");
  const fetchReviewsBtn = document.getElementById("fetchReviewsBtn");
  const placeIdInput = document.getElementById("placeIdInput");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const placeInfo = document.getElementById("placeInfo");
  const placeName = document.getElementById("placeName");
  const placeRating = document.getElementById("placeRating");
  const placeUserRatingsTotal = document.getElementById(
    "placeUserRatingsTotal"
  );

  let currentIndex = 0;
  let reviewsPerPage = window.innerWidth <= 768 ? 2 : 4;
  let reviewsData = [];
  let totalSlides = 0;

  // Fetch reviews from your PHP backend
  async function fetchReviews(placeId, apiKey) {
    try {
      showLoading();

      // Call your PHP backend which handles the Google Places API request
      const response = await fetch(
        `reviews.php?place_id=${encodeURIComponent(
          placeId
        )}&apikey=${encodeURIComponent(apiKey)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (!data.reviews || data.reviews.length === 0) {
        carousel.innerHTML =
          "<div class='no-reviews'>No reviews found for this place</div>";
        placeInfo.style.display = "none";
        toggleNavigationButtons(true);
        return;
      }

      // Display place info
      placeName.textContent = data.place_name;
      placeRating.textContent = `Rating: ${data.rating} ★`;
      placeUserRatingsTotal.textContent = `(${data.user_ratings_total} reviews)`;
      placeInfo.style.display = "block";

      reviewsData = data.reviews;
      totalSlides = Math.ceil(reviewsData.length / reviewsPerPage);
      renderCarousel();
      renderDots();
      toggleNavigationButtons(false);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      carousel.innerHTML = `<div class='error'>Error: ${error.message}. Please check your Place ID and API Key and try again.</div>`;
      placeInfo.style.display = "none";
      toggleNavigationButtons(true);
    }
  }

  // Show loading state
  function showLoading() {
    carousel.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <div>Loading reviews...</div>
      </div>
    `;
    toggleNavigationButtons(true);
  }

  // Toggle navigation buttons disabled state
  function toggleNavigationButtons(disabled) {
    prevBtn.disabled = disabled;
    nextBtn.disabled = disabled;
  }

  // Render the carousel with current visible reviews
  function renderCarousel() {
    carousel.innerHTML = "";

    const startIndex = currentIndex * reviewsPerPage;
    const endIndex = Math.min(startIndex + reviewsPerPage, reviewsData.length);

    for (let i = startIndex; i < endIndex; i++) {
      const review = reviewsData[i];
      const card = document.createElement("div");
      card.classList.add("review-card");

      card.innerHTML = `
        <div class="author">${review.author_name}</div>
        <div class="rating">${generateStarRating(review.rating)}</div>
        <div class="text">"${review.text}"</div>
        <div class="time">${review.relative_time_description}</div>
      `;

      carousel.appendChild(card);
    }

    updateDots();
  }

  // Generate star rating HTML
  function generateStarRating(rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars += "★";
      } else {
        stars += "☆";
      }
    }
    return stars;
  }

  // Render navigation dots
  function renderDots() {
    dotsContainer.innerHTML = "";

    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("div");
      dot.classList.add("dot");
      if (i === currentIndex) {
        dot.classList.add("active");
      }

      dot.addEventListener("click", () => {
        currentIndex = i;
        renderCarousel();
      });

      dotsContainer.appendChild(dot);
    }
  }

  // Update active dot
  function updateDots() {
    const dots = dotsContainer.querySelectorAll(".dot");
    dots.forEach((dot, index) => {
      if (index === currentIndex) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  }

  // Button navigation
  prevBtn.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
    renderCarousel();
  });

  nextBtn.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % totalSlides;
    renderCarousel();
  });

  // Fetch reviews when button is clicked
  fetchReviewsBtn.addEventListener("click", () => {
    const placeId = placeIdInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (placeId && apiKey) {
      fetchReviews(placeId, apiKey);
    } else {
      alert("Please enter both a Place ID and API Key");
    }
  });

  // Adjust reviews per page on window resize
  window.addEventListener("resize", () => {
    const newReviewsPerPage = window.innerWidth <= 768 ? 2 : 4;

    if (newReviewsPerPage !== reviewsPerPage) {
      reviewsPerPage = newReviewsPerPage;
      currentIndex = 0;
      if (reviewsData.length > 0) {
        totalSlides = Math.ceil(reviewsData.length / reviewsPerPage);
        renderCarousel();
        renderDots();
      }
    }
  });
});
