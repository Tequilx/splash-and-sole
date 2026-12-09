// ====== Feature design (updated sizes and combined element-section) ======
let currentTool = null;
let currentColor = "#000"; 
let drawing = false;
let lastX = 0;
let lastY = 0;
let mirrorMode = false;

// ====== Get contexts ======
const leftCanvas = document.getElementById("leftCanvas");
const rightCanvas = document.getElementById("rightCanvas");
if (!leftCanvas || !rightCanvas) {
  console.error("❌ ไม่พบ canvas ซ้ายหรือขวา");
}
const ctxLeft = leftCanvas.getContext("2d");
const ctxRight = rightCanvas.getContext("2d");

// ====== Set canvas size (adjusted from 611x800 -> 450x600) ======
[ctxLeft.canvas, ctxRight.canvas].forEach(c => {
  c.width = 450;
  c.height = 600;
  c.style.background = "#fff";
});


// ====== Handle tool select ======
document.querySelectorAll(".pick-tool").forEach(tool => {
  tool.addEventListener("click", () => {
    const selected = tool.dataset.tool;

    document.querySelectorAll(".pick-tool").forEach(t => t.classList.remove("active"));
    tool.classList.add("active");

    // ====== Disable hand ======
    if (selected === "hand") {
      currentTool = null;
      return;
    }

    // ====== Color picker ======
    if (selected === "palette" || selected === "pallete") {
      currentTool = "palette";

      const existingPicker = document.querySelector(".color-picker-popup");
      if (existingPicker) existingPicker.remove();

      // ✅ ใส่ไว้ใน parent เดียวกับปุ่มแทน (จะไม่ลอยไปไหน)
      const picker = document.createElement("div");
      picker.className = "color-picker-popup";

      const input = document.createElement("input");
      input.type = "color";
      input.value = currentColor;

      picker.appendChild(input);
      tool.parentElement.appendChild(picker); // 👈 ตรงนี้สำคัญมาก!

      input.addEventListener("input", e => (currentColor = e.target.value));

      // ปิด popup เมื่อเปลี่ยนเครื่องมืออื่น
      document.querySelectorAll(".pick-tool").forEach(otherTool => {
        if (otherTool !== tool) {
          otherTool.addEventListener("click", () => picker.remove(), { once: true });
        }
      });

      return;
    }

    currentTool = selected;

    // ====== Update cursor ======
    [ctxLeft.canvas, ctxRight.canvas].forEach(c => {
      c.classList.remove(
        "pen-cursor",
        "brush-cursor",
        "eraser-cursor",
        "text-cursor",
        "hand-cursor"
      );

      if (selected === "hand") {
        c.classList.add("hand-cursor");
      } else if (currentTool && currentTool !== "text") {
        c.classList.add(`${currentTool}-cursor`);
      }
    });
  });
});


// ====== Mirror mode ======
const checkbox = document.querySelector('input[name="side"]');
if (checkbox) checkbox.addEventListener("change", () => mirrorMode = checkbox.checked);


// ====== Text tool ======
function handleText(ctx, x, y) {
  const text = prompt("พิมพ์ข้อความ:");
  if (!text) return;

  ctx.fillStyle = currentColor;
  ctx.font = "24px Arial";
  ctx.fillText(text, x, y);

  if (mirrorMode) {
    const otherCtx = ctx === ctxLeft ? ctxRight : ctxLeft;
    const mirroredX = otherCtx.canvas.width - x;
    otherCtx.fillStyle = currentColor;
    otherCtx.font = "24px Arial";
    otherCtx.fillText(text, mirroredX, y);
  }

  updatePreviewWithMask();
}


// ====== Mouse position ======
function getMousePos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}


// ====== Drawing ======
function startDrawing(ctx, e) {
  if (!currentTool || currentTool === "palette" || currentTool === "hand") return;

  if (currentTool === "text") {
    const { x, y } = getMousePos(ctx.canvas, e);
    handleText(ctx, x, y);
    return;
  }

  drawing = true;
  const { x, y } = getMousePos(ctx.canvas, e);
  lastX = x;
  lastY = y;
}

function draw(ctx, e) {
  if (!drawing) return;

  const { x, y } = getMousePos(ctx.canvas, e);

  let strokeColor = currentColor;
  let lineWidth = currentTool === "brush" ? 8 : currentTool === "eraser" ? 20 : 2;

  if (currentTool === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)";
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = currentColor;
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(x, y);
  ctx.stroke();

  // ====== Mirror mode ======
  if (mirrorMode) {
    const otherCtx = ctx === ctxLeft ? ctxRight : ctxLeft;
    const mirrorX = otherCtx.canvas.width - x;
    const mirrorLastX = otherCtx.canvas.width - lastX;

    if (currentTool === "eraser") {
      otherCtx.globalCompositeOperation = "destination-out";
      otherCtx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      otherCtx.globalCompositeOperation = "source-over";
      otherCtx.strokeStyle = currentColor;
    }

    otherCtx.strokeStyle = strokeColor;
    otherCtx.lineWidth = lineWidth;
    otherCtx.beginPath();
    otherCtx.moveTo(mirrorLastX, lastY);
    otherCtx.lineTo(mirrorX, y);
    otherCtx.stroke();
  }

  lastX = x;
  lastY = y;

  updatePreviewWithMask();
}

function stopDrawing(ctx) {
  drawing = false;
}


// ====== Setup canvas ======
function setupCanvas(canvas, ctx) {
  canvas.addEventListener("mousedown", e => startDrawing(ctx, e));
  canvas.addEventListener("mousemove", e => draw(ctx, e));
  canvas.addEventListener("mouseup", () => stopDrawing(ctx));
  canvas.addEventListener("mouseleave", () => stopDrawing(ctx));
}
setupCanvas(ctxLeft.canvas, ctxLeft);
setupCanvas(ctxRight.canvas, ctxRight);


// ====== Trash button ======
document.querySelectorAll(".fa-trash").forEach((btn, i) => {
  btn.addEventListener("click", () => {
    const ctx = i === 0 ? ctxLeft : ctxRight;
    const canvas = ctx.canvas;

    // เคลียร์ทั้งเส้นและสติ๊กเกอร์
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ถ้ามีฟังก์ชัน clearStickers อยู่ใน canvas นั้น ให้เรียกด้วย
    if (canvas.clearStickers) {
      canvas.clearStickers();
    }

    updatePreviewWithMask();
  });
});


// ====== Shoe slide preview ======
const slides = document.querySelectorAll(".slide-wrapper");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
let currentIndex = 0;

function updateSlides() {
  slides.forEach((slide, index) => {
    slide.style.left = `${(index - currentIndex) * 100}%`;
    const text = slide.querySelector(".slide-text");
    if (text) text.style.opacity = index === currentIndex ? 1 : 0;
  });

  prevBtn.style.opacity = currentIndex === 0 ? 0.3 : 1;
  nextBtn.style.opacity = currentIndex === slides.length - 1 ? 0.3 : 1;
  prevBtn.style.pointerEvents = currentIndex === 0 ? "none" : "auto";
  nextBtn.style.pointerEvents = currentIndex === slides.length - 1 ? "none" : "auto";
}

if (nextBtn)
  nextBtn.addEventListener("click", () => {
    if (currentIndex < slides.length - 1) {
      currentIndex++;
      updateSlides();
    }
  });

if (prevBtn)
  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateSlides();
    }
  });

updateSlides();


// ====== Preview overlay ======
const previewLeft = document.getElementById("previewLeft");
const previewRight = document.getElementById("previewRight");
let ctxLeftPreview = null;
let ctxRightPreview = null;

if (previewLeft) ctxLeftPreview = previewLeft.getContext("2d");
if (previewRight) ctxRightPreview = previewRight.getContext("2d");

function resizePreviewCanvases() {
  [previewLeft, previewRight].forEach(c => {
    if (!c) return;
    c.width = c.clientWidth;
    c.height = c.clientHeight;
  });
  updatePreviewWithMask();
}

window.addEventListener("load", resizePreviewCanvases);
window.addEventListener("resize", resizePreviewCanvases);

const maskLeft = new Image();
maskLeft.src = "img/shoe-preview-left.png";
const maskRight = new Image();
maskRight.src = "img/shoe-preview-right.png";

function updatePreviewWithMask() {
  // left
  if (ctxLeftPreview && previewLeft) {
    ctxLeftPreview.clearRect(0, 0, previewLeft.width, previewLeft.height);
    ctxLeftPreview.drawImage(maskLeft, 0, 0, previewLeft.width, previewLeft.height);
    ctxLeftPreview.globalCompositeOperation = "source-in";
    ctxLeftPreview.drawImage(ctxLeft.canvas, 0, 0, previewLeft.width, previewLeft.height);
    ctxLeftPreview.globalCompositeOperation = "source-over";
  }

  // right
  if (ctxRightPreview && previewRight) {
    ctxRightPreview.clearRect(0, 0, previewRight.width, previewRight.height);
    ctxRightPreview.drawImage(maskRight, 0, 0, previewRight.width, previewRight.height);
    ctxRightPreview.globalCompositeOperation = "source-in";
    ctxRightPreview.drawImage(ctxRight.canvas, 0, 0, previewRight.width, previewRight.height);
    ctxRightPreview.globalCompositeOperation = "source-over";
  }
}


// ====== Sticker & element area ======
function setupStickerArea() {
  const stickers = [
    'stickers/Bear.png', 'stickers/Bee.png', 'stickers/Cat.png', 'stickers/Chameleon.png',
    'stickers/Chicken.png', 'stickers/Crab.png', 'stickers/Crocodile.png', 'stickers/Dolphin.png',
    'stickers/Elephant.png', 'stickers/Flamingo.png', 'stickers/Fox.png', 'stickers/Frog.png',
    'stickers/Giraffe.png', 'stickers/Hedgehog.png', 'stickers/Hen.png', 'stickers/Hermit crab.png',
    'stickers/Hippopotamus.png', 'stickers/Jellyfish.png', 'stickers/Koala.png', 'stickers/Mouse.png',
    'stickers/Octopus.png', 'stickers/Owl.png', 'stickers/Sea turtle.png', 'stickers/Shark.png',
    'stickers/Sheep.png', 'stickers/Snail.png', 'stickers/Snake.png', 'stickers/Squirrel.png',
    'stickers/Stingray.png', 'stickers/Turkey.png', 'stickers/Turtle.png', 'stickers/Whale.png',
  ];

  const stickerContainer = document.getElementById("sticker-list");
  if (stickerContainer) {
    stickerContainer.innerHTML = "";
    stickers.forEach(srcRaw => {
      const src = encodeURI(srcRaw);
      const img = document.createElement("img");
      img.src = src;
      img.className = "sticker";
      img.draggable = true;
      img.style.width = "64px";
      img.style.height = "64px";
      img.style.objectFit = "contain";
      img.style.cursor = "grab";
      img.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", src));
      stickerContainer.appendChild(img);
    });
  }

  function setupStickerDrop(canvas, ctx) {
    let placedStickers = [];
    let dragTarget = null;

    function clearStickers() {
      placedStickers = [];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      updatePreviewWithMask();
    }

    canvas.clearStickers = clearStickers;

    function render() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      placedStickers.forEach(st => {
        ctx.drawImage(st.img, st.x, st.y, st.w, st.h);
      });
    }

    canvas.addEventListener("dragover", e => e.preventDefault());
    canvas.addEventListener("drop", e => {
      e.preventDefault();
      const src = e.dataTransfer.getData("text/plain");
      if (!src) return;

      const img = new Image();
      img.src = src;
      img.onload = () => {
        const { x, y } = getMousePos(canvas, e);
        const size = Math.min(140, canvas.width * 0.25);

        placedStickers.push({
          img,
          x: x - size / 2,
          y: y - size / 2,
          w: size,
          h: size
        });

        render();
        updatePreviewWithMask();
      };
    });

    function getStickerAt(mx, my) {
      return placedStickers.find(st =>
        mx >= st.x && mx <= st.x + st.w &&
        my >= st.y && my <= st.y + st.h
      );
    }

    canvas.addEventListener("mousedown", e => {
      const { x: mx, y: my } = getMousePos(canvas, e);
      dragTarget = getStickerAt(mx, my);
      if (dragTarget) {
        dragTarget.offsetX = mx - dragTarget.x;
        dragTarget.offsetY = my - dragTarget.y;
      }
    });

    canvas.addEventListener("mousemove", e => {
      if (!dragTarget) return;
      const { x: mx, y: my } = getMousePos(canvas, e);
      dragTarget.x = mx - dragTarget.offsetX;
      dragTarget.y = my - dragTarget.offsetY;
      render();
      updatePreviewWithMask();
    });

    canvas.addEventListener("mouseup", () => dragTarget = null);
    canvas.addEventListener("mouseleave", () => dragTarget = null);

    canvas.addEventListener("wheel", e => {
      if (!dragTarget) return;
      e.preventDefault();
      const scale = e.deltaY < 0 ? 1.1 : 0.9;
      dragTarget.w *= scale;
      dragTarget.h *= scale;
      render();
      updatePreviewWithMask();
    });
  }

  setupStickerDrop(ctxLeft.canvas, ctxLeft);
  setupStickerDrop(ctxRight.canvas, ctxRight);
}
document.addEventListener("DOMContentLoaded", setupStickerArea);


// ====== Init app (confirm button, show/hide workspace) ======
function initApp() {
  const shoeSection = document.getElementById("shoe-selection");
  const canvasSection = document.getElementById("canvas-section");
  const elementSection = document.getElementById("show-element");
  const confirmBtn = document.getElementById("confirm-btn");

  let selectedType = null;

  document.querySelectorAll(".shoe-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedType = card.dataset.type;
      document.querySelectorAll(".shoe-card").forEach(c => c.classList.remove("active"));
      card.classList.add("active");
    });
  });

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (!selectedType) {
        alert("กรุณาเลือกรองเท้าก่อนครับ 🙏");
        return;
      }
      shoeSection.style.display = "none";
      canvasSection.classList.add("show");
      if (elementSection) elementSection.classList.add("show");
      setTimeout(() => { window.dispatchEvent(new Event('resize')); }, 50);
    });
  }

  const backLink = document.getElementById("back-link");
  if (backLink) {
    backLink.addEventListener("click", e => {
      e.preventDefault();
      canvasSection.classList.remove("show");
      if (elementSection) elementSection.classList.remove("show");
      shoeSection.style.display = "block";
    });
  }
}
window.addEventListener("DOMContentLoaded", initApp);


// ====== Quantity (+/- buttons, unchanged) ======
const qtyInput = document.querySelector('.qty-input');
const buttons = document.querySelectorAll('.qty-btn');
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    let value = parseInt(qtyInput.value);
    if (btn.textContent === '-' && value > 1) value--;
    if (btn.textContent === '+') value++;
    qtyInput.value = value;
  });
});


// ====== Save PREVIEW (Left + Right + Product Image) ======
function savePreviewDesign() {
  const previewLeft = document.getElementById("previewLeft");
  const previewRight = document.getElementById("previewRight");

  if (!previewLeft || !previewRight) {
    alert("❌ ไม่พบ preview canvas");
    return;
  }

  // โหลดภาพสินค้าพื้นฐาน (รองเท้าเปล่า)
  const productLeft = new Image();
  const productRight = new Image();
  productLeft.src = "img/shoe-preview-left.png";
  productRight.src = "img/shoe-preview-right.png";

  // รอให้โหลดครบก่อนค่อยบันทึก
  Promise.all([
    new Promise(res => productLeft.onload = res),
    new Promise(res => productRight.onload = res)
  ]).then(() => {
    const exportCanvas = document.createElement("canvas");
    const ctx = exportCanvas.getContext("2d");

    exportCanvas.width = previewLeft.width + previewRight.width;
    exportCanvas.height = Math.max(previewLeft.height, previewRight.height);

    // วาดพื้นหลัง
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // 🩰 วาดภาพสินค้าพื้นฐานก่อน
    ctx.drawImage(productLeft, 0, 0, previewLeft.width, previewLeft.height);
    ctx.drawImage(productRight, previewLeft.width, 0, previewRight.width, previewRight.height);

    // 🖌️ วาดพรีวิวลวดลายทับ
    ctx.drawImage(previewLeft, 0, 0);
    ctx.drawImage(previewRight, previewLeft.width, 0);

    // ดาวน์โหลด
    const link = document.createElement("a");
    link.download = "shoe_design_with_product.png";
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
  });
}

const downloadBtn = document.getElementById("download-btn");
if (downloadBtn) {
  downloadBtn.addEventListener("click", savePreviewDesign);
}



