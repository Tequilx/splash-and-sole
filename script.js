document.addEventListener("DOMContentLoaded", () => {
  const slider = document.getElementById("slider");
  const buttons = document.querySelectorAll(".scroll-button .btn");
  let currentIndex = 0;
  let direction = 1; // 1 = ไปขวา, -1 = ไปซ้าย
  let autoSlideInterval;

  function goToSlide(index) {
    const container = slider.children[index];
    if (!container) return;

    slider.style.transform = `translateX(-${container.offsetLeft}px)`;
    buttons.forEach(btn => btn.classList.remove("active"));
    buttons[index].classList.add("active");

    currentIndex = index;
  }

  // เมื่อกดปุ่ม
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      const index = parseInt(btn.dataset.index);
      goToSlide(index);
      resetAutoSlide(); // รีเซ็ตเมื่อผู้ใช้กดเอง
    });
  });

  // เริ่มที่สไลด์แรก
  goToSlide(0);

  function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
      // ถ้าถึงสุดขอบ ขวา → เปลี่ยนทิศทางกลับซ้าย
      if (currentIndex === slider.children.length - 1) {
        direction = -1;
      }
      // ถ้าถึงสุดขอบ ซ้าย → เปลี่ยนทิศทางไปขวา
      else if (currentIndex === 0) {
        direction = 1;
      }

      // เลื่อนไปตามทิศทางปัจจุบัน
      const nextIndex = currentIndex + direction;
      goToSlide(nextIndex);
    }, 4000); // เปลี่ยนสไลด์ทุก 4 วินาที
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  startAutoSlide();
});


const searchToggle = document.getElementById("search-toggle");
const profileToggle = document.querySelector(".fa-user");
const searchBox = document.getElementById("search-box");
const profileBox = document.getElementById("profile-box");

searchToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  const open = searchBox.classList.toggle("show");
  if (open) profileBox.classList.remove("show");
});

profileToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  const open = profileBox.classList.toggle("show");
  if (open) searchBox.classList.remove("show");
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".slide-box") && !e.target.closest(".nav-icon")) {
    searchBox.classList.remove("show");
    profileBox.classList.remove("show");
  }
});

// ===== Login / Signup toggle =====
const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

function switchToLogin() {
  loginTab.classList.add("active");
  signupTab.classList.remove("active");
  loginForm.classList.add("active");
  signupForm.classList.remove("active");
}

function switchToSignup() {
  signupTab.classList.add("active");
  loginTab.classList.remove("active");
  signupForm.classList.add("active");
  loginForm.classList.remove("active");
}

loginTab.addEventListener("click", switchToLogin);
signupTab.addEventListener("click", switchToSignup);

// จากข้อความล่าง
document.getElementById("to-signup").addEventListener("click", e => {
  e.preventDefault();
  switchToSignup();
});
document.getElementById("to-login").addEventListener("click", e => {
  e.preventDefault();
  switchToLogin();
});

