require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;
const MAX_TABLES = Math.max(1, Number.parseInt(process.env.MAX_TABLES || "50", 10) || 50);

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;
const DISCORD_WEBHOOK_USERNAME = process.env.DISCORD_WEBHOOK_USERNAME || "Bánh Đa Cua Cô Huệ";
const DISCORD_WEBHOOK_AVATAR_URL = process.env.DISCORD_WEBHOOK_AVATAR_URL || "";

const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || "").trim() || "admin123";
if (!(process.env.ADMIN_PASSWORD || "").trim()) {
  console.warn("⚠️ Chưa đặt ADMIN_PASSWORD trong .env — đang dùng mật khẩu mặc định 'admin123'.");
}

if (!DISCORD_WEBHOOK_URL) {
  console.error("❌ Thiếu DISCORD_WEBHOOK_URL trong file .env");
  process.exit(1);
}

// =========================================================
// CONSTANTS & CATALOG
// =========================================================

const TOPPINGS = [
  "ĐẬU",
  "THỊT TRẦN",
  "CHẢ LÁ LỐT",
  "CHẢ GIÒ",
  "THỊT RÁN",
  "CHẢ VIÊN",
  "TRỨNG CÚT",
  "CHẢ CÁ",
  "CÁ RÁN"
];

const GIA_VI = [
  "HÀNH LÁ",
  "HÀNH PHI",
  "MÌ CHÍNH"
];

const VALID_DRINK_CATEGORIES = new Set(["herbal", "tea", "soda", "water"]);

const FOOD_CATALOG = [
  {
    groupKey: "thapCam",
    name: "Bánh Đa / Bún Thập Cẩm",
    price: 30000,
    defaultType: "Thập cẩm",
    variants: [
      { id: "tc_trang", key: "trang", label: "Bánh đa trắng", billName: "Trắng" },
      { id: "tc_do", key: "do", label: "Bánh đa đỏ", billName: "Đỏ" },
      { id: "tc_bun", key: "bun", label: "Bún", billName: "Bún" }
    ]
  },
  {
    groupKey: "sieuTopping",
    name: "Bánh Đa / Bún Siêu Topping",
    price: 50000,
    defaultType: "Siêu topping",
    variants: [
      { id: "st_trang", key: "trang", label: "Bánh đa trắng", billName: "Trắng 50k" },
      { id: "st_do", key: "do", label: "Bánh đa đỏ", billName: "Đỏ 50k" },
      { id: "st_bun", key: "bun", label: "Bún", billName: "Bún 50k" }
    ]
  },
  {
    groupKey: "tron",
    name: "Bánh Đa / Bún Trộn Thập Cẩm",
    price: 35000,
    defaultType: "Trộn thập cẩm",
    variants: [
      { id: "tron_trang", key: "trang", label: "Bánh đa trắng", billName: "Trắng trộn" },
      { id: "tron_do", key: "do", label: "Bánh đa đỏ", billName: "Đỏ trộn" },
      { id: "tron_bun", key: "bun", label: "Bún", billName: "Bún trộn" }
    ]
  },
  {
    groupKey: "tronThapCamSieuTopping",
    name: "Bánh Đa / Bún Trộn Siêu Topping",
    price: 50000,
    defaultType: "Trộn thập cẩm siêu topping",
    variants: [
      { id: "tron_st_tc_trang", key: "trang", label: "Bánh đa trắng", billName: "Trắng trộn 50k" },
      { id: "tron_st_tc_do", key: "do", label: "Bánh đa đỏ", billName: "Đỏ trộn 50k" },
      { id: "tron_st_tc_bun", key: "bun", label: "Bún", billName: "Bún trộn 50k" }
    ]
  }
];

const VALID_GROUP_KEYS = new Set(FOOD_CATALOG.map(g => g.groupKey));
const VALID_VARIANT_IDS = new Set(FOOD_CATALOG.flatMap(g => g.variants.map(v => v.id)));
const VALID_TOPPINGS = new Set(TOPPINGS);
const VALID_GIA_VI = new Set(GIA_VI);

const MENU_CONFIG_PATH = path.join(__dirname, "menu-config.json");
const VOUCHER_PATH = path.join(__dirname, "voucher.json");

const DEFAULT_MENU_CONFIG = {
  disabledGroups: [],
  disabledVariants: [],
  disabledToppings: [],
  disabledGiaVi: [],
  drinks: [
    {
      id: "nuocSam",
      name: "Nước sâm thanh nhiệt",
      price: 5000,
      category: "herbal",
      placeholder: "Ghi chú (VD: ít đá, không đá...)",
      available: true
    },
    {
      id: "nuocVoi",
      name: "Nước vối mát lạnh",
      price: 5000,
      category: "tea",
      placeholder: "Ghi chú (VD: ít đá, nhiều đá...)",
      available: true
    },
    {
      id: "coca",
      name: "Coca-Cola",
      price: 15000,
      category: "soda",
      placeholder: "Ghi chú (VD: thêm cốc đá...)",
      available: true
    },
    {
      id: "pepsi",
      name: "Pepsi",
      price: 15000,
      category: "soda",
      placeholder: "Ghi chú (VD: thêm cốc đá...)",
      available: true
    },
    {
      id: "sting",
      name: "Sting dâu",
      price: 15000,
      category: "soda",
      placeholder: "Ghi chú (VD: thêm cốc đá...)",
      available: true
    },
    {
      id: "nuocLoc",
      name: "Nước suối / Nước lọc",
      price: 12000,
      category: "water",
      placeholder: "Ghi chú (VD: ướp lạnh, không lạnh...)",
      available: true
    }
  ]
};

const FOOTER_NOTE = `** Anh / Chị nhớ mang tờ này ra quầy
  đưa cho nhân viên khi thanh toán **
  
  Service made by NAM ( Chilling Coder)`;

// =========================================================
// MIDDLEWARE
// =========================================================

app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

// =========================================================
// RATE LIMITING & ADMIN SESSION STORE
// =========================================================

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();

  // Periodic cleanup of expired buckets
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 30000));
  timer.unref?.();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        message: message || "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút."
      });
    }

    return next();
  };
}

const orderRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 6,
  message: "Bạn gửi đơn quá nhanh, vui lòng đợi một chút rồi thử lại."
});

const voucherRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: "Kiểm tra voucher quá nhiều lần, vui lòng thử lại sau 1 phút."
});

const adminLoginRateLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 10,
  message: "Thử đăng nhập quá nhiều lần, vui lòng đợi 5 phút."
});

// Cooldown per table to stop accidental double-clicks across tabs/reloads
const tableLastOrderAt = new Map();
const TABLE_COOLDOWN_MS = 5000;

// In-memory admin tokens (12h TTL)
const adminSessions = new Map();
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function safeComparePassword(input, expected) {
  const a = Buffer.from(String(input ?? ""), "utf8");
  const b = Buffer.from(String(expected ?? ""), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getBearerToken(req) {
  const header = String(req.headers.authorization || "");
  if (!header.startsWith("Bearer ")) return "";
  return header.slice(7).trim();
}

function requireAdmin(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Chưa đăng nhập quản trị." });
  }
  const session = adminSessions.get(token);
  if (!session || Date.now() >= session.expiresAt) {
    adminSessions.delete(token);
    return res.status(401).json({ message: "Phiên đăng nhập đã hết hạn." });
  }
  return next();
}

// =========================================================
// MENU CONFIG HELPERS (menu-config.json)
// =========================================================

function sanitizeDrinkId(rawId, fallbackName) {
  const base = String(rawId || fallbackName || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
  return base || `drink_${Date.now()}`;
}

function sanitizeMenuConfig(raw) {
  const src = raw && typeof raw === "object" ? raw : {};

  const disabledGroups = Array.isArray(src.disabledGroups)
    ? [...new Set(src.disabledGroups.map(String).filter(k => VALID_GROUP_KEYS.has(k)))]
    : [];

  const disabledVariants = Array.isArray(src.disabledVariants)
    ? [...new Set(src.disabledVariants.map(String).filter(id => VALID_VARIANT_IDS.has(id)))]
    : [];

  const disabledToppings = Array.isArray(src.disabledToppings)
    ? [...new Set(src.disabledToppings.map(x => String(x).trim().toUpperCase()).filter(t => VALID_TOPPINGS.has(t)))]
    : [];

  const disabledGiaVi = Array.isArray(src.disabledGiaVi)
    ? [...new Set(src.disabledGiaVi.map(x => String(x).trim().toUpperCase()).filter(g => VALID_GIA_VI.has(g)))]
    : [];

  const rawDrinks = Array.isArray(src.drinks) ? src.drinks : DEFAULT_MENU_CONFIG.drinks;
  const seenIds = new Set();
  const drinks = [];

  for (const item of rawDrinks) {
    if (!item || typeof item !== "object") continue;
    const name = String(item.name || "").trim().slice(0, 80);
    if (!name) continue;

    let id = sanitizeDrinkId(item.id, name);
    while (seenIds.has(id)) {
      id = `${id}_${seenIds.size + 1}`;
    }
    seenIds.add(id);

    const parsedPrice = Number.parseInt(item.price, 10);
    const price = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? Math.min(parsedPrice, 1000000) : 0;
    const category = VALID_DRINK_CATEGORIES.has(item.category) ? item.category : "soda";
    const placeholder = String(item.placeholder || "Ghi chú (VD: ít đá, không đá...)").trim().slice(0, 120);
    const available = item.available !== false;

    drinks.push({ id, name, price, category, placeholder, available });
  }

  return {
    disabledGroups,
    disabledVariants,
    disabledToppings,
    disabledGiaVi,
    drinks
  };
}

function loadMenuConfig() {
  try {
    if (!fs.existsSync(MENU_CONFIG_PATH)) {
      const initial = sanitizeMenuConfig(DEFAULT_MENU_CONFIG);
      saveMenuConfig(initial);
      return initial;
    }
    const parsed = JSON.parse(fs.readFileSync(MENU_CONFIG_PATH, "utf8"));
    return sanitizeMenuConfig(parsed);
  } catch (err) {
    console.error("❌ Lỗi đọc menu-config.json, dùng mặc định:", err.message);
    return sanitizeMenuConfig(DEFAULT_MENU_CONFIG);
  }
}

function saveMenuConfig(config) {
  const clean = sanitizeMenuConfig(config);
  const tmpPath = `${MENU_CONFIG_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(clean, null, 2) + "\n", "utf8");
  fs.renameSync(tmpPath, MENU_CONFIG_PATH);
  return clean;
}

// =========================================================
// VOUCHER ENGINE (Unified reader + expiry + discount math)
// =========================================================

function getTodayVN() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function normalizeVoucherCode(code) {
  return typeof code === "string" ? code.trim().toUpperCase() : "";
}

function resolveVoucherDiscount(voucher) {
  if (voucher.discountType === "percent" && Number(voucher.discountValue) > 0) {
    return {
      discountType: "percent",
      discountValue: Math.min(100, Math.max(0, Number(voucher.discountValue)))
    };
  }
  if (voucher.discountType === "fixed" && Number(voucher.discountValue) > 0) {
    return {
      discountType: "fixed",
      discountValue: Math.max(0, Math.round(Number(voucher.discountValue)))
    };
  }
  if (voucher.discountType === "gift") {
    return { discountType: "gift", discountValue: 0 };
  }

  // Fallback smart parsing from `gift` text (e.g. "Giảm 20%", "Giảm 15.000đ", "Giảm 10k")
  const text = String(voucher.gift || "");
  const pctMatch = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch) {
    const pct = Number.parseFloat(pctMatch[1]);
    if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
      return { discountType: "percent", discountValue: pct };
    }
  }

  const kMatch = text.match(/(\d+)\s*k\b/i);
  if (kMatch) {
    return { discountType: "fixed", discountValue: Number.parseInt(kMatch[1], 10) * 1000 };
  }

  const vndMatch = text.match(/(\d{1,3}(?:[.,]\d{3})+|\d{4,})\s*(?:đ|d|vnd)?/i);
  if (vndMatch) {
    const amount = Number.parseInt(vndMatch[1].replace(/[.,]/g, ""), 10);
    if (Number.isFinite(amount) && amount > 0) {
      return { discountType: "fixed", discountValue: amount };
    }
  }

  return { discountType: "gift", discountValue: 0 };
}

function findVoucher(rawCode) {
  const code = normalizeVoucherCode(rawCode);
  if (!code) {
    return { valid: false, expired: false, message: "Vui lòng nhập mã voucher." };
  }

  try {
    if (!fs.existsSync(VOUCHER_PATH)) {
      return { valid: false, expired: false, message: "Voucher không hợp lệ." };
    }

    const voucherData = JSON.parse(fs.readFileSync(VOUCHER_PATH, "utf8"));
    const list = Array.isArray(voucherData.vouchers) ? voucherData.vouchers : [];
    const found = list.find(v => normalizeVoucherCode(v?.code) === code);

    if (!found) {
      return {
        valid: false,
        expired: false,
        message: "Mã không hợp lệ. Hãy ghé thăm FANPAGE để nhận VOUCHER mới nhất."
      };
    }

    const expiresAt = String(found.expiresAt || voucherData.expiresAt || voucherData.date || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) {
      const today = getTodayVN();
      if (today > expiresAt) {
        return {
          valid: false,
          expired: true,
          expiresAt,
          message: `Mã voucher đã hết hạn (hạn dùng đến ${expiresAt}).`
        };
      }
    }

    const { discountType, discountValue } = resolveVoucherDiscount(found);

    return {
      valid: true,
      expired: false,
      code,
      gift: String(found.gift || "").trim() || "Ưu đãi hợp lệ",
      discountType,
      discountValue,
      expiresAt: expiresAt || null
    };
  } catch (error) {
    console.error("❌ Lỗi đọc voucher.json:", error.message);
    return { valid: false, expired: false, message: "Không thể kiểm tra voucher lúc này." };
  }
}

function calculateDiscount(subtotal, voucher) {
  if (!voucher || !voucher.valid || subtotal <= 0) {
    return { discountAmount: 0, finalTotal: subtotal };
  }
  let discountAmount = 0;
  if (voucher.discountType === "percent") {
    discountAmount = Math.round(subtotal * (voucher.discountValue / 100));
  } else if (voucher.discountType === "fixed") {
    discountAmount = Math.min(subtotal, voucher.discountValue);
  }
  discountAmount = Math.max(0, Math.min(subtotal, discountAmount));
  return {
    discountAmount,
    finalTotal: Math.max(0, subtotal - discountAmount)
  };
}

// =========================================================
// BOWL & MESSAGE FORMATTING HELPERS
// =========================================================

function centerText(text, width = 40) {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return " ".repeat(padding) + text;
}

function clampQty(value) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, 100);
}

function normalizeToppingList(values) {
  if (!Array.isArray(values)) return [];
  const selected = new Set(
    values.map(x => String(x).trim().toUpperCase()).filter(Boolean)
  );
  return TOPPINGS.filter(x => selected.has(x));
}

function normalizeGiaVi(rawGiaVi) {
  const result = {};
  if (!rawGiaVi || typeof rawGiaVi !== "object") return result;
  for (const key of GIA_VI) {
    if (rawGiaVi[key] === "Không") {
      result[key] = "Không";
    }
  }
  return result;
}

function normalizeBowlCustomization(raw, disabledToppings = new Set()) {
  if (!raw || typeof raw !== "object") return null;

  const source = raw.tuyChinhKhiGui || raw.tuyChinh || raw;
  const availableToppings = TOPPINGS.filter(t => !disabledToppings.has(t));
  const availableSet = new Set(availableToppings);

  let only = normalizeToppingList(source.only).filter(t => availableSet.has(t));
  let remove = normalizeToppingList(source.remove).filter(t => availableSet.has(t));
  const note = String(source.note || source.ghiChu || "").trim().slice(0, 200);
  const giaVi = normalizeGiaVi(source.giaVi);

  // Prevent same topping appearing in both lists
  const removeSet = new Set(remove);
  only = only.filter(t => !removeSet.has(t));

  // Selecting all currently available toppings on either side = standard bowl (preserve giaVi + note!)
  if (
    availableToppings.length === 0 ||
    only.length === availableToppings.length ||
    remove.length === availableToppings.length
  ) {
    only = [];
    remove = [];
  } else if (only.length > availableToppings.length / 2) {
    remove = availableToppings.filter(t => !only.includes(t));
    only = [];
  } else if (remove.length > availableToppings.length / 2) {
    only = availableToppings.filter(t => !remove.includes(t));
    remove = [];
  }

  if (
    only.length === 0 &&
    remove.length === 0 &&
    note === "" &&
    Object.keys(giaVi).length === 0
  ) {
    return null;
  }

  return { only, remove, giaVi, note };
}

function findSoldOutOnlyToppings(product, disabledToppings) {
  if (!disabledToppings || disabledToppings.size === 0) return [];
  const qty = clampQty(product?.soLuong);
  if (!qty) return [];

  const source = Array.isArray(product?.cacBat)
    ? product.cacBat
    : Array.isArray(product?.bats)
      ? product.bats
      : [];

  const found = new Set();
  for (let i = 0; i < qty; i++) {
    const raw = source[i];
    if (!raw || typeof raw !== "object") continue;
    const inner = raw.tuyChinhKhiGui || raw.tuyChinh || raw;
    for (const t of normalizeToppingList(inner.only)) {
      if (disabledToppings.has(t)) found.add(t);
    }
  }
  return [...found];
}

function extractBowls(product, disabledToppings = new Set()) {
  const qty = clampQty(product?.soLuong);
  if (!qty) return [];

  const source = Array.isArray(product?.cacBat)
    ? product.cacBat
    : Array.isArray(product?.bats)
      ? product.bats
      : [];

  const bowls = [];
  for (let i = 0; i < qty; i++) {
    bowls.push(normalizeBowlCustomization(source[i] || null, disabledToppings));
  }
  return bowls;
}

function formatWrapped(text, maxLen = 34) {
  const rawLines = String(text || "")
    .split(/\r?\n/)
    .map(x => x.trim())
    .filter(Boolean);

  const output = [];
  for (const line of rawLines) {
    const words = line.split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!current) {
        current = word;
        continue;
      }
      const candidate = current + " " + word;
      if (candidate.length > maxLen) {
        output.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) output.push(current);
  }
  return output;
}

function pad(text, len) {
  const value = String(text ?? "");
  if (value.length >= len) return value.slice(0, len);
  return value + " ".repeat(len - value.length);
}

function money(value) {
  return Number(value || 0).toLocaleString("vi-VN") + "đ";
}

function getBowlPresentation(customization, defaultType) {
  if (!customization) {
    return { main: defaultType, note: "", giaVi: {} };
  }

  let main = defaultType;
  if (customization.only?.length) {
    main = "✅ Chỉ ăn: " + customization.only.join(", ");
  }
  if (customization.remove?.length) {
    main = "❌ Không ăn: " + customization.remove.join(", ");
  }

  return {
    main,
    note: customization.note || "",
    giaVi: customization.giaVi || {}
  };
}

/**
 * Validate order against menu-config.json AND build formatted Discord receipt + totals.
 */
function processOrder(data, menuConfig) {
  const disabledGroups = new Set(menuConfig.disabledGroups);
  const disabledVariants = new Set(menuConfig.disabledVariants);
  const disabledToppings = new Set(menuConfig.disabledToppings);

  let subtotal = 0;
  let totalItems = 0;
  const foodLines = [];
  const drinkLines = [];

  for (const group of FOOD_CATALOG) {
    const groupData = data[group.groupKey];
    for (const variant of group.variants) {
      const product = groupData?.[variant.key];
      const qty = clampQty(product?.soLuong);
      if (!qty) continue;

      if (disabledGroups.has(group.groupKey) || disabledVariants.has(variant.id)) {
        return {
          error: `Món "${group.name} — ${variant.label}" hiện đang tạm hết. Vui lòng tải lại trang và chọn món khác.`
        };
      }

      // Check raw "only" selections BEFORE normalization so inverted "remove" never falsely triggers sold-out errors
      const soldOutPicked = findSoldOutOnlyToppings(product, disabledToppings);
      if (soldOutPicked.length > 0) {
        return {
          error: `Topping "${soldOutPicked.join(", ")}" hiện đang tạm hết. Vui lòng chỉnh lại bát trước khi gửi đơn.`
        };
      }

      const bowls = extractBowls(product, disabledToppings);

      const lineTotal = qty * group.price;
      subtotal += lineTotal;
      totalItems += qty;

      foodLines.push(
        pad(variant.billName, 18) +
        " | SL:" +
        pad(qty, 4) +
        " | " +
        pad(money(lineTotal), 14)
      );

      const groups = new Map();
      for (const customization of bowls) {
        const presentation = getBowlPresentation(customization, group.defaultType);
        const key = JSON.stringify({
          main: presentation.main,
          note: presentation.note,
          giaVi: presentation.giaVi
        });
        if (groups.has(key)) {
          groups.get(key).qty += 1;
        } else {
          groups.set(key, {
            qty: 1,
            main: presentation.main,
            note: presentation.note,
            giaVi: presentation.giaVi
          });
        }
      }

      for (const grp of groups.values()) {
        const boGiaVi = Object.keys(grp.giaVi).filter(x => grp.giaVi[x] === "Không");
        const isDefault = grp.main === group.defaultType && !grp.note && boGiaVi.length === 0;

        if (!isDefault) {
          foodLines.push(`   ${grp.qty} x ${grp.main}`);
        }
        if (boGiaVi.length) {
          foodLines.push(`       🧂 Bỏ gia vị: ${boGiaVi.join(", ")}`);
        }
        if (grp.note) {
          for (const noteLine of formatWrapped(grp.note, 28)) {
            foodLines.push(`       📝 ${noteLine}`);
          }
        }
      }

      foodLines.push("");
    }
  }

  // Dynamic drinks from menu-config.json
  const orderedDrinks = data.nuocUong && typeof data.nuocUong === "object" ? data.nuocUong : {};
  for (const drink of menuConfig.drinks) {
    const item = orderedDrinks[drink.id];
    const qty = clampQty(item?.soLuong);
    if (!qty) continue;

    if (!drink.available) {
      return {
        error: `Đồ uống "${drink.name}" hiện đang tạm hết. Vui lòng tải lại trang và chọn lại.`
      };
    }

    const lineTotal = qty * drink.price;
    subtotal += lineTotal;
    totalItems += qty;

    drinkLines.push(
      pad(drink.name, 18) +
      " | SL:" +
      pad(qty, 4) +
      " | " +
      pad(money(lineTotal), 14)
    );

    const note = String(item?.ghiChu || item?.note || "").trim().slice(0, 120);
    if (note) {
      for (const noteLine of formatWrapped(note, 28)) {
        drinkLines.push(`   📝 ${noteLine}`);
      }
    }
    drinkLines.push("");
  }

  if (totalItems === 0 || subtotal <= 0) {
    return { error: "Đơn hàng đang trống, vui lòng chọn ít nhất 1 món." };
  }

  // Validate voucher if provided
  const voucherCode = normalizeVoucherCode(data.voucherCode);
  let appliedVoucher = null;
  if (voucherCode) {
    const check = findVoucher(voucherCode);
    if (!check.valid) {
      return { error: check.message || "Mã voucher không hợp lệ." };
    }
    appliedVoucher = check;
  }

  const { discountAmount, finalTotal } = calculateDiscount(subtotal, appliedVoucher);

  // Build final formatted receipt
  const lines = [`═════ 🍜 ĐƠN MỚI - BÀN ${data.soBan} ═════`, ""];

  if (foodLines.length > 0) {
    lines.push("══════ 📦 ĐỒ ĂN ══════", "", ...foodLines);
  }

  if (drinkLines.length > 0) {
    lines.push("══════ 🥤 NƯỚC UỐNG ══════", "", ...drinkLines);
  }

  if (appliedVoucher) {
    lines.push(
      "══════ 🎁 VOUCHER ══════",
      "",
      `Mã: ${appliedVoucher.code} (${appliedVoucher.gift})`,
      ""
    );
  }

  lines.push("");
  if (discountAmount > 0) {
    lines.push(pad("TẠM TÍNH:", 18) + "   " + money(subtotal));
    lines.push(pad("GIẢM GIÁ:", 18) + "   -" + money(discountAmount));
    lines.push(pad("TỔNG THANH TOÁN:", 18) + "   " + money(finalTotal));
  } else {
    lines.push(pad("TỔNG:", 18) + "   " + money(finalTotal));
  }
  lines.push("");

  for (const line of FOOTER_NOTE.split("\n")) {
    lines.push(centerText(line));
  }

  return {
    error: null,
    totalItems,
    subtotal,
    discountAmount,
    finalTotal,
    appliedVoucher,
    message: lines.join("\n")
  };
}

// =========================================================
// PAGE ROUTES
// =========================================================

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

// =========================================================
// REALTIME SSE BROADCAST (Admin -> Ordering clients)
// =========================================================

const sseClients = new Set();
const MAX_SSE_CLIENTS = 500;

function getPublicMenuPayload(config = loadMenuConfig()) {
  return JSON.stringify({
    ...config,
    maxTables: MAX_TABLES
  });
}

function broadcastMenuConfig(config) {
  if (sseClients.size === 0) return;
  const frame = `event: menu-update\ndata: ${getPublicMenuPayload(config)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

const sseHeartbeat = setInterval(() => {
  if (sseClients.size === 0) return;
  for (const res of sseClients) {
    try {
      res.write(": ping\n\n");
    } catch {
      sseClients.delete(res);
    }
  }
}, 25000);
sseHeartbeat.unref?.();

// =========================================================
// PUBLIC API ROUTES
// =========================================================

app.get("/api/menu-config", (req, res) => {
  const config = loadMenuConfig();
  res.json({
    ...config,
    maxTables: MAX_TABLES
  });
});

app.get("/api/menu-stream", (req, res) => {
  if (sseClients.size >= MAX_SSE_CLIENTS) {
    return res.status(503).end();
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  res.write(`retry: 3000\n`);
  res.write(`event: menu-update\ndata: ${getPublicMenuPayload()}\n\n`);

  sseClients.add(res);
  req.on("close", () => {
    sseClients.delete(res);
  });
});

app.post("/api/checkVoucher", voucherRateLimiter, (req, res) => {
  if (typeof req.body?.code !== "string") {
    return res.status(400).json({
      valid: false,
      message: "Mã voucher không hợp lệ."
    });
  }

  const result = findVoucher(req.body.code);
  return res.json(result);
});

app.post("/api/save", orderRateLimiter, async (req, res) => {
  const data = req.body && typeof req.body === "object" ? req.body : {};

  const soBan = Number.parseInt(data.soBan, 10);
  if (!Number.isInteger(soBan) || soBan < 1 || soBan > MAX_TABLES || String(soBan) !== String(data.soBan).trim()) {
    return res.status(400).json({
      message: `Số bàn không hợp lệ (hợp lệ từ bàn 1 đến ${MAX_TABLES}). Vui lòng quét lại mã QR tại bàn.`
    });
  }

  const now = Date.now();
  const lastAt = tableLastOrderAt.get(soBan) || 0;
  if (now - lastAt < TABLE_COOLDOWN_MS) {
    return res.status(429).json({
      message: "Bàn vừa gửi đơn cách đây vài giây, vui lòng chờ một chút để tránh trùng đơn."
    });
  }

  const menuConfig = loadMenuConfig();
  const processed = processOrder({ ...data, soBan }, menuConfig);

  if (processed.error) {
    return res.status(400).json({ message: processed.error });
  }

  try {
    const discordResponse = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: DISCORD_WEBHOOK_USERNAME,
        avatar_url: DISCORD_WEBHOOK_AVATAR_URL,
        content: processed.message
      })
    });

    if (!discordResponse.ok) {
      const errorText = await discordResponse.text();
      console.error("❌ Discord từ chối webhook:", discordResponse.status, errorText);
      return res.status(502).json({
        message: "Không thể gửi đơn tới bếp (Discord từ chối)."
      });
    }

    tableLastOrderAt.set(soBan, now);
    console.log(
      `✅ [ORDER] Bàn ${soBan} | ${processed.totalItems} món | Tạm tính ${money(processed.subtotal)} | Tổng ${money(processed.finalTotal)}`
    );
  } catch (error) {
    console.error("❌ Lỗi gửi Discord:", error.message);
    return res.status(500).json({ message: "Lỗi kết nối khi gửi đơn tới bếp." });
  }

  return res.json({
    message: "Đã nhận đơn hàng",
    summary: {
      soBan,
      totalItems: processed.totalItems,
      subtotal: processed.subtotal,
      discountAmount: processed.discountAmount,
      finalTotal: processed.finalTotal
    },
    discordMessage: processed.message
  });
});

// =========================================================
// ADMIN API ROUTES
// =========================================================

app.post("/api/admin/login", adminLoginRateLimiter, (req, res) => {
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!safeComparePassword(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ message: "Sai mật khẩu quản trị." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  adminSessions.set(token, { expiresAt: Date.now() + ADMIN_SESSION_TTL_MS });

  return res.json({ token });
});

app.post("/api/admin/logout", (req, res) => {
  const token = getBearerToken(req);
  if (token) adminSessions.delete(token);
  return res.json({ ok: true });
});

app.get("/api/admin/config", requireAdmin, (req, res) => {
  res.json({
    config: loadMenuConfig(),
    catalog: {
      foods: FOOD_CATALOG,
      toppings: TOPPINGS,
      giaVi: GIA_VI
    },
    maxTables: MAX_TABLES
  });
});

app.put("/api/admin/config", requireAdmin, (req, res) => {
  try {
    const saved = saveMenuConfig(req.body);
    broadcastMenuConfig(saved);
    return res.json({ ok: true, config: saved });
  } catch (error) {
    console.error("❌ Lỗi lưu menu-config.json:", error.message);
    return res.status(500).json({ message: "Không thể lưu cấu hình thực đơn." });
  }
});

// =========================================================
// START SERVER
// =========================================================

app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT} (Admin: http://localhost:${PORT}/admin)`);
});
