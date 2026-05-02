import defaultProducts from './products.js';

let allProducts = JSON.parse(localStorage.getItem('allProducts') || '[]');
if (allProducts.length === 0) {
  allProducts = [...defaultProducts];
  localStorage.setItem('allProducts', JSON.stringify(allProducts));
}

function saveAllProducts() {
  localStorage.setItem('allProducts', JSON.stringify(allProducts));
}

// Utils
function showSkeleton(container, count = 10) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const sk = document.createElement('div');
    sk.className = 'card skeleton skeleton-card';
    sk.innerHTML = `
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-price"></div>
    `;
    container.appendChild(sk);
  }
}

function showToast(message, duration = 3000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => document.body.removeChild(toast), 300);
  }, duration);
}

function getStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 !== 0;
  const empty = 5 - full - (half ? 1 : 0);
  
  let stars = '⭐'.repeat(full);
  if (half) stars += '⭐';
  stars += '☆'.repeat(empty);
  return stars;
}

// Card render (for home/related)
function renderCard(product, container = document.querySelector('.products'), isRelated = false) {
  const card = document.createElement('div');
  card.className = 'card';
  
  card.innerHTML = `
    <img src="${product.image}" alt="${product.title}" loading="lazy">
    <div class="title">${product.title}</div>
    <div class="rating">${getStars(product.rating)} (${product.rating}) <span style="color: var(--text-gray); font-size: 11px;">${product.numReviews}</span></div>
    <div class="price">₹${product.price.toLocaleString()}</div>
    <button class="btn">${isRelated ? 'View' : 'Buy Now'}</button>
  `;
  
  // Click to detail
  card.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') return; // Let btn handle separately if needed
    localStorage.setItem('currentProduct', JSON.stringify(product));
    window.location.href = 'product.html';
  });
  
  container.appendChild(card);
}

// Sort function
function sortProducts(criteria = 'name-asc') {
  const container = document.querySelector('.products');
  if (!container) return;
  
  showSkeleton(container, 12);
  
  let sorted = [...allProducts];
  
  switch (criteria) {
    case 'name-asc':
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'name-desc':
      sorted.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
  }
  
  setTimeout(() => {
    container.innerHTML = '';
    sorted.slice(0, 12).forEach(product => renderCard(product, container));
    showToast(`Sorted by ${criteria.replace('-', ' ')}`);
  }, 1500);
}

// Home page render (default)
function renderProducts() {
  sortProducts('name-asc');
}

// Detail page render
function renderDetail() {
  const currentId = JSON.parse(localStorage.getItem('currentProduct')).id;
  const product = allProducts.find(p => p.id === currentId);
  if (!product) {
    window.location.href = 'index.html';
    return;
  }
  
  localStorage.setItem('currentProduct', JSON.stringify(product));
  
  // Fill info
  document.querySelector('.product-title').textContent = product.title;
  document.querySelector('.product-price').textContent = `₹${product.price.toLocaleString()}`;
  document.querySelector('.detail-image').src = product.image;
  document.querySelector('.detail-rating').innerHTML = `${getStars(product.rating)} (${product.rating})`;
  document.querySelector('.review-count').textContent = `${product.numReviews} reviews`;
  document.querySelector('.product-desc').textContent = product.description;
  document.querySelector('.category').textContent = product.category;
  
  // Reviews
  const reviewsList = document.querySelector('.reviews-list');
  reviewsList.innerHTML = '';
  product.reviews.forEach(review => {
    const rev = document.createElement('div');
    rev.className = 'review';
    rev.innerHTML = `
      <div class="review-header">
        <span class="reviewer-name">${review.name}</span>
        <span class="review-stars">${getStars(review.rating)}</span>
      </div>
      <p class="review-text">${review.comment}</p>
    `;
    reviewsList.appendChild(rev);
  });
  
  // Related
  const relatedContainer = document.querySelector('.related-products .products');
  relatedContainer.innerHTML = '';
  const related = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  related.forEach(p => renderCard(p, relatedContainer, true));
  
  currentQty = 1;
  updateQtyDisplay();
  
  // Re-attach listeners if needed
}

// Qty controls
let currentQty = 1;
function updateQtyDisplay() {
  document.querySelector('.qty').textContent = currentQty;
  const priceEl = document.querySelector('.product-price');
  const total = currentQty * JSON.parse(localStorage.getItem('currentProduct')).price;
  priceEl.textContent = `₹${total.toLocaleString()}`;
}

function qtyIncrease() {
  currentQty++;
  updateQtyDisplay();
}

function qtyDecrease() {
  if (currentQty > 1) {
    currentQty--;
    updateQtyDisplay();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Common
  const path = window.location.pathname.split('/').pop();
  
  if (path === 'index.html' || path === '') {
    // Sort select
    const sortSelect = document.querySelector('#sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => sortProducts(e.target.value));
    }
    renderProducts();
  } else if (path === 'product.html') {
    renderDetail();
    
    // Event listeners
    document.querySelector('.qty-plus')?.addEventListener('click', qtyIncrease);
    document.querySelector('.qty-minus')?.addEventListener('click', qtyDecrease);
    
    document.querySelector('.buy-now')?.addEventListener('click', () => {
      showToast(`Ordered ${currentQty} x ${JSON.parse(localStorage.getItem('currentProduct')).title}!`);
    });
    

    
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.querySelector(btn.dataset.tab).classList.add('active');
      });
    });
    
    // Real review form
    document.querySelector('.review-submit')?.addEventListener('click', (e) => {
      e.preventDefault();
      const name = document.querySelector('.review-name').value.trim();
      const rating = parseInt(document.querySelector('.review-rating').value);
      const comment = document.querySelector('.review-comment').value.trim();
      if (name && rating && comment) {
        const currentId = JSON.parse(localStorage.getItem('currentProduct')).id;
        const product = allProducts.find(p => p.id === currentId);
        product.reviews.push({ name, rating, comment });
        product.numReviews += 1;
        
        // Update rating avg
        const avg = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
        product.rating = Math.round(avg * 10) / 10;
        
        saveAllProducts();
        renderDetail();
        document.querySelector('.review-form').reset();
        document.querySelector('.tab-btn[data-tab="#reviews-tab"]').click();
        showToast(`Review added by ${name}!`);
      } else {
        showToast('Please fill all fields');
      }
    });
    
    // Wishlist
    document.querySelector('.wishlist')?.addEventListener('click', () => {
      const product = JSON.parse(localStorage.getItem('currentProduct'));
      let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (!wishlist.some(p => p.id === product.id)) {
        wishlist.push(product);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        showToast('Added to wishlist ❤️');
      }
    });
  }
});
const products = [
  {
    id: 1,
    title: "Strapless Bra",
    price: 2499,
    image: "https://via.placeholder.com/200",
    category: "fashion",
    rating: 4.5,
    description: "Comfortable strapless bra",
    reviews: [
      { name: "Ali", rating: 5, text: "Very good" }
    ]
  },
  {
    id: 2,
    title: "Moisturizer Cream",
    price: 1999,
    image: "https://via.placeholder.com/200",
    category: "beauty",
    rating: 4.2,
    description: "Hydrating cream",
    reviews: []
  }
];

const container = document.querySelector(".products");

/* ⭐ stars generate */
function getStars(rating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    stars += i <= rating ? "★" : "☆";
  }
  return stars;
}

/* 🛒 render cards */
products.forEach(product => {
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <img src="${product.image}">
    <div class="title">${product.title}</div>
    <div class="rating"><span class="stars">${getStars(Math.round(product.rating))}</span></div>
    <div class="price">Rs ${product.price}</div>
    <button class="btn">Buy Now</button>
  `;

  /* 👉 CLICK → DETAIL PAGE */
  card.onclick = () => {
    localStorage.setItem("product", JSON.stringify(product));
    window.location.href = "product.html";
  };

  container.appendChild(card);
});





function openCategory(cat){
    console.log("Category clicked:", cat);

    // optional redirect
    // window.location.href = "shop.html?category=" + cat;
}
function openCategory(cat){
    console.log("Opening:", cat);
    // window.location.href = "shop.html?category=" + cat;
}
document.addEventListener("DOMContentLoaded", function () {

    const menuBtn = document.getElementById("menuBtn");
    const navLinks = document.getElementById("navLinks");

    menuBtn.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });



    
});
let slides = document.querySelectorAll(".hero-slide");
let index = 0;

function changeSlide(){
    slides.forEach(slide => {
        slide.classList.remove("active");
    });

    slides[index].classList.add("active");

    index++;

    if(index >= slides.length){
        index = 0;
    }
}

// start
changeSlide();
setInterval(changeSlide, 3000);


// ================= CAROUSEL SLIDER =================

let sliderIndex = 0;

const carousel = document.getElementById("carousel");
const cards = document.querySelectorAll(".carousel .card");
const dotsContainer = document.getElementById("dots");

function getVisibleCards() {
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 4;
}

let visibleCards = getVisibleCards();
let totalSlides = Math.ceil(cards.length / visibleCards);

// Create dots
function createDots() {
  if (!dotsContainer) return;

  dotsContainer.innerHTML = "";
  visibleCards = getVisibleCards();
  totalSlides = Math.ceil(cards.length / visibleCards);

  for (let i = 0; i < totalSlides; i++) {
    let dot = document.createElement("span");
    dot.classList.add("dot");

    if (i === 0) dot.classList.add("active");

    dot.onclick = () => {
      sliderIndex = i;
      updateSlider();
    };

    dotsContainer.appendChild(dot);
  }
}

// Update slider
function updateSlider() {
  if (!carousel) return;

  const cardWidth = cards[0].offsetWidth + 20;

  carousel.style.transform =
    `translateX(-${sliderIndex * cardWidth * visibleCards}px)`;

  document.querySelectorAll(".dot").forEach(dot => dot.classList.remove("active"));
  if (document.querySelectorAll(".dot")[sliderIndex]) {
    document.querySelectorAll(".dot")[sliderIndex].classList.add("active");
  }
}

// Buttons
function moveSlide(direction) {
  sliderIndex += direction;

  if (sliderIndex < 0) sliderIndex = totalSlides - 1;
  if (sliderIndex >= totalSlides) sliderIndex = 0;

  updateSlider();
}

// Auto slide
setInterval(() => {
  moveSlide(1);
}, 3000);

// Init
window.addEventListener("load", createDots);
window.addEventListener("resize", createDots);











// 🔥 MOBILE MENU - YE SCRIPT ADD KARO (file ke end mein)
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navOverlay = document.createElement('div');
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);

    function toggleMenu() {
        navLinks.classList.toggle('active');
        navOverlay.classList.toggle('active');
        menuToggle.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    }

    // Events
    menuToggle.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', toggleMenu);

    // Close on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    // Close on resize (desktop)
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            navLinks.classList.remove('active');
            navOverlay.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.classList.remove('menu-open');
        }
    });
});
// 🔥 MOBILE MENU TOGGLE
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobileNav');
    
    hamburger.addEventListener('click', function() {
        mobileNav.classList.toggle('open');
        hamburger.classList.toggle('active');
    });
    
    // Close on link click
    document.querySelectorAll('.mobile-nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            mobileNav.classList.remove('open');
            hamburger.classList.remove('active');
        });
    });
});






const sliderContainer = document.getElementById("productSlider");

function displaySliderProducts(){

    sliderContainer.innerHTML = "";

    products.forEach(p => {
        sliderContainer.innerHTML += `
        <div class="card" onclick="openProduct(${p.id})">
            <img src="${p.image}">
            <div class="card-body">
                <div class="title">${p.name}</div>

                <button class="btn"
                onclick="event.stopPropagation(); window.open('${p.link}', '_blank')">
                    Buy
                </button>
            </div>
        </div>`;
    });
}


const container = document.getElementById("products");

function displayProducts() {
    container.innerHTML = "";

    filteredProducts.forEach(p => {
        container.innerHTML += `
        <div class="card" onclick="openProduct(${p.id})">

            <img src="${p.image}">

            <div class="card-body">
                <div class="title">${p.name}</div>

                <button class="btn"
                onclick="event.stopPropagation(); window.open('${p.link}', '_blank')">
                    Buy Now
                </button>
            </div>

        </div>`;
    });
}




