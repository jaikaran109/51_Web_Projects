const hamburger = document.getElementById("hamburger");
const panel = document.getElementById("panel");

hamburger.addEventListener("click", () => {
    panel.classList.toggle("active");
});
