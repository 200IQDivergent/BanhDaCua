/* =========================================================
   Bánh Đa Cua Cô Huệ — Interactive Ordering Application
   Synced with server.js (/api/menu-config, /api/checkVoucher, /api/save)
   ========================================================= */

(() => {
  "use strict";

  // ---------------------------------------------------------
  // 1. MENU & TOPPING CONFIGURATION
  // ---------------------------------------------------------
  const TOPPINGS = [
    { key: "ĐẬU", label: "Đậu" },
    { key: "THỊT TRẦN", label: "Thịt trần" },
    { key: "CHẢ LÁ LỐT", label: "Chả lá lốt" },
    { key: "CHẢ GIÒ", label: "Chả giò" },
    { key: "THỊT RÁN", label: "Thịt rán" },
    { key: "CHẢ VIÊN", label: "Chả viên" },
    { key: "TRỨNG CÚT", label: "Trứng cút" },
    { key: "CHẢ CÁ", label: "Chả cá" },
    { key: "CÁ RÁN", label: "Cá rán" }
  ];

  const ALL_TOPPING_KEYS = TOPPINGS.map(t => t.key);
  const TOPPING_LABELS = Object.fromEntries(TOPPINGS.map(t => [t.key, t.label]));

  const GIA_VI = [
    { key: "HÀNH LÁ", label: "Hành lá" },
    { key: "HÀNH PHI", label: "Hành phi" },
    { key: "MÌ CHÍNH", label: "Mì chính" }
  ];
  const GIA_VI_LABELS = Object.fromEntries(GIA_VI.map(g => [g.key, g.label]));

  const QUICK_NOTES = [
    "Ít nước",
    "Nhiều nước",
    "Để riêng nước",
    "Ít bánh đa",
    "Chần kỹ"
  ];

  const DISH_GROUPS = [
    {
      section: "nuoc",
      groupKey: "thapCam",
      name: "Bánh Đa / Bún Thập Cẩm",
      defaultType: "Thập cẩm",
      price: 30000,
      image: "/images/thap-cam.jpg",
      desc: "Đủ 9 món topping truyền thống: đậu, thịt trần, chả lá lốt, chả giò, thịt rán, chả viên, trứng cút, chả cá, cá rán.",
      variants: [
        { id: "tc_trang", key: "trang", label: "Bánh đa trắng", dot: "trang" },
        { id: "tc_do", key: "do", label: "Bánh đa đỏ", dot: "do" },
        { id: "tc_bun", key: "bun", label: "Bún", dot: "bun" }
      ]
    },
    {
      section: "nuoc",
      groupKey: "sieuTopping",
      name: "Bánh Đa / Bún Siêu Topping",
      defaultType: "Siêu topping",
      price: 50000,
      image: "/images/sieu-topping.jpg",
      desc: "Đầy ắp gấp đôi topping chả lá lốt, cá rán, chả cá, thịt rán & trứng cút trong nước dùng cua đồng béo ngậy.",
      variants: [
        { id: "st_trang", key: "trang", label: "Bánh đa trắng", dot: "trang" },
        { id: "st_do", key: "do", label: "Bánh đa đỏ", dot: "do" },
        { id: "st_bun", key: "bun", label: "Bún", dot: "bun" }
      ]
    },
    {
      section: "tron",
      groupKey: "tron",
      name: "Bánh Đa / Bún Trộn Thập Cẩm",
      defaultType: "Trộn thập cẩm",
      price: 35000,
      image: "/images/tron.jpg",
      desc: "Sợi bánh đa dai mềm trộn sốt đặc trưng, hành phi thơm lừng, ăn kèm đầy đủ 9 loại topping & bát nước dùng.",
      variants: [
        { id: "tron_trang", key: "trang", label: "Bánh đa trắng", dot: "trang" },
        { id: "tron_do", key: "do", label: "Bánh đa đỏ", dot: "do" },
        { id: "tron_bun", key: "bun", label: "Bún", dot: "bun" }
      ]
    },
    {
      section: "tron",
      groupKey: "tronThapCamSieuTopping",
      name: "Bánh Đa / Bún Trộn Siêu Topping",
      defaultType: "Trộn thập cẩm siêu topping",
      price: 50000,
      image: "/images/tron-sieu.jpg",
      desc: "Phiên bản trộn đầy đặn nhất của quán — ngập tràn topping nóng giòn, kèm chén nước dùng cua đồng riêng.",
      variants: [
        { id: "tron_st_tc_trang", key: "trang", label: "Bánh đa trắng", dot: "trang" },
        { id: "tron_st_tc_do", key: "do", label: "Bánh đa đỏ", dot: "do" },
        { id: "tron_st_tc_bun", key: "bun", label: "Bún", dot: "bun" }
      ]
    }
  ];

  const DRINK_ICONS = {
    herbal: `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3"/><path d="M10 2v3"/><path d="M14 2v3"/></svg>`,
    tea: `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    soda: `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15h10"/></svg>`,
    water: `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  };

  const DEFAULT_DRINKS = [
    { id: "nuocSam", name: "Nước sâm thanh nhiệt", price: 5000, category: "herbal", placeholder: "Ghi chú (VD: ít đá, không đá...)", available: true },
    { id: "nuocVoi", name: "Nước vối mát lạnh", price: 5000, category: "tea", placeholder: "Ghi chú (VD: ít đá, nhiều đá...)", available: true },
    { id: "coca", name: "Coca-Cola", price: 15000, category: "soda", placeholder: "Ghi chú (VD: thêm cốc đá...)", available: true },
    { id: "pepsi", name: "Pepsi", price: 15000, category: "soda", placeholder: "Ghi chú (VD: thêm cốc đá...)", available: true },
    { id: "sting", name: "Sting dâu", price: 15000, category: "soda", placeholder: "Ghi chú (VD: thêm cốc đá...)", available: true },
    { id: "nuocLoc", name: "Nước suối / Nước lọc", price: 12000, category: "water", placeholder: "Ghi chú (VD: ướp lạnh, không lạnh...)", available: true }
  ];

  // Lookup map by variant ID
  const VARIANT_MAP = {};
  for (const group of DISH_GROUPS) {
    for (const v of group.variants) {
      VARIANT_MAP[v.id] = {
        ...v,
        groupName: group.name,
        groupKey: group.groupKey,
        defaultType: group.defaultType,
        price: group.price
      };
    }
  }

  // ---------------------------------------------------------
  // 2. APPLICATION STATE
  // ---------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  const rawTable = params.get("table");
  const parsedTable = rawTable !== null && /^\d+$/.test(rawTable.trim())
    ? parseInt(rawTable.trim(), 10)
    : null;

  const state = {
    maxTables: 50,
    lastConfigSignature: "",
    menuConfig: {
      disabledGroups: new Set(),
      disabledVariants: new Set(),
      disabledToppings: new Set(),
      disabledGiaVi: new Set()
    },
    drinks: [...DEFAULT_DRINKS],
    quantities: {},          // id -> number (food variants & drinks)
    bowls: {},               // variantId -> Array<BowlDraft | null>
    drinkNotes: {},          // drinkId -> string
    voucher: {
      code: "",
      valid: false,
      gift: "",
      discountType: "gift",
      discountValue: 0,
      loading: false
    },
    submitting: false,
    modal: {
      variantId: null,
      activeBowlIndex: 0,
      draftQty: 0,
      draftBowls: []
    }
  };

  function isValidTable() {
    return Number.isInteger(parsedTable) && parsedTable >= 1 && parsedTable <= state.maxTables;
  }

  function isGroupDisabled(groupKey) {
    return state.menuConfig.disabledGroups.has(groupKey);
  }

  function isVariantDisabled(variantId) {
    const info = VARIANT_MAP[variantId];
    if (!info) return true;
    return isGroupDisabled(info.groupKey) || state.menuConfig.disabledVariants.has(variantId);
  }

  // ---------------------------------------------------------
  // 3. HELPERS
  // ---------------------------------------------------------
  function formatMoney(n) {
    return Number(n || 0).toLocaleString("vi-VN") + "đ";
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[ch]);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createEmptyBowl() {
    return {
      mode: "default",
      selected: [],
      giaVi: {},
      note: ""
    };
  }

  function ensureBowlArray(variantId, qty) {
    if (!state.bowls[variantId]) state.bowls[variantId] = [];
    const arr = state.bowls[variantId];
    arr.length = qty;
    for (let i = 0; i < qty; i++) {
      if (!arr[i]) arr[i] = null;
    }
  }

  function normalizeBowlForPayload(draft) {
    if (!draft) return null;

    const note = String(draft.note || "").trim();
    const giaVi = {};
    if (draft.giaVi && typeof draft.giaVi === "object") {
      for (const g of GIA_VI) {
        if (draft.giaVi[g.key] === "Không" && !state.menuConfig.disabledGiaVi.has(g.key)) {
          giaVi[g.key] = "Không";
        }
      }
    }

    const availableToppings = ALL_TOPPING_KEYS.filter(k => !state.menuConfig.disabledToppings.has(k));
    let only = [];
    let remove = [];

    if (draft.mode === "only" && Array.isArray(draft.selected)) {
      const sel = new Set(draft.selected);
      only = availableToppings.filter(k => sel.has(k));
    } else if (draft.mode === "remove" && Array.isArray(draft.selected)) {
      const sel = new Set(draft.selected);
      remove = availableToppings.filter(k => sel.has(k));
    }

    if (
      availableToppings.length === 0 ||
      only.length === availableToppings.length ||
      remove.length === availableToppings.length
    ) {
      only = [];
      remove = [];
    } else if (only.length > availableToppings.length / 2) {
      remove = availableToppings.filter(k => !only.includes(k));
      only = [];
    } else if (remove.length > availableToppings.length / 2) {
      only = availableToppings.filter(k => !remove.includes(k));
      remove = [];
    }

    const hasGiaVi = Object.keys(giaVi).length > 0;
    if (only.length === 0 && remove.length === 0 && !hasGiaVi && !note) {
      return null;
    }

    return { only, remove, giaVi, note };
  }

  function isBowlCustomized(draft) {
    return normalizeBowlForPayload(draft) !== null;
  }

  function formatNormalizedParts(norm) {
    if (!norm) return [];
    const parts = [];
    if (norm.only?.length) {
      parts.push("Chỉ ăn: " + norm.only.map(k => TOPPING_LABELS[k] || k).join(", "));
    }
    if (norm.remove?.length) {
      parts.push("Không ăn: " + norm.remove.map(k => TOPPING_LABELS[k] || k).join(", "));
    }
    const excludedGiaVi = Object.keys(norm.giaVi || {}).filter(k => norm.giaVi[k] === "Không");
    if (excludedGiaVi.length) {
      parts.push("Bỏ: " + excludedGiaVi.map(k => GIA_VI_LABELS[k] || k).join(", "));
    }
    if (norm.note) {
      parts.push("Ghi chú: " + norm.note);
    }
    return parts;
  }

  // ---------------------------------------------------------
  // 4. TOAST NOTIFICATIONS
  // ---------------------------------------------------------
  function showToast(message, type = "default", duration = 2800) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  // ---------------------------------------------------------
  // 5. LIVE MENU CONFIG LOADER & REALTIME SYNC (SSE)
  // ---------------------------------------------------------
  function buildConfigSignature(cfg) {
    return JSON.stringify({
      maxTables: cfg.maxTables || state.maxTables,
      disabledGroups: [...(cfg.disabledGroups || [])].sort(),
      disabledVariants: [...(cfg.disabledVariants || [])].sort(),
      disabledToppings: [...(cfg.disabledToppings || [])].sort(),
      disabledGiaVi: [...(cfg.disabledGiaVi || [])].sort(),
      drinks: (cfg.drinks || []).map(d => ({
        id: d.id,
        name: d.name,
        price: d.price,
        category: d.category,
        placeholder: d.placeholder || "",
        available: d.available !== false
      }))
    });
  }

  function applyLiveMenuConfig(cfg, { isRealtime = false } = {}) {
    if (!cfg || typeof cfg !== "object") return;

    const signature = buildConfigSignature(cfg);
    if (isRealtime && signature === state.lastConfigSignature) {
      return;
    }

    const previousDrinks = [...state.drinks];
    state.lastConfigSignature = signature;

    if (Number.isInteger(cfg.maxTables) && cfg.maxTables > 0) {
      state.maxTables = cfg.maxTables;
    }

    state.menuConfig = {
      disabledGroups: new Set(cfg.disabledGroups || []),
      disabledVariants: new Set(cfg.disabledVariants || []),
      disabledToppings: new Set(cfg.disabledToppings || []),
      disabledGiaVi: new Set(cfg.disabledGiaVi || [])
    };

    if (Array.isArray(cfg.drinks)) {
      state.drinks = cfg.drinks;
    }

    // Reconcile existing cart items if something just became sold out or removed
    const removedItems = [];

    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        const qty = state.quantities[v.id] || 0;
        if (qty > 0 && isVariantDisabled(v.id)) {
          state.quantities[v.id] = 0;
          state.bowls[v.id] = [];
          removedItems.push(`${group.name} (${v.label})`);
        } else if (Array.isArray(state.bowls[v.id])) {
          // Strip newly disabled toppings from existing bowl drafts
          for (const bowl of state.bowls[v.id]) {
            if (bowl && Array.isArray(bowl.selected)) {
              bowl.selected = bowl.selected.filter(k => !state.menuConfig.disabledToppings.has(k));
            }
          }
        }
      }
    }

    const newDrinkMap = new Map(state.drinks.map(d => [d.id, d]));
    for (const oldDrink of previousDrinks) {
      const qty = state.quantities[oldDrink.id] || 0;
      const updated = newDrinkMap.get(oldDrink.id);
      if (qty > 0 && (!updated || updated.available === false)) {
        state.quantities[oldDrink.id] = 0;
        delete state.drinkNotes[oldDrink.id];
        removedItems.push(oldDrink.name);
      }
    }

    // Re-render menu while preserving all valid selections & notes
    renderTableHeader();
    renderStockNotice();
    renderDishSections();
    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        updateVariantUI(v.id);
      }
    }

    renderDrinks();
    for (const d of state.drinks) {
      const noteInput = document.getElementById(`drinkNote_${d.id}`);
      if (noteInput && state.drinkNotes[d.id]) {
        noteInput.value = state.drinkNotes[d.id];
      }
      updateDrinkUI(d.id);
    }

    updateCartBar();

    // Keep open modals synchronized live
    const bowlModal = document.getElementById("bowlModal");
    if (bowlModal && !bowlModal.hidden && state.modal.variantId) {
      if (isVariantDisabled(state.modal.variantId)) {
        closeModal("bowlModal");
      } else {
        for (const draft of state.modal.draftBowls) {
          if (draft && Array.isArray(draft.selected)) {
            draft.selected = draft.selected.filter(k => !state.menuConfig.disabledToppings.has(k));
          }
        }
        renderBowlModal();
      }
    }

    const reviewModal = document.getElementById("reviewModal");
    if (reviewModal && !reviewModal.hidden) {
      const { totalItems } = getTotals();
      if (totalItems === 0) {
        closeModal("reviewModal");
      } else {
        openReviewModal();
      }
    }

    if (isRealtime) {
      if (removedItems.length > 0) {
        showToast(`Món bạn chọn vừa tạm hết: ${removedItems.join(", ")}`, "warning", 4200);
      } else {
        showToast("Thực đơn vừa được quán cập nhật", "default", 2200);
      }
    }
  }

  async function loadLiveMenuConfig({ isRealtime = false } = {}) {
    try {
      const res = await fetch("/api/menu-config", { cache: "no-store" });
      if (!res.ok) return;
      const cfg = await res.json();
      applyLiveMenuConfig(cfg, { isRealtime });
    } catch (err) {
      console.warn("Không thể tải /api/menu-config:", err);
    }
  }

  function connectMenuStream() {
    if (typeof EventSource === "undefined") return;

    const es = new EventSource("/api/menu-stream");
    es.addEventListener("menu-update", event => {
      try {
        const cfg = JSON.parse(event.data);
        applyLiveMenuConfig(cfg, { isRealtime: state.lastConfigSignature !== "" });
      } catch (err) {
        console.warn("Lỗi đọc dữ liệu realtime:", err);
      }
    });

    // Fallback re-sync only when SSE stream is not open or after reconnecting online
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && es.readyState !== EventSource.OPEN) {
        loadLiveMenuConfig({ isRealtime: true });
      }
    });
    window.addEventListener("online", () => {
      loadLiveMenuConfig({ isRealtime: true });
    });
  }

  // ---------------------------------------------------------
  // 6. RENDER MENU (HEADER + STOCK NOTICE + FOOD + DRINKS)
  // ---------------------------------------------------------
  function renderTableHeader() {
    const badge = document.getElementById("tableBadge");
    const badgeText = document.getElementById("tableBadgeText");
    const qrAlert = document.getElementById("qrAlert");

    if (isValidTable()) {
      badge.classList.remove("is-invalid");
      badgeText.textContent = `Bàn số ${parsedTable}`;
      qrAlert.hidden = true;
    } else {
      badge.classList.add("is-invalid");
      badgeText.textContent = "Chưa có số bàn";
      qrAlert.hidden = false;
    }
  }

  function renderStockNotice() {
    const el = document.getElementById("stockNotice");
    const outToppings = [...state.menuConfig.disabledToppings].map(k => TOPPING_LABELS[k] || k);
    const outGiaVi = [...state.menuConfig.disabledGiaVi].map(k => GIA_VI_LABELS[k] || k);
    const allOut = [...outToppings, ...outGiaVi];

    if (allOut.length === 0) {
      el.hidden = true;
      el.innerHTML = "";
    } else {
      el.hidden = false;
      el.innerHTML = `<strong>Thông báo từ bếp:</strong> Quán hiện đang tạm hết <strong>${escapeHtml(allOut.join(", "))}</strong>. Mong anh/chị thông cảm!`;
    }
  }

  function renderDishSections() {
    const nuocGrid = document.getElementById("grid-nuoc");
    const tronGrid = document.getElementById("grid-tron");
    nuocGrid.innerHTML = "";
    tronGrid.innerHTML = "";

    for (const group of DISH_GROUPS) {
      const groupOff = isGroupDisabled(group.groupKey);
      const card = document.createElement("article");
      card.className = `dish-card ${groupOff ? "is-sold-out" : ""}`;
      card.dataset.groupKey = group.groupKey;

      const variantsHtml = group.variants.map(v => {
        const variantOff = isVariantDisabled(v.id);
        return `
          <div class="variant-item ${variantOff ? "is-sold-out" : ""}" id="row_${v.id}">
            <div class="variant-main">
              <div class="variant-left">
                <span class="noodle-dot ${v.dot}" aria-hidden="true"></span>
                <div class="variant-label-wrap">
                  <div class="variant-name">
                    ${escapeHtml(v.label)}
                    ${variantOff ? `<span class="sold-out-tag">Tạm hết</span>` : ""}
                  </div>
                  <div class="variant-meta" id="meta_${v.id}">
                    ${variantOff ? "Hiện không khả dụng" : `Mặc định ${escapeHtml(group.defaultType.toLowerCase())}`}
                  </div>
                </div>
              </div>
              <div class="variant-actions">
                <button type="button" class="customize-btn" id="customBtn_${v.id}" data-action="customize" data-id="${v.id}" title="Tùy chỉnh topping từng bát" ${variantOff ? "disabled" : ""}>
                  <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 20h9"/>
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
                  </svg>
                  <span id="customLabel_${v.id}">Tùy chỉnh</span>
                </button>
                <div class="stepper" id="stepper_${v.id}">
                  <button type="button" class="step-btn minus" id="minus_${v.id}" data-action="qty" data-id="${v.id}" data-delta="-1" aria-label="Giảm ${escapeHtml(v.label)}" disabled>−</button>
                  <span class="step-qty" id="qty_${v.id}">0</span>
                  <button type="button" class="step-btn plus" data-action="qty" data-id="${v.id}" data-delta="1" aria-label="Thêm ${escapeHtml(v.label)}" ${variantOff ? "disabled" : ""}>+</button>
                </div>
              </div>
            </div>
            <div class="bowl-preview-list" id="preview_${v.id}" hidden></div>
          </div>
        `;
      }).join("");

      card.innerHTML = `
        <div class="dish-top">
          <div class="dish-thumb-wrap">
            <img src="${group.image}" alt="${escapeHtml(group.name)}" class="dish-thumb" loading="lazy">
          </div>
          <div class="dish-info">
            <h3 class="dish-name">
              ${escapeHtml(group.name)}
              ${groupOff ? `<span class="sold-out-tag">Tạm hết</span>` : ""}
            </h3>
            <p class="dish-desc">${escapeHtml(group.desc)}</p>
            <div class="dish-price-row">
              <span class="dish-price">${formatMoney(group.price)}</span>
              <span class="dish-unit">/ bát</span>
            </div>
          </div>
        </div>
        <div class="variant-list">
          ${variantsHtml}
        </div>
      `;

      if (group.section === "nuoc") {
        nuocGrid.appendChild(card);
      } else {
        tronGrid.appendChild(card);
      }
    }
  }

  function renderDrinks() {
    const grid = document.getElementById("grid-drinks");
    const countBadge = document.getElementById("drinksSectionCount");
    grid.innerHTML = "";

    if (countBadge) {
      countBadge.textContent = `${state.drinks.length} loại`;
    }

    for (const d of state.drinks) {
      const soldOut = d.available === false;
      const cat = DRINK_ICONS[d.category] ? d.category : "soda";
      const card = document.createElement("article");
      card.className = `drink-card ${soldOut ? "is-sold-out" : ""}`;
      card.id = `drinkCard_${d.id}`;
      card.innerHTML = `
        <div class="drink-top">
          <div class="drink-left">
            <div class="drink-icon-box ${cat}" aria-hidden="true">${DRINK_ICONS[cat]}</div>
            <div class="drink-info">
              <h3 class="drink-name">
                ${escapeHtml(d.name)}
                ${soldOut ? `<span class="sold-out-tag">Tạm hết</span>` : ""}
              </h3>
              <div class="drink-price">${formatMoney(d.price)}</div>
            </div>
          </div>
          <div class="stepper" id="stepper_${d.id}">
            <button type="button" class="step-btn minus" id="minus_${d.id}" data-action="drink-qty" data-id="${d.id}" data-delta="-1" aria-label="Giảm ${escapeHtml(d.name)}" disabled>−</button>
            <span class="step-qty" id="qty_${d.id}">0</span>
            <button type="button" class="step-btn plus" data-action="drink-qty" data-id="${d.id}" data-delta="1" aria-label="Thêm ${escapeHtml(d.name)}" ${soldOut ? "disabled" : ""}>+</button>
          </div>
        </div>
        <div class="drink-note-wrap" id="drinkNoteWrap_${d.id}" hidden>
          <input
            type="text"
            class="drink-note-input"
            id="drinkNote_${d.id}"
            placeholder="${escapeHtml(d.placeholder || "Ghi chú...")}"
            maxlength="120"
            data-drink-note="${escapeHtml(d.id)}"
          >
        </div>
      `;
      grid.appendChild(card);
    }
  }

  // ---------------------------------------------------------
  // 7. SYNC UI WITH STATE & TOTALS / DISCOUNT MATH
  // ---------------------------------------------------------
  function updateVariantUI(variantId) {
    const info = VARIANT_MAP[variantId];
    if (!info) return;

    const variantOff = isVariantDisabled(variantId);
    const qty = variantOff ? 0 : (state.quantities[variantId] || 0);
    state.quantities[variantId] = qty;
    ensureBowlArray(variantId, qty);

    const row = document.getElementById(`row_${variantId}`);
    const qtyEl = document.getElementById(`qty_${variantId}`);
    const minusBtn = document.getElementById(`minus_${variantId}`);
    const stepper = document.getElementById(`stepper_${variantId}`);
    const metaEl = document.getElementById(`meta_${variantId}`);
    const customBtn = document.getElementById(`customBtn_${variantId}`);
    const customLabel = document.getElementById(`customLabel_${variantId}`);
    const previewEl = document.getElementById(`preview_${variantId}`);

    if (!row) return;

    qtyEl.textContent = String(qty);
    minusBtn.disabled = qty === 0;
    stepper.classList.toggle("active", qty > 0);
    row.classList.toggle("has-qty", qty > 0);

    if (variantOff) {
      metaEl.textContent = "Hiện không khả dụng";
      metaEl.classList.remove("has-custom");
      previewEl.hidden = true;
      previewEl.innerHTML = "";
      return;
    }

    const arr = state.bowls[variantId] || [];
    const customEntries = [];
    for (let i = 0; i < qty; i++) {
      const norm = normalizeBowlForPayload(arr[i]);
      if (norm) {
        customEntries.push({ index: i + 1, text: formatNormalizedParts(norm).join(" · ") });
      }
    }

    if (qty === 0) {
      metaEl.textContent = `Mặc định ${info.defaultType.toLowerCase()}`;
      metaEl.classList.remove("has-custom");
      customBtn.classList.remove("is-customized");
      customLabel.textContent = "Tùy chỉnh";
      previewEl.hidden = true;
      previewEl.innerHTML = "";
    } else if (customEntries.length === 0) {
      metaEl.textContent = `${qty} bát mặc định`;
      metaEl.classList.remove("has-custom");
      customBtn.classList.remove("is-customized");
      customLabel.textContent = "Sửa topping";
      previewEl.hidden = true;
      previewEl.innerHTML = "";
    } else {
      metaEl.textContent = `${qty} bát · ${customEntries.length} bát tùy chỉnh`;
      metaEl.classList.add("has-custom");
      customBtn.classList.add("is-customized");
      customLabel.textContent = `${customEntries.length} bát chỉnh`;
      previewEl.hidden = false;
      previewEl.innerHTML = customEntries
        .map(e => `<div class="bowl-preview-chip"><strong>Bát ${e.index}:</strong> ${escapeHtml(e.text)}</div>`)
        .join("");
    }

    const group = DISH_GROUPS.find(g => g.groupKey === info.groupKey);
    if (group) {
      const card = document.querySelector(`.dish-card[data-group-key="${group.groupKey}"]`);
      const groupHasQty = group.variants.some(v => (state.quantities[v.id] || 0) > 0);
      card?.classList.toggle("has-selection", groupHasQty);
    }
  }

  function updateDrinkUI(drinkId) {
    const drink = state.drinks.find(d => d.id === drinkId);
    const soldOut = !drink || drink.available === false;
    const qty = soldOut ? 0 : (state.quantities[drinkId] || 0);
    state.quantities[drinkId] = qty;

    const card = document.getElementById(`drinkCard_${drinkId}`);
    if (!card) return;

    const qtyEl = document.getElementById(`qty_${drinkId}`);
    const minusBtn = document.getElementById(`minus_${drinkId}`);
    const stepper = document.getElementById(`stepper_${drinkId}`);
    const noteWrap = document.getElementById(`drinkNoteWrap_${drinkId}`);

    qtyEl.textContent = String(qty);
    minusBtn.disabled = qty === 0;
    stepper.classList.toggle("active", qty > 0);
    card.classList.toggle("has-qty", qty > 0);
    noteWrap.hidden = qty === 0;
  }

  function getTotals() {
    let totalItems = 0;
    let subtotal = 0;

    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        if (isVariantDisabled(v.id)) continue;
        const qty = state.quantities[v.id] || 0;
        if (qty > 0) {
          totalItems += qty;
          subtotal += qty * group.price;
        }
      }
    }

    for (const d of state.drinks) {
      if (d.available === false) continue;
      const qty = state.quantities[d.id] || 0;
      if (qty > 0) {
        totalItems += qty;
        subtotal += qty * d.price;
      }
    }

    let discountAmount = 0;
    if (state.voucher.valid && subtotal > 0) {
      if (state.voucher.discountType === "percent") {
        discountAmount = Math.round(subtotal * (state.voucher.discountValue / 100));
      } else if (state.voucher.discountType === "fixed") {
        discountAmount = Math.min(subtotal, state.voucher.discountValue);
      }
    }
    discountAmount = Math.max(0, Math.min(subtotal, discountAmount));
    const finalTotal = Math.max(0, subtotal - discountAmount);

    return { totalItems, subtotal, discountAmount, finalTotal };
  }

  function updateCartBar() {
    const { totalItems, subtotal, discountAmount, finalTotal } = getTotals();
    const cartBar = document.getElementById("cartBar");
    const countPill = document.getElementById("cartCountPill");
    const voucherPill = document.getElementById("cartVoucherPill");
    const strikeEl = document.getElementById("cartSubtotalStrike");
    const totalText = document.getElementById("cartTotalText");

    countPill.textContent = `${totalItems} món`;
    totalText.textContent = formatMoney(finalTotal);

    if (discountAmount > 0) {
      strikeEl.hidden = false;
      strikeEl.textContent = formatMoney(subtotal);
    } else {
      strikeEl.hidden = true;
    }

    if (state.voucher.valid && state.voucher.gift) {
      voucherPill.hidden = false;
      voucherPill.textContent = state.voucher.gift;
    } else {
      voucherPill.hidden = true;
    }

    const show = totalItems > 0;
    cartBar.classList.toggle("visible", show);
    cartBar.setAttribute("aria-hidden", show ? "false" : "true");
  }

  function changeFoodQty(variantId, delta) {
    if (isVariantDisabled(variantId)) return;
    const current = state.quantities[variantId] || 0;
    const next = Math.max(0, Math.min(100, current + delta));
    state.quantities[variantId] = next;
    ensureBowlArray(variantId, next);
    updateVariantUI(variantId);
    updateCartBar();
  }

  function changeDrinkQty(drinkId, delta) {
    const drink = state.drinks.find(d => d.id === drinkId);
    if (!drink || drink.available === false) return;
    const current = state.quantities[drinkId] || 0;
    const next = Math.max(0, Math.min(100, current + delta));
    state.quantities[drinkId] = next;
    if (next === 0) {
      state.drinkNotes[drinkId] = "";
      const input = document.getElementById(`drinkNote_${drinkId}`);
      if (input) input.value = "";
    }
    updateDrinkUI(drinkId);
    updateCartBar();
  }

  // ---------------------------------------------------------
  // 8. PER-BOWL CUSTOMIZATION SHEET
  // ---------------------------------------------------------
  function openBowlModal(variantId) {
    if (isVariantDisabled(variantId)) return;
    const info = VARIANT_MAP[variantId];
    if (!info) return;

    const currentQty = state.quantities[variantId] || 0;
    const initialQty = currentQty > 0 ? currentQty : 1;

    const existingBowls = state.bowls[variantId] || [];
    const draftBowls = [];
    for (let i = 0; i < initialQty; i++) {
      draftBowls.push(existingBowls[i] ? clone(existingBowls[i]) : createEmptyBowl());
    }

    state.modal = {
      variantId,
      activeBowlIndex: 0,
      draftQty: initialQty,
      draftBowls,
      snapshotQty: currentQty,
      snapshotBowls: clone(existingBowls)
    };

    document.getElementById("bowlModalTitle").textContent = `${info.groupName}`;
    document.getElementById("bowlModalSubtitle").textContent = `${info.label} · ${formatMoney(info.price)} / bát`;

    syncDraftToLiveState();
    renderBowlModal();
    openModal("bowlModal");
  }

  function renderBowlModal() {
    renderBowlTabs();
    renderActiveBowlEditor();
    const saveBtn = document.getElementById("saveBowlModalBtn");
    saveBtn.textContent = `Xong (${state.modal.draftQty} bát)`;
  }

  function renderBowlTabs() {
    const tabsEl = document.getElementById("bowlTabs");
    const { draftBowls, activeBowlIndex } = state.modal;

    let html = draftBowls.map((draft, idx) => {
      const customized = isBowlCustomized(draft);
      const isActive = idx === activeBowlIndex;
      return `
        <button type="button" class="bowl-tab ${isActive ? "active" : ""}" data-bowl-tab="${idx}">
          <span>Bát ${idx + 1}</span>
          ${customized ? `<span class="bowl-tab-dot" title="Đã tùy chỉnh"></span>` : ""}
        </button>
      `;
    }).join("");

    if (draftBowls.length < 100) {
      html += `
        <button type="button" class="bowl-tab add-bowl" data-bowl-add="1">
          <span>+ Thêm bát</span>
        </button>
      `;
    }

    tabsEl.innerHTML = html;
  }

  function renderActiveBowlEditor() {
    const body = document.getElementById("bowlEditorBody");
    const idx = state.modal.activeBowlIndex;
    const draft = state.modal.draftBowls[idx];
    if (!draft) return;

    const info = VARIANT_MAP[state.modal.variantId];
    const availableKeys = ALL_TOPPING_KEYS.filter(k => !state.menuConfig.disabledToppings.has(k));
    const availableCount = availableKeys.length;
    const activeSelected = (draft.selected || []).filter(k => !state.menuConfig.disabledToppings.has(k));

    let smartHintHtml = "";
    if (draft.mode !== "default" && activeSelected.length > 0 && availableCount > 0) {
      const count = activeSelected.length;
      if (count === availableCount) {
        smartHintHtml = `<div class="smart-convert-hint">Chọn đủ cả ${availableCount} món đang có sẽ được hiểu là <strong>bát ${escapeHtml(info.defaultType.toLowerCase())} mặc định</strong>.</div>`;
      } else if (count > availableCount / 2) {
        const rest = availableKeys
          .filter(k => !activeSelected.includes(k))
          .map(k => TOPPING_LABELS[k]);
        const targetLabel = draft.mode === "only" ? "Không ăn" : "Chỉ ăn";
        smartHintHtml = `<div class="smart-convert-hint">Phiếu bếp sẽ ghi ngắn gọn thành: <strong>${targetLabel}: ${escapeHtml(rest.join(", "))}</strong>.</div>`;
      }
    }

    const toppingSectionHtml = draft.mode === "default"
      ? `<div class="default-topping-note">Bát mặc định gồm đầy đủ các topping đang có sẵn tại quán (${availableCount}/9 món).</div>`
      : `
        <div class="topping-grid">
          ${TOPPINGS.map(t => {
            const unavailable = state.menuConfig.disabledToppings.has(t.key);
            if (unavailable) {
              return `<button type="button" class="topping-chip is-unavailable" disabled>${escapeHtml(t.label)} (Hết)</button>`;
            }
            const isSel = draft.selected.includes(t.key);
            const cls = isSel
              ? (draft.mode === "only" ? "selected-only" : "selected-remove")
              : "";
            return `<button type="button" class="topping-chip ${cls}" data-topping="${escapeHtml(t.key)}">${escapeHtml(t.label)}</button>`;
          }).join("")}
        </div>
        ${smartHintHtml}
      `;

    const giaViHtml = GIA_VI.map(g => {
      const unavailable = state.menuConfig.disabledGiaVi.has(g.key);
      if (unavailable) {
        return `
          <div class="giavi-card is-unavailable">
            <span class="giavi-name">${escapeHtml(g.label)}</span>
            <span class="editor-hint">Tạm hết</span>
          </div>
        `;
      }
      const isOff = draft.giaVi?.[g.key] === "Không";
      return `
        <div class="giavi-card ${isOff ? "is-off" : ""}">
          <span class="giavi-name">${escapeHtml(g.label)}</span>
          <div class="giavi-pills">
            <button type="button" class="giavi-pill ${!isOff ? "active-on" : ""}" data-giavi="${escapeHtml(g.key)}" data-val="Có">Có</button>
            <button type="button" class="giavi-pill ${isOff ? "active-off" : ""}" data-giavi="${escapeHtml(g.key)}" data-val="Không">Bỏ</button>
          </div>
        </div>
      `;
    }).join("");

    const quickNotesHtml = QUICK_NOTES.map(text => `
      <button type="button" class="quick-note-chip" data-quick-note="${escapeHtml(text)}">+ ${escapeHtml(text)}</button>
    `).join("");

    body.innerHTML = `
      <div class="editor-block">
        <div class="editor-label-row">
          <span class="editor-label">1. Chọn topping — Bát ${idx + 1}</span>
          <span class="editor-hint">${draft.mode === "default" ? `Đủ ${availableCount} món` : `Đã chọn ${activeSelected.length}/${availableCount}`}</span>
        </div>
        <div class="segmented" role="tablist">
          <button type="button" class="seg-btn ${draft.mode === "default" ? "active" : ""}" data-mode="default">Đủ món</button>
          <button type="button" class="seg-btn ${draft.mode === "remove" ? "active" : ""}" data-mode="remove">Bỏ món</button>
          <button type="button" class="seg-btn ${draft.mode === "only" ? "active" : ""}" data-mode="only">Chỉ ăn</button>
        </div>
        ${toppingSectionHtml}
      </div>

      <div class="editor-block">
        <div class="editor-label-row">
          <span class="editor-label">2. Gia vị</span>
          <span class="editor-hint">Mặc định quán cho đầy đủ</span>
        </div>
        <div class="giavi-list">
          ${giaViHtml}
        </div>
      </div>

      <div class="editor-block">
        <div class="editor-label-row">
          <span class="editor-label">3. Ghi chú riêng</span>
          <span class="editor-hint">Hiển thị riêng cho bếp</span>
        </div>
        <div class="quick-notes">${quickNotesHtml}</div>
        <textarea
          id="activeBowlNote"
          class="bowl-note-input"
          placeholder="Nhập thêm yêu cầu cho Bát ${idx + 1} (VD: nhiều nước, chần mềm...)"
          maxlength="200"
        >${escapeHtml(draft.note || "")}</textarea>
      </div>

      <div class="editor-utils">
        <button type="button" class="util-btn" data-bowl-reset="1">Đặt lại Bát ${idx + 1}</button>
        ${state.modal.draftBowls.length > 1
          ? `<button type="button" class="util-btn remove-bowl" data-bowl-remove="1">Xóa Bát ${idx + 1}</button>`
          : ""}
        ${state.modal.draftBowls.length > 1
          ? `<button type="button" class="util-btn copy-all" data-bowl-copy-all="1">Áp dụng cho cả ${state.modal.draftBowls.length} bát</button>`
          : ""}
      </div>
    `;
  }

  function syncDraftToLiveState() {
    const { variantId, draftQty, draftBowls } = state.modal;
    if (!variantId) return;

    state.quantities[variantId] = draftQty;
    state.bowls[variantId] = draftBowls.map(draft => (isBowlCustomized(draft) ? clone(draft) : null));

    updateVariantUI(variantId);
    updateCartBar();
  }

  function commitBowlModal() {
    syncDraftToLiveState();
    closeModal("bowlModal");
  }

  function revertBowlModal() {
    const { variantId, snapshotQty, snapshotBowls } = state.modal;
    if (variantId) {
      state.quantities[variantId] = snapshotQty || 0;
      state.bowls[variantId] = clone(snapshotBowls || []);
      ensureBowlArray(variantId, state.quantities[variantId]);
      updateVariantUI(variantId);
      updateCartBar();
    }
    closeModal("bowlModal");
  }

  // ---------------------------------------------------------
  // 9. VOUCHER LOGIC
  // ---------------------------------------------------------
  function renderVoucherUI(feedbackType = null, feedbackText = "") {
    const input = document.getElementById("voucherInput");
    const btn = document.getElementById("applyVoucherBtn");
    const feedback = document.getElementById("voucherFeedback");

    if (state.voucher.valid) {
      input.value = state.voucher.code;
      input.disabled = true;
      btn.textContent = "Bỏ mã";
      btn.classList.add("is-remove");
      btn.disabled = false;
      feedback.hidden = false;
      feedback.className = "voucher-feedback success";
      feedback.textContent = `Đã áp dụng ưu đãi: ${state.voucher.gift}`;
    } else {
      input.disabled = false;
      btn.textContent = state.voucher.loading ? "Đang kiểm tra..." : "Áp dụng";
      btn.classList.remove("is-remove");
      btn.disabled = state.voucher.loading;

      if (feedbackType && feedbackText) {
        feedback.hidden = false;
        feedback.className = `voucher-feedback ${feedbackType}`;
        feedback.textContent = feedbackText;
      } else {
        feedback.hidden = true;
        feedback.textContent = "";
      }
    }

    updateCartBar();
  }

  async function handleVoucherAction() {
    if (state.voucher.valid) {
      state.voucher = { code: "", valid: false, gift: "", discountType: "gift", discountValue: 0, loading: false };
      document.getElementById("voucherInput").value = "";
      renderVoucherUI();
      showToast("Đã bỏ mã voucher");
      return;
    }

    const input = document.getElementById("voucherInput");
    const code = input.value.trim().toUpperCase();

    if (!code) {
      renderVoucherUI("error", "Vui lòng nhập mã voucher trước khi áp dụng.");
      input.focus();
      return;
    }

    state.voucher.loading = true;
    renderVoucherUI();

    try {
      const response = await fetch("/api/checkVoucher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });
      const result = await response.json();

      if (response.ok && result.valid) {
        state.voucher = {
          code: result.code || code,
          valid: true,
          gift: result.gift || "Ưu đãi hợp lệ",
          discountType: result.discountType || "gift",
          discountValue: Number(result.discountValue || 0),
          loading: false
        };
        renderVoucherUI();
        showToast(`Áp dụng thành công: ${state.voucher.gift}`, "success");
      } else {
        state.voucher = { code: "", valid: false, gift: "", discountType: "gift", discountValue: 0, loading: false };
        renderVoucherUI("error", result.message || "Mã không hợp lệ. Ghé Fanpage để nhận mã mới nhất.");
      }
    } catch (err) {
      console.error("checkVoucher error:", err);
      state.voucher.loading = false;
      renderVoucherUI("error", "Không thể kết nối tới máy chủ để kiểm tra mã.");
    }
  }

  // ---------------------------------------------------------
  // 10. ORDER REVIEW & SUBMISSION (/api/save)
  // ---------------------------------------------------------
  function buildPayload() {
    function buildProduct(variantId) {
      const qty = isVariantDisabled(variantId) ? 0 : (state.quantities[variantId] || 0);
      const cacBat = [];
      if (qty > 0) {
        ensureBowlArray(variantId, qty);
        for (let i = 0; i < qty; i++) {
          cacBat.push({
            bat: i + 1,
            tuyChinh: normalizeBowlForPayload(state.bowls[variantId][i])
          });
        }
      }
      return { soLuong: qty, cacBat };
    }

    const nuocUong = {};
    for (const d of state.drinks) {
      if (d.available === false) continue;
      const qty = state.quantities[d.id] || 0;
      if (qty > 0) {
        nuocUong[d.id] = {
          soLuong: qty,
          ghiChu: (state.drinkNotes[d.id] || "").trim()
        };
      }
    }

    return {
      soBan: parsedTable,
      thapCam: {
        trang: buildProduct("tc_trang"),
        do: buildProduct("tc_do"),
        bun: buildProduct("tc_bun")
      },
      sieuTopping: {
        trang: buildProduct("st_trang"),
        do: buildProduct("st_do"),
        bun: buildProduct("st_bun")
      },
      tron: {
        trang: buildProduct("tron_trang"),
        do: buildProduct("tron_do"),
        bun: buildProduct("tron_bun")
      },
      tronThapCamSieuTopping: {
        trang: buildProduct("tron_st_tc_trang"),
        do: buildProduct("tron_st_tc_do"),
        bun: buildProduct("tron_st_tc_bun")
      },
      nuocUong,
      voucherCode: state.voucher.valid ? state.voucher.code : ""
    };
  }

  function groupBowlsForReview(variantId, qty, defaultType) {
    ensureBowlArray(variantId, qty);
    const map = new Map();
    for (let i = 0; i < qty; i++) {
      const norm = normalizeBowlForPayload(state.bowls[variantId][i]);
      const parts = formatNormalizedParts(norm);
      const text = parts.length ? parts.join(" · ") : `${defaultType} (mặc định)`;
      const key = JSON.stringify(norm);
      if (map.has(key)) {
        map.get(key).qty += 1;
      } else {
        map.set(key, { qty: 1, text, isCustom: parts.length > 0 });
      }
    }
    return [...map.values()];
  }

  function openReviewModal() {
    const { totalItems, subtotal, discountAmount, finalTotal } = getTotals();
    if (totalItems === 0) {
      showToast("Vui lòng chọn ít nhất 1 món trước khi gửi đơn", "warning");
      return;
    }

    const reviewBody = document.getElementById("reviewBody");
    const reviewTableSub = document.getElementById("reviewTableSub");
    const reviewBreakdown = document.getElementById("reviewBreakdown");
    const reviewSubtotalPrice = document.getElementById("reviewSubtotalPrice");
    const reviewDiscountLabel = document.getElementById("reviewDiscountLabel");
    const reviewDiscountAmount = document.getElementById("reviewDiscountAmount");
    const reviewTotalPrice = document.getElementById("reviewTotalPrice");
    const reviewTotalHint = document.getElementById("reviewTotalHint");

    reviewTableSub.textContent = isValidTable()
      ? `Bàn số ${parsedTable} · Kiểm tra kỹ trước khi gửi cho bếp`
      : "Chưa nhận diện số bàn — vui lòng quét mã QR tại bàn";

    let html = "";

    const typedVoucher = document.getElementById("voucherInput").value.trim();
    if (typedVoucher && !state.voucher.valid) {
      html += `
        <div class="review-voucher-warn">
          <strong>Lưu ý:</strong> Bạn đã nhập mã <strong>${escapeHtml(typedVoucher.toUpperCase())}</strong> nhưng chưa bấm <strong>Áp dụng</strong>. Hãy đóng lại để áp dụng mã hoặc xóa mã trước khi gửi.
        </div>
      `;
    }

    const foodRows = [];
    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        const qty = state.quantities[v.id] || 0;
        if (!qty || isVariantDisabled(v.id)) continue;
        const grouped = groupBowlsForReview(v.id, qty, group.defaultType);
        const hasAnyCustom = grouped.some(g => g.isCustom);

        const sublinesHtml = hasAnyCustom
          ? `<div class="review-sublines">${grouped
              .map(g => `<div class="review-subline"><strong>${g.qty} ×</strong> ${escapeHtml(g.text)}</div>`)
              .join("")}</div>`
          : "";

        foodRows.push(`
          <div class="review-item">
            <div class="review-item-row">
              <div class="review-item-name">
                <span class="review-item-qty">${qty}×</span>
                ${escapeHtml(group.name)} — ${escapeHtml(v.label)}
              </div>
              <div class="review-item-price">${formatMoney(qty * group.price)}</div>
            </div>
            ${sublinesHtml}
          </div>
        `);
      }
    }

    if (foodRows.length) {
      html += `
        <div class="review-group">
          <div class="review-group-title">Đồ ăn</div>
          ${foodRows.join("")}
        </div>
      `;
    }

    const drinkRows = [];
    for (const d of state.drinks) {
      const qty = state.quantities[d.id] || 0;
      if (!qty || d.available === false) continue;
      const note = (state.drinkNotes[d.id] || "").trim();
      drinkRows.push(`
        <div class="review-item">
          <div class="review-item-row">
            <div class="review-item-name">
              <span class="review-item-qty">${qty}×</span>
              ${escapeHtml(d.name)}
            </div>
            <div class="review-item-price">${formatMoney(qty * d.price)}</div>
          </div>
          ${note ? `<div class="review-sublines"><div class="review-subline">Ghi chú: ${escapeHtml(note)}</div></div>` : ""}
        </div>
      `);
    }

    if (drinkRows.length) {
      html += `
        <div class="review-group">
          <div class="review-group-title">Nước uống</div>
          ${drinkRows.join("")}
        </div>
      `;
    }

    if (state.voucher.valid) {
      html += `
        <div class="review-voucher-box">
          <span>Voucher <strong>${escapeHtml(state.voucher.code)}</strong></span>
          <strong>${escapeHtml(state.voucher.gift)}</strong>
        </div>
      `;
    }

    reviewBody.innerHTML = html;

    if (discountAmount > 0) {
      reviewBreakdown.hidden = false;
      reviewSubtotalPrice.textContent = formatMoney(subtotal);
      reviewDiscountLabel.textContent = `Giảm giá (${state.voucher.gift})`;
      reviewDiscountAmount.textContent = `-${formatMoney(discountAmount)}`;
    } else {
      reviewBreakdown.hidden = true;
    }

    reviewTotalPrice.textContent = formatMoney(finalTotal);

    if (state.voucher.valid && discountAmount === 0) {
      reviewTotalHint.hidden = false;
      reviewTotalHint.textContent = `Ưu đãi "${state.voucher.gift}" sẽ được áp dụng trực tiếp tại bàn / quầy.`;
    } else {
      reviewTotalHint.hidden = true;
    }

    openModal("reviewModal");
  }

  async function submitOrder() {
    if (state.submitting) return;

    if (!isValidTable()) {
      showToast(`QR bàn không hợp lệ (chỉ nhận bàn 1–${state.maxTables}) — vui lòng quét lại mã QR!`, "error", 3600);
      return;
    }

    const totals = getTotals();
    if (totals.totalItems === 0) {
      showToast("Đơn hàng đang trống!", "warning");
      return;
    }

    const typedVoucher = document.getElementById("voucherInput").value.trim();
    if (typedVoucher && !state.voucher.valid) {
      closeModal("reviewModal");
      document.getElementById("sec-voucher").scrollIntoView({ behavior: "smooth" });
      document.getElementById("voucherInput").focus();
      showToast("Vui lòng bấm Áp dụng voucher hoặc xóa mã trước khi gửi đơn", "warning", 3600);
      return;
    }

    state.submitting = true;
    const btn = document.getElementById("confirmSubmitBtn");
    const label = document.getElementById("confirmSubmitLabel");
    btn.disabled = true;
    label.textContent = "Đang gửi đơn...";

    const payload = buildPayload();

    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        throw new Error(result.message || "Máy chủ không nhận được đơn hàng.");
      }

      closeModal("reviewModal");
      showSuccessModal(result.summary || totals);
    } catch (err) {
      console.error("submitOrder error:", err);
      showToast(err.message || "Không thể kết nối tới máy chủ!", "error", 3800);
    } finally {
      state.submitting = false;
      btn.disabled = false;
      label.textContent = "Gửi đơn cho bếp";
    }
  }

  function showSuccessModal(summary) {
    document.getElementById("successSub").textContent =
      `Bàn số ${parsedTable} · Bếp đã nhận đơn và đang chuẩn bị nóng hổi.`;

    const lines = [];
    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        const qty = state.quantities[v.id] || 0;
        if (qty > 0) {
          lines.push(`
            <div class="success-row">
              <span>${qty}× ${escapeHtml(group.name)} (${escapeHtml(v.label)})</span>
              <strong>${formatMoney(qty * group.price)}</strong>
            </div>
          `);
        }
      }
    }
    for (const d of state.drinks) {
      const qty = state.quantities[d.id] || 0;
      if (qty > 0) {
        lines.push(`
          <div class="success-row">
            <span>${qty}× ${escapeHtml(d.name)}</span>
            <strong>${formatMoney(qty * d.price)}</strong>
          </div>
        `);
      }
    }
    if (state.voucher.valid) {
      lines.push(`
        <div class="success-row" style="color: var(--green-dark);">
          <span>Voucher (${escapeHtml(state.voucher.code)})</span>
          <strong>${summary.discountAmount > 0 ? "-" + formatMoney(summary.discountAmount) : escapeHtml(state.voucher.gift)}</strong>
        </div>
      `);
    }
    lines.push(`
      <div class="success-row total">
        <span>Tổng thanh toán</span>
        <span>${formatMoney(summary.finalTotal)}</span>
      </div>
    `);

    document.getElementById("successSummary").innerHTML = lines.join("");
    openModal("successModal");
  }

  function resetAllOrders() {
    state.quantities = {};
    state.bowls = {};
    state.drinkNotes = {};
    state.voucher = { code: "", valid: false, gift: "", discountType: "gift", discountValue: 0, loading: false };

    for (const group of DISH_GROUPS) {
      for (const v of group.variants) {
        updateVariantUI(v.id);
      }
    }
    for (const d of state.drinks) {
      const input = document.getElementById(`drinkNote_${d.id}`);
      if (input) input.value = "";
      updateDrinkUI(d.id);
    }

    document.getElementById("voucherInput").value = "";
    renderVoucherUI();
    closeModal("successModal");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------------------------------------------------------
  // 11. MODAL HELPERS & SCROLL SPY
  // ---------------------------------------------------------
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;

    const anyOpen = [...document.querySelectorAll(".sheet-overlay")].some(m => !m.hidden);
    if (!anyOpen) {
      document.body.classList.remove("modal-open");
    }
  }

  function setupCategoryScrollSpy() {
    const tabs = [...document.querySelectorAll(".cat-tab")];
    const sections = tabs
      .map(t => document.getElementById(t.dataset.section))
      .filter(Boolean);

    function setActive(sectionId) {
      tabs.forEach(t => t.classList.toggle("active", t.dataset.section === sectionId));
    }

    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        setActive(tab.dataset.section);
      });
    });

    let ticking = false;
    function syncActiveOnScroll() {
      ticking = false;
      const offset = 110;
      let activeId = sections[0]?.id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= offset) {
          activeId = sec.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        activeId = sections[sections.length - 1]?.id;
      }
      if (activeId) setActive(activeId);
    }

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(syncActiveOnScroll);
      }
    }, { passive: true });

    syncActiveOnScroll();
  }

  // ---------------------------------------------------------
  // 12. EVENT DELEGATION & BOOT
  // ---------------------------------------------------------
  function bindEvents() {
    document.querySelector(".main-content").addEventListener("click", e => {
      const btn = e.target.closest("button[data-action]");
      if (!btn || btn.disabled) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === "qty") {
        changeFoodQty(id, Number(btn.dataset.delta));
      } else if (action === "drink-qty") {
        changeDrinkQty(id, Number(btn.dataset.delta));
      } else if (action === "customize") {
        openBowlModal(id);
      }
    });

    document.querySelector(".main-content").addEventListener("input", e => {
      const input = e.target.closest("input[data-drink-note]");
      if (!input) return;
      state.drinkNotes[input.dataset.drinkNote] = input.value;
    });

    document.getElementById("applyVoucherBtn").addEventListener("click", handleVoucherAction);
    document.getElementById("voucherInput").addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleVoucherAction();
      }
    });
    document.getElementById("voucherInput").addEventListener("input", () => {
      if (!state.voucher.valid) {
        const fb = document.getElementById("voucherFeedback");
        if (!fb.hidden) fb.hidden = true;
      }
    });

    document.getElementById("openReviewBtn").addEventListener("click", openReviewModal);
    document.getElementById("confirmSubmitBtn").addEventListener("click", submitOrder);
    document.getElementById("newOrderBtn").addEventListener("click", resetAllOrders);

    document.getElementById("bowlTabs").addEventListener("click", e => {
      const tab = e.target.closest("button[data-bowl-tab]");
      if (tab) {
        state.modal.activeBowlIndex = Number(tab.dataset.bowlTab);
        renderBowlModal();
        return;
      }
      const addBtn = e.target.closest("button[data-bowl-add]");
      if (addBtn && state.modal.draftBowls.length < 100) {
        state.modal.draftBowls.push(createEmptyBowl());
        state.modal.draftQty = state.modal.draftBowls.length;
        state.modal.activeBowlIndex = state.modal.draftBowls.length - 1;
        syncDraftToLiveState();
        renderBowlModal();
      }
    });

    const editorBody = document.getElementById("bowlEditorBody");
    editorBody.addEventListener("click", e => {
      const draft = state.modal.draftBowls[state.modal.activeBowlIndex];
      if (!draft) return;

      const modeBtn = e.target.closest("button[data-mode]");
      if (modeBtn) {
        const nextMode = modeBtn.dataset.mode;
        if (draft.mode !== nextMode) {
          draft.mode = nextMode;
          if (nextMode === "default") draft.selected = [];
          syncDraftToLiveState();
          renderBowlModal();
        }
        return;
      }

      const topBtn = e.target.closest("button[data-topping]");
      if (topBtn && !topBtn.disabled) {
        const key = topBtn.dataset.topping;
        const idx = draft.selected.indexOf(key);
        if (idx >= 0) draft.selected.splice(idx, 1);
        else draft.selected.push(key);
        syncDraftToLiveState();
        renderBowlModal();
        return;
      }

      const giaBtn = e.target.closest("button[data-giavi]");
      if (giaBtn) {
        const key = giaBtn.dataset.giavi;
        const val = giaBtn.dataset.val;
        if (val === "Không") draft.giaVi[key] = "Không";
        else delete draft.giaVi[key];
        syncDraftToLiveState();
        renderBowlModal();
        return;
      }

      const quickBtn = e.target.closest("button[data-quick-note]");
      if (quickBtn) {
        const phrase = quickBtn.dataset.quickNote;
        const cur = (draft.note || "").trim();
        if (!cur.toLowerCase().includes(phrase.toLowerCase())) {
          draft.note = cur ? `${cur}, ${phrase.toLowerCase()}` : phrase;
        }
        syncDraftToLiveState();
        renderBowlModal();
        return;
      }

      if (e.target.closest("button[data-bowl-reset]")) {
        state.modal.draftBowls[state.modal.activeBowlIndex] = createEmptyBowl();
        syncDraftToLiveState();
        renderBowlModal();
        showToast(`Đã đặt lại Bát ${state.modal.activeBowlIndex + 1} về mặc định`);
        return;
      }

      if (e.target.closest("button[data-bowl-remove]") && state.modal.draftBowls.length > 1) {
        const removedNum = state.modal.activeBowlIndex + 1;
        state.modal.draftBowls.splice(state.modal.activeBowlIndex, 1);
        state.modal.draftQty = state.modal.draftBowls.length;
        state.modal.activeBowlIndex = Math.min(state.modal.activeBowlIndex, state.modal.draftBowls.length - 1);
        syncDraftToLiveState();
        renderBowlModal();
        showToast(`Đã xóa Bát ${removedNum}`);
        return;
      }

      if (e.target.closest("button[data-bowl-copy-all]")) {
        const source = clone(draft);
        state.modal.draftBowls = state.modal.draftBowls.map(() => clone(source));
        syncDraftToLiveState();
        renderBowlModal();
        showToast(`Đã áp dụng cho cả ${state.modal.draftBowls.length} bát`, "success");
      }
    });

    editorBody.addEventListener("input", e => {
      if (e.target.id === "activeBowlNote") {
        const draft = state.modal.draftBowls[state.modal.activeBowlIndex];
        if (draft) {
          draft.note = e.target.value;
          syncDraftToLiveState();
          renderBowlTabs();
        }
      }
    });

    document.getElementById("saveBowlModalBtn").addEventListener("click", commitBowlModal);
    document.getElementById("cancelBowlBtn").addEventListener("click", revertBowlModal);

    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll(".sheet-overlay").forEach(overlay => {
      overlay.addEventListener("click", e => {
        if (e.target === overlay && overlay.id !== "successModal") {
          closeModal(overlay.id);
        }
      });
    });

    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if (!document.getElementById("bowlModal").hidden) closeModal("bowlModal");
      else if (!document.getElementById("reviewModal").hidden) closeModal("reviewModal");
    });
  }

  async function init() {
    bindEvents();
    await loadLiveMenuConfig({ isRealtime: false });
    if (!state.lastConfigSignature) {
      // Fallback initial render if offline/config fetch failed
      renderTableHeader();
      renderStockNotice();
      renderDishSections();
      renderDrinks();
      updateCartBar();
    }
    setupCategoryScrollSpy();
    connectMenuStream();
  }

  init();
})();
