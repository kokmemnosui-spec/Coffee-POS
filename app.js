// ============================================================================
// 1. ข้อมูลตั้งต้น & การจัดการ LocalStorage (DATA & STORAGE)
// ============================================================================
const DEFAULT_MENUS = [
  { id: 1, name: "เอสเปรสโซ่ (Espresso)", category: "coffee", price: 50, icon: "☕", image: "imges/เอสเปรสโซ่.png" },
  { id: 2, name: "อเมริกาโน่ (Americano)", category: "coffee", price: 50, icon: "🧊", image: "imges/อเมริกาโน่.png" },
  { id: 3, name: "คาปูชิโน่ (Cappuccino)", category: "coffee", price: 55, icon: "🤎", image: "imges/คาปูชิโน่.png" },
  { id: 4, name: "ลาเต้ (Cafe Latte)", category: "coffee", price: 55, icon: "🥛", image: "imges/ลาเต้.png" },
  { id: 5, name: "มอคค่า (Mocha)", category: "coffee", price: 60, icon: "🍫", image: "imges/มอคค่า.png" },
  { id: 6, name: "คาราเมลมัคคิอาโต้", category: "coffee", price: 65, icon: "🍯", image: "imges/คาราเมลมัคคิอาโต้.png" },
  { id: 7, name: "ชาไทย (Thai Milk Tea)", category: "tea", price: 45, icon: "🧡", image: "imges/ชาไทย.png" },
  { id: 8, name: "ชาเขียวนม (Green Tea Latte)", category: "tea", price: 50, icon: "🍵", image: "imges/ชาเขียวนม.png" },
  { id: 9, name: "มัทฉะลาเต้ (Matcha Latte)", category: "tea", price: 65, icon: "🌿", image: "imges/มัทฉะลาเต้.png" },
  { id: 10, name: "ชามะนาว (Iced Lemon Tea)", category: "tea", price: 45, icon: "🍋", image: "imges/ชามะนาว.png" },
  { id: 11, name: "โกโก้เข้มข้น (Dark Cocoa)", category: "milk", price: 50, icon: "🥤", image: "imges/โกโก้เข้มข้น.png" },
  { id: 12, name: "นมสดคาราเมล (Caramel Milk)", category: "milk", price: 50, icon: "🍮", image: "imges/นมสดคาราเมล.png" },
  { id: 13, name: "แดงมะนาวโซดา (Red Lemon Soda)", category: "soda", price: 45, icon: "🍒", image: "imges/แดงมะนาวโซดา.png" },
  { id: 14, name: "ส้มยูซุโซดา (Yuzu Soda)", category: "soda", price: 55, icon: "🍊", image: "imges/ส้มยูซุโซดา.png" },
  { id: 15, name: "บลูฮาวายโซดา (Blue Hawaii)", category: "soda", price: 45, icon: "🌊", image: "imges/บลูฮาวายโซดา.png" }
];

const CATEGORY_NAMES = {
  coffee: "กาแฟ",
  tea: "ชา & มัทฉะ",
  milk: "นม & โกโก้",
  soda: "อิตาเลียนโซดา"
};

const DEFAULT_MENU_IMAGES = Object.freeze(Object.fromEntries(
  DEFAULT_MENUS.map((menu) => [menu.id, menu.image])
));

function getMenuImage(menu) {
  if (DEFAULT_MENU_IMAGES[menu.id]) {
    return DEFAULT_MENU_IMAGES[menu.id];
  }
  if (menu.image) return menu.image;

  const colors = {
    coffee: ["#8B5E3C", "#F4E2C9"],
    tea: ["#6E9A57", "#EDF4DF"],
    milk: ["#C58A62", "#FFF1E2"],
    soda: ["#D9485F", "#FFE4EA"]
  };
  const [dark, light] = colors[menu.category] || ["#F97316", "#FFEDD5"];
  const symbol = menu.icon || "☕";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
      <rect width="300" height="220" rx="28" fill="${light}"/>
      <ellipse cx="150" cy="190" rx="82" ry="14" fill="#000" opacity=".08"/>
      <path d="M92 78h116l-12 104H104z" fill="#fff" opacity=".92"/>
      <path d="M103 102h94l-8 70h-78z" fill="${dark}"/>
      <rect x="115" y="64" width="70" height="18" rx="9" fill="#fff"/>
      <text x="150" y="151" text-anchor="middle" font-size="72">${symbol}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// โหลดข้อมูลจาก LocalStorage หรือใช้ค่าเริ่มต้น
let menus = readStoredArray("citrus_menus", [...DEFAULT_MENUS]);
menus = menus
  .filter((menu) => menu && typeof menu.id !== "undefined" && typeof menu.name === "string")
  .map((menu) => {
    const defaultMenu = DEFAULT_MENUS.find((item) => item.id === menu.id);
    return defaultMenu ? { ...menu, image: defaultMenu.image } : {
      ...menu,
      category: CATEGORY_NAMES[menu.category] ? menu.category : "coffee",
      price: Number(menu.price) > 0 ? Number(menu.price) : 1,
      icon: typeof menu.icon === "string" ? menu.icon : "☕",
      image: typeof menu.image === "string" ? menu.image : ""
    };
  });
if (menus.length === 0) menus = [...DEFAULT_MENUS];
let ordersHistory = readStoredArray("citrus_orders", []);
ordersHistory = ordersHistory.filter((order) => order && typeof order.total === "number");
safeSetStorage("citrus_menus", menus);
safeSetStorage("citrus_orders", ordersHistory);
let currentUser = null; // { username, role }
let currentCategory = "all";
let searchQuery = "";
let cart = [];
let paymentMethod = "cash"; // 'cash' หรือ 'qr'

// สถานะชั่วคราวสำหรับ Modal เลือกรายละเอียดเครื่องดื่ม
let activeDrink = null;
let selectedType = { name: "เย็น", add: 5 };
let selectedSweet = "100%";
let selectedToppings = [];
let modalQty = 1;

function saveStorage() {
  const menusSaved = safeSetStorage("citrus_menus", menus);
  const ordersSaved = safeSetStorage("citrus_orders", ordersHistory);
  return menusSaved && ordersSaved;
}

// ถ้ารูปไม่พบไฟล์ ให้เปลี่ยนเป็นรูปสำรองอัตโนมัติ
window.addEventListener("error", (event) => {
  const image = event.target;
  if (image && image.tagName === "IMG" && !image.dataset.fallbackApplied) {
    image.dataset.fallbackApplied = "1";
    const fallback = getMenuImage({ category: "coffee", icon: "☕" });
    if (image.src !== fallback) image.src = fallback;
  }
}, true);

// ============================================================================
// 2. ระบบเข้าสู่ระบบ & ออกจากระบบ (AUTHENTICATION)
// ============================================================================
const loginScreen = document.getElementById("login-screen");
const mainApp = document.getElementById("main-app");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim().toLowerCase();
  const password = document.getElementById("password").value.trim();

  if ((username === "staff" || username === "admin") && password === "1234") {
    currentUser = {
      username,
      role: username === "admin" ? "Admin" : "Staff"
    };
    loginError.classList.add("hidden");
    loginForm.reset();
    initApp();
  } else {
    loginError.classList.remove("hidden");
  }
});

document.getElementById("logout-btn").addEventListener("click", () => {
  currentUser = null;
  cart = [];
  mainApp.classList.add("hidden");
  loginScreen.classList.remove("hidden");
});

function initApp() {
  loginScreen.classList.add("hidden");
  mainApp.classList.remove("hidden");

  // แสดงสิทธิ์ผู้ใช้งาน
  document.getElementById("user-role-badge").textContent =
    currentUser.role === "Admin" ? " แอดมิน (Admin)" : " พนักงาน (Staff)";

  // แสดง/ซ่อนแท็บ Admin ตามสิทธิ์
  const adminTabBtn = document.querySelector(".admin-only");
  if (currentUser.role === "Admin") {
    adminTabBtn.classList.remove("hidden");
  } else {
    adminTabBtn.classList.add("hidden");
  }

  // รีเซ็ตกลับไปหน้า POS เสมอเมื่อ Login ใหม่
  switchView("pos-view");
  renderMenuGrid();
  updateCartUI();
  renderAdminDashboard();
}

// นาฬิกา Real-time บนแถบด้านบน
function updateClock() {
  const now = new Date();
  const options = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  };
  const el = document.getElementById("current-date-time");
  if (el) el.textContent = now.toLocaleDateString("th-TH", options);
}
setInterval(updateClock, 1000);
updateClock();

// สลับหน้า POS / Admin
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchView(btn.dataset.view);
  });
});

function switchView(viewId) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  const activeBtn = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  document.getElementById("pos-view").classList.add("hidden");
  document.getElementById("admin-view").classList.add("hidden");
  document.getElementById(viewId).classList.remove("hidden");

  if (viewId === "admin-view") {
    renderAdminDashboard();
  }
}

// ============================================================================
// 3. ระบบแสดงเมนู & ค้นหา (MENU DISPLAY & FILTER)
// ============================================================================
function renderMenuGrid() {
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = "";

  const filtered = menus.filter((item) => {
    const matchCat = currentCategory === "all" || item.category === currentCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#78716C; padding:40px;">ไม่พบเมนูที่ค้นหา</p>`;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "menu-card";
    card.innerHTML = `
      <div class="menu-image-wrap">
        <img class="menu-image" src="${getMenuImage(item)}" alt="${item.name}">
      </div>
      <h4>${item.name}</h4>
      <div class="price">เริ่มต้น ฿${item.price}</div>
    `;
    card.addEventListener("click", () => openModifierModal(item));
    grid.appendChild(card);
  });
}

// กดเปลี่ยนหมวดหมู่
document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderMenuGrid();
  });
});

// ช่องค้นหาเมนู
document.getElementById("search-menu").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderMenuGrid();
});

// ============================================================================
// 4. MODAL ปรับแต่งเครื่องดื่ม (MODIFIERS & TOPPINGS)
// ============================================================================
const modifierModal = document.getElementById("modifier-modal");

function openModifierModal(drink) {
  activeDrink = drink;
  modalQty = 1;
  selectedType = { name: "เย็น", add: 5 };
  selectedSweet = "100%";
  selectedToppings = [];

  document.getElementById("modal-drink-name").innerHTML = `
    <img class="modal-drink-image" src="${getMenuImage(drink)}" alt="${drink.name}">
    <span>${drink.name}</span>
  `;
  document.getElementById("modal-qty-value").textContent = modalQty;

  // รีเซ็ตปุ่มประเภท (ค่าเริ่มต้น: เย็น)
  document.querySelectorAll("#type-options .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === "เย็น");
  });

  // รีเซ็ตปุ่มความหวาน (ค่าเริ่มต้น: 100%)
  document.querySelectorAll("#sweet-options .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sweet === "100%");
  });

  // รีเซ็ต Checkbox ท็อปปิ้ง
  document.querySelectorAll("#topping-options input[type='checkbox']").forEach((cb) => {
    cb.checked = false;
  });

  updateModalPrice();
  modifierModal.classList.remove("hidden");
}

document.getElementById("close-modal-btn").addEventListener("click", () => {
  modifierModal.classList.add("hidden");
});

// เลือกประเภท ร้อน / เย็น / ปั่น
document.querySelectorAll("#type-options .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#type-options .pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedType = {
      name: btn.dataset.type,
      add: Number(btn.dataset.add)
    };
    updateModalPrice();
  });
});

// เลือกระดับความหวาน
document.querySelectorAll("#sweet-options .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#sweet-options .pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedSweet = btn.dataset.sweet;
  });
});

// เลือกท็อปปิ้ง (+15 บาท)
document.querySelectorAll("#topping-options input[type='checkbox']").forEach((cb) => {
  cb.addEventListener("change", () => {
    selectedToppings = [];
    document.querySelectorAll("#topping-options input[type='checkbox']:checked").forEach((checked) => {
      selectedToppings.push({
        name: checked.value,
        price: Number(checked.dataset.price)
      });
    });
    updateModalPrice();
  });
});

// ปุ่มเพิ่ม-ลดจำนวนแก้วใน Modal
document.getElementById("modal-qty-minus").addEventListener("click", () => {
  if (modalQty > 1) {
    modalQty--;
    document.getElementById("modal-qty-value").textContent = modalQty;
    updateModalPrice();
  }
});

document.getElementById("modal-qty-plus").addEventListener("click", () => {
  modalQty++;
  document.getElementById("modal-qty-value").textContent = modalQty;
  updateModalPrice();
});

function calculateSingleUnitPrice() {
  if (!activeDrink) return 0;
  const toppingsTotal = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  return activeDrink.price + selectedType.add + toppingsTotal;
}

function updateModalPrice() {
  const total = calculateSingleUnitPrice() * modalQty;
  document.getElementById("modal-total-price").textContent = `฿${total.toLocaleString()}`;
}

// ยืนยันเพิ่มลงตะกร้า -> ระบบจะคำนวณยอดเงินอัตโนมัติทันที
document.getElementById("add-to-cart-confirm").addEventListener("click", () => {
  const unitPrice = calculateSingleUnitPrice();
  const toppingNames = selectedToppings.map((t) => t.name);

  // สร้าง Unique Key เพื่อรวมรายการที่ปรับแต่งเหมือนกันเป๊ะเข้าด้วยกัน
  const itemKey = `${activeDrink.id}-${selectedType.name}-${selectedSweet}-${toppingNames.sort().join(",")}`;

  const existingIndex = cart.findIndex((item) => item.key === itemKey);
  if (existingIndex > -1) {
    cart[existingIndex].qty += modalQty;
  } else {
    cart.push({
      key: itemKey,
      id: activeDrink.id,
      name: activeDrink.name,
      image: getMenuImage(activeDrink),
      type: selectedType.name,
      sweet: selectedSweet,
      toppings: toppingNames,
      unitPrice,
      qty: modalQty
    });
  }

  modifierModal.classList.add("hidden");
  updateCartUI(); // คำนวณราคาสุทธิและเงินทอนอัตโนมัติทันที!
});

// ============================================================================
// 5. ตะกร้าสินค้า & ระบบคิดเงินอัตโนมัติ (AUTO-CALCULATION CART & CHECKOUT)
// ============================================================================
const cashReceivedInput = document.getElementById("cash-received");

function getNetTotal() {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
}

function updateCartUI() {
  const cartContainer = document.getElementById("cart-items");
  const totalItemsCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const netTotal = getNetTotal();

  // อัปเดตตัวเลขสรุปยอดอัตโนมัติทันที
  document.getElementById("total-items").textContent = `${totalItemsCount} แก้ว`;
  document.getElementById("subtotal-price").textContent = `฿${netTotal.toFixed(2)}`;
  document.getElementById("net-total-price").textContent = `฿${netTotal.toFixed(2)}`;
  document.getElementById("qr-net-amount").textContent = `฿${netTotal.toFixed(2)}`;

  // แสดง QR พร้อมเพย์จริงจากไฟล์ภาพ
  renderPromptPayQR();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart-state">
        <span><img src="imges/coffee.png" alt="กาแฟ"></span>
        <p>ยังไม่มีรายการสินค้า<br>กดเลือกเมนูด้านซ้ายเพื่อเริ่มออเดอร์</p>
      </div>
    `;
    cashReceivedInput.value = "";
    calculateChange();
    return;
  }

  cartContainer.innerHTML = "";
  cart.forEach((item, index) => {
    const toppingText = item.toppings.length > 0 ? `<br>+ ${item.toppings.join(", ")}` : "";
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-info">
        <img class="cart-item-thumb" src="${item.image || getMenuImage(item)}" alt="${item.name}">
        <div>
          <h5>${item.name} (${item.type})</h5>
          <div class="cart-item-meta">
            หวาน ${item.sweet}${toppingText}
          </div>
        </div>
      </div>
      <div class="cart-item-actions">
        <span class="cart-item-price">฿${(item.unitPrice * item.qty).toLocaleString()}</span>
        <div class="mini-qty">
          <button type="button" onclick="changeCartQty(${index}, -1)">-</button>
          <span>${item.qty}</span>
          <button type="button" onclick="changeCartQty(${index}, 1)">+</button>
        </div>
      </div>
    `;
    cartContainer.appendChild(row);
  });

  // คำนวณเงินทอนอัตโนมัติทุกครั้งที่ตะกร้าเปลี่ยน
  calculateChange();
}

window.changeCartQty = function (index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  updateCartUI();
};

document.getElementById("clear-cart-btn").addEventListener("click", () => {
  if (cart.length === 0) return;
  cart = [];
  cashReceivedInput.value = "";
  updateCartUI();
});

// สลับวิธีชำระเงิน (เงินสด / QR พร้อมเพย์)
document.querySelectorAll(".pay-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".pay-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    paymentMethod = tab.dataset.method;

    if (paymentMethod === "cash") {
      document.getElementById("cash-payment-box").classList.remove("hidden");
      document.getElementById("qr-payment-box").classList.add("hidden");
    } else {
      document.getElementById("cash-payment-box").classList.add("hidden");
      document.getElementById("qr-payment-box").classList.remove("hidden");
    }
    calculateChange();
  });
});

// คำนวณเงินทอน Real-time และควบคุมปุ่มยืนยันชำระเงิน
function calculateChange() {
  const netTotal = getNetTotal();
  const confirmBtn = document.getElementById("confirm-payment-btn");
  const changeEl = document.getElementById("change-amount");

  if (cart.length === 0 || netTotal <= 0) {
    changeEl.textContent = "฿0.00";
    changeEl.style.color = "var(--success)";
    confirmBtn.disabled = true;
    return;
  }

  if (paymentMethod === "qr") {
    confirmBtn.disabled = false;
    return;
  }

  const received = parseFloat(cashReceivedInput.value) || 0;
  const change = received - netTotal;

  if (received === 0) {
    changeEl.textContent = "฿0.00";
    changeEl.style.color = "var(--text-muted)";
    confirmBtn.disabled = true;
  } else if (change < 0) {
    changeEl.textContent = `ขาดอีก ฿${Math.abs(change).toFixed(2)}`;
    changeEl.style.color = "var(--danger)";
    confirmBtn.disabled = true;
  } else {
    changeEl.textContent = `฿${change.toFixed(2)}`;
    changeEl.style.color = "var(--success)";
    confirmBtn.disabled = false;
  }
}

cashReceivedInput.addEventListener("input", calculateChange);

// ปุ่มธนบัตรด่วน (พอดี, 100, 500, 1000)
document.querySelectorAll(".quick-cash").forEach((btn) => {
  btn.addEventListener("click", () => {
    const netTotal = getNetTotal();
    if (netTotal <= 0) return;

    if (btn.dataset.amount === "exact") {
      cashReceivedInput.value = netTotal;
    } else {
      cashReceivedInput.value = Number(btn.dataset.amount);
    }
    calculateChange();
  });
});

// แสดง QR พร้อมเพย์จากไฟล์จริงในโฟลเดอร์ imges
function renderPromptPayQR() {
  const container = document.getElementById("qr-code-container");
  container.innerHTML = `
    <img
      src="imges/พอมเพย์.jpg"
      alt="QR พร้อมเพย์สำหรับสแกนชำระเงิน"
      class="promptpay-qr-image"
    >
  `;
}

// ============================================================================
// 6. ยืนยันการชำระเงิน & ออกใบเสร็จ (CHECKOUT & RECEIPT)
// ============================================================================
document.getElementById("confirm-payment-btn").addEventListener("click", () => {
  if (cart.length === 0) return;

  const netTotal = getNetTotal();
  const received = paymentMethod === "cash" ? parseFloat(cashReceivedInput.value) || netTotal : netTotal;
  const change = paymentMethod === "cash" ? received - netTotal : 0;

  // บันทึกประวัติการขายลง LocalStorage
  const orderRecord = {
    orderId: "ORD-" + Date.now().toString().slice(-6),
    timestamp: new Date().toLocaleString("th-TH"),
    items: [...cart],
    total: netTotal,
    method: paymentMethod === "cash" ? "เงินสด (Cash)" : "QR พร้อมเพย์",
    received,
    change,
    cashier: currentUser.username
  };

  ordersHistory.push(orderRecord);
  saveStorage();

  // แสดงใบเสร็จรับเงิน
  showReceipt(orderRecord);

  // ล้างตะกร้าเตรียมรับลูกค้าท่านถัดไป
  cart = [];
  cashReceivedInput.value = "";
  updateCartUI();
  renderAdminDashboard();
});

function showReceipt(order) {
  const receiptContent = document.getElementById("receipt-content");
  const itemsHtml = order.items
    .map(
      (item) => `
      <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
        <div>
          <strong>${item.name}</strong> (${item.type}) x${item.qty}
          <div style="font-size:0.78rem; color:#78716C;">
            หวาน ${item.sweet} ${item.toppings.length ? "| + " + item.toppings.join(", ") : ""}
          </div>
        </div>
        <span>฿${(item.unitPrice * item.qty).toFixed(2)}</span>
      </div>
    `
    )
    .join("");

  receiptContent.innerHTML = `
    <div style="text-align:center; border-bottom:1px dashed #D6D3D1; padding-bottom:12px; margin-bottom:12px;">
      <img src="imges/logo1.png" alt="Pornsawan Café Logo" style="width:72px; height:72px; object-fit:contain; display:block; margin:0 auto 6px;">
      <h3 style="color:#F97316; margin:2px 0;">Pornsawan Café</h3>
      <small style="color:#78716C;">ใบเสร็จรับเงินอย่างย่อ</small><br>
      <small style="color:#78716C;">เลขที่: ${order.orderId} | ${order.timestamp}</small>
    </div>

    <div style="border-bottom:1px dashed #D6D3D1; padding-bottom:10px; margin-bottom:10px;">
      ${itemsHtml}
    </div>

    <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1.05rem; margin-bottom:6px;">
      <span>ยอดสุทธิ</span>
      <span style="color:#F97316;">฿${order.total.toFixed(2)}</span>
    </div>
    <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:#57534E;">
      <span>ชำระโดย (${order.method})</span>
      <span>฿${order.received.toFixed(2)}</span>
    </div>
    <div style="display:flex; justify-content:space-between; font-size:0.95rem; font-weight:600; color:#16A34A; margin-top:4px;">
      <span>เงินทอน</span>
      <span>฿${order.change.toFixed(2)}</span>
    </div>

    <div style="text-align:center; margin-top:16px; padding-top:10px; border-top:1px dashed #D6D3D1; color:#78716C; font-size:0.8rem;">
      ขอบคุณที่ใช้บริการครับ 
    </div>
  `;

  document.getElementById("receipt-modal").classList.remove("hidden");
}

document.getElementById("close-receipt-btn").addEventListener("click", () => {
  document.getElementById("receipt-modal").classList.add("hidden");
});

// ============================================================================
// 7. ระบบจัดการหลังบ้านสำหรับ ADMIN (ADMIN DASHBOARD & MENU CRUD)
// ============================================================================
function renderAdminDashboard() {
  const totalSales = ordersHistory.reduce((sum, o) => sum + o.total, 0);
  document.getElementById("admin-total-sales").textContent = `฿${totalSales.toLocaleString("th-TH", {
    minimumFractionDigits: 2
  })}`;
  document.getElementById("admin-total-orders").textContent = `${ordersHistory.length} ออเดอร์`;
  document.getElementById("admin-total-menus").textContent = `${menus.length} เมนู`;

  const tbody = document.getElementById("admin-menu-tbody");
  tbody.innerHTML = "";

  menus.forEach((menu) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="admin-menu-name">
          <img class="admin-menu-thumb" src="${getMenuImage(menu)}" alt="${menu.name}">
          <span>${menu.name}</span>
        </div>
      </td>
      <td>${CATEGORY_NAMES[menu.category] || menu.category}</td>
      <td>฿${menu.price}</td>
      <td>
        <button class="btn-outline-sm" onclick="editMenuPrice(${menu.id})">แก้ราคา</button>
        <button class="btn-text-danger" style="margin-left:8px;" onclick="deleteMenu(${menu.id})">ลบ</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// เพิ่มเมนูใหม่
document.getElementById("add-menu-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("new-menu-name").value.trim();
  const category = document.getElementById("new-menu-category").value;
  const price = Number(document.getElementById("new-menu-price").value);
  const icon = document.getElementById("new-menu-icon").value.trim() || "☕";
  const imageInput = document.getElementById("new-menu-image");
  const imageFile = imageInput.files[0];

  const saveMenu = (image = "") => {
    const newMenu = {
      id: Date.now(),
      name,
      category,
      price,
      icon,
      image
    };

    menus.push(newMenu);
    saveStorage();
    renderMenuGrid();
    renderAdminDashboard();
    e.target.reset();
    document.getElementById("new-menu-icon").value = "☕";
  };

  if (imageFile) {
    compressMenuImage(imageFile, (compressedImage) => saveMenu(compressedImage));
  } else {
    saveMenu("");
  }
});

function compressMenuImage(file, callback) {
  if (file.size > 8 * 1024 * 1024) {
    alert("กรุณาเลือกรูปขนาดไม่เกิน 8 MB");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => alert("อ่านไฟล์รูปไม่สำเร็จ กรุณาเลือกไฟล์ใหม่");
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => alert("รูปที่เลือกไม่ใช่ไฟล์ภาพที่ใช้งานได้");
    image.onload = () => {
      const maxSize = 420;
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL("image/jpeg", 0.78));
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
}

// แก้ไขราคาเมนู
window.editMenuPrice = function (id) {
  const target = menus.find((m) => m.id === id);
  if (!target) return;
  const newPrice = prompt(`แก้ไขราคาเริ่มต้นของ "${target.name}" (บาท):`, target.price);
  if (newPrice !== null && !isNaN(Number(newPrice)) && Number(newPrice) > 0) {
    target.price = Number(newPrice);
    saveStorage();
    renderMenuGrid();
    renderAdminDashboard();
  }
};

// ลบเมนู
window.deleteMenu = function (id) {
  const target = menus.find((m) => m.id === id);
  if (!target) return;
  if (confirm(`ยืนยันการลบเมนู "${target.name}" ออกจากระบบใช่หรือไม่?`)) {
    menus = menus.filter((m) => m.id !== id);
    saveStorage();
    renderMenuGrid();
    renderAdminDashboard();
  }
};

// รีเซ็ตข้อมูลเริ่มต้นทั้งหมด
document.getElementById("reset-default-btn").addEventListener("click", () => {
  if (confirm("ต้องการรีเซ็ตเมนูทั้งหมดกลับเป็นค่าเริ่มต้นของร้านใช่หรือไม่?")) {
    menus = [...DEFAULT_MENUS];
    saveStorage();
    renderMenuGrid();
    renderAdminDashboard();
  }
});

// รีเซ็ตยอดขายรวมและจำนวนออเดอร์ (ไม่ลบเมนู)
document.getElementById("reset-sales-btn").addEventListener("click", () => {
  if (confirm("ยืนยันรีเซ็ตยอดขายรวมและจำนวนออเดอร์ทั้งหมดเป็น 0 ใช่หรือไม่?")) {
    ordersHistory = [];
    saveStorage();
    renderAdminDashboard();
  }
});

// รีเซ็ตจำนวนออเดอร์ทั้งหมด
document.getElementById("reset-orders-btn").addEventListener("click", () => {
  if (confirm("ยืนยันรีเซ็ตจำนวนออเดอร์ทั้งหมดเป็น 0 ใช่หรือไม่?")) {
    ordersHistory = [];
    saveStorage();
    renderAdminDashboard();
  }
});

// ตัวอ่านและการตรวจข้อมูลสำรองถูกกำหนดด้านบนเพื่อป้องกันข้อมูลเสีย
function readStoredArray(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("ข้อมูลไม่ใช่รูปแบบรายการ");
    return parsed;
  } catch (error) {
    console.warn(`พบข้อมูล ${key} ไม่สมบูรณ์ กำลังกู้คืนค่าเริ่มต้น`, error);
    try {
      const damaged = localStorage.getItem(key);
      if (damaged) localStorage.setItem(`${key}_backup`, damaged);
    } catch (_) {}
    return fallback;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`ไม่สามารถบันทึก ${key} ได้`, error);
    alert("พื้นที่เก็บข้อมูลบนอุปกรณ์เต็ม กรุณาลบรูปเมนูที่ไม่ใช้งานหรือรีเซ็ตข้อมูลเริ่มต้น");
    return false;
  }
}