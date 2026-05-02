document.addEventListener("DOMContentLoaded", function(){

    const menu = document.getElementById("menu-toggle");
    const sidebar = document.getElementById("sidebar");
    const closeBtn = document.getElementById("close-btn");

    menu.addEventListener("click", () => {
        sidebar.classList.add("active");
    });

    closeBtn.addEventListener("click", () => {
        sidebar.classList.remove("active");
    });

    // ➕ Added: close sidebar when clicking outside
    document.addEventListener("click", (e) => {
        if (
            sidebar.classList.contains("active") &&
            !sidebar.contains(e.target) &&
            e.target !== menu
        ) {
            sidebar.classList.remove("active");
        }
    });

});



















const slides = document.querySelectorAll(".slide");
let current = 0;

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove("active"));
    slides[index].classList.add("active");
}

function nextSlide() {
    current++;
    if (current >= slides.length) {
        current = 0;
    }
    showSlide(current);
}

// AUTO CHANGE EVERY 3 SECONDS
setInterval(nextSlide, 3000);