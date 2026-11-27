(() => {
  "use strict";

  const TOKEN_KEY = "cohue_admin_token";

  const TOPPING_LABELS = {
    "ĐẬU": "Đậu",
    "THỊT TRẦN": "Thịt trần",
    "CHẢ LÁ LỐT": "Chả lá lốt",
    "CHẢ GIÒ": "Chả giò",
    "THỊT RÁN": "Thịt rán",
    "CHẢ VIÊN": "Chả viên",
    "TRỨNG CÚT": "Trứng cút",
    "CHẢ CÁ": "Chả cá",
    "CÁ RÁN": "Cá rán"
  };

  const GIA_VI_LABELS = {
    "HÀNH LÁ": "Hành lá",
    "HÀNH PHI": "Hành phi",
    "MÌ CHÍNH": "Mì chính"
  };

  const NOODLE_TYPES = [
    { key: "trang", label: "Bánh đa trắng" },
    { key: "do", label: "Bánh đa đỏ" },
    { key: "bun", label: "Bún" }
  ];

  const adminState = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    config: null,
    catalog: null,
    saving: false
  };

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[ch]);
  }

  function formatMoney(n) {
    return Number(n || 0).toLocaleString("vi-VN") + "đ";
  }

  function showToast(message, type = "default") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (adminState.token) {
      headers.Authorization = `Bearer ${adminState.token}`;
    }
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(url, { ...options, headers });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (res.status === 401) {
      handleUnauthorized();
      throw new Error(data.message || "Phiên đăng nhập đã hết hạn.");
    }
    if (!res.ok) {
      throw new Error(data.message || "Thao tác thất bại.");
    }
    return data;
  }

  function handleUnauthorized() {
    adminState.token = "";
    sessionStorage.removeItem(TOKEN_KEY);
    document.getElementById("dashboardView").hidden = true;
    document.getElementById("loginView").hidden = false;
  }

  async function loadDashboard() {
    try {
      const data = await apiFetch("/api/admin/config");
      adminState.config = data.config;
      adminState.catalog = data.catalog;

      document.getElementById("loginView").hidden = true;
      document.getElementById("dashboardView").hidden = false;
      renderAll();
    } catch (err) {
      handleUnauthorized();
    }
  }

  async function persistConfig(successMessage = "Đã lưu thay đổi!") {
    if (adminState.saving) return;
    adminState.saving = true;
    try {
      const data = await apiFetch("/api/admin/config", {
        method: "PUT",
        body: JSON.stringify(adminState.config)
      });
      adminState.config = data.config;
      renderAll();
      showToast(successMessage, "success");
    } catch (err) {
      showToast(err.message || "Lỗi lưu cấu hình", "error");
      await loadDashboard();
    } finally {
      adminState.saving = false;
    }
  }

  function renderAll() {
    renderQuickNoodles();
    renderFoods();
    renderToppings();
    renderDrinks();
  }

  function renderQuickNoodles() {
    const grid = document.getElementById("quickNoodleGrid");
    const disabledVariants = new Set(adminState.config.disabledVariants);

    grid.innerHTML = NOODLE_TYPES.map(n => {
      const variantIds = adminState.catalog.foods
        .flatMap(g => g.variants)
        .filter(v => v.key === n.key)
        .map(v => v.id);
      const disabledCount = variantIds.filter(id => disabledVariants.has(id)).length;
      const allDisabled = disabledCount === variantIds.length;
      const isOn = !allDisabled;

      return `
        <div class="quick-toggle-item ${isOn ? "" : "is-off"}">
          <div>
            <div class="quick-toggle-title">${escapeHtml(n.label)}</div>
            <div class="quick-toggle-sub">${disabledCount === 0 ? "Đang bán đủ cả 4 món" : allDisabled ? "Đang tắt toàn bộ 4 món" : `Đang tắt ${disabledCount}/4 món`}</div>
          </div>
          <label class="switch">
            <input type="checkbox" data-quick-noodle="${n.key}" ${isOn ? "checked" : ""}>
            <span class="switch-track"></span>
            <span class="switch-state ${isOn ? "on" : "off"}">${isOn ? "Còn" : "Hết"}</span>
          </label>
        </div>
      `;
    }).join("");
  }

  function renderFoods() {
    const grid = document.getElementById("foodCardsGrid");
    const badge = document.getElementById("foodsStatusBadge");
    const disabledGroups = new Set(adminState.config.disabledGroups);
    const disabledVariants = new Set(adminState.config.disabledVariants);

    let totalAvailable = 0;
    const totalVariants = adminState.catalog.foods.reduce((acc, g) => acc + g.variants.length, 0);

    grid.innerHTML = adminState.catalog.foods.map(group => {
      const groupOn = !disabledGroups.has(group.groupKey);

      const variantsHtml = group.variants.map(v => {
        const variantOn = groupOn && !disabledVariants.has(v.id);
        if (variantOn) totalAvailable += 1;
        return `
          <div class="food-variant-row ${variantOn ? "" : "is-off"}">
            <span>${escapeHtml(v.label)}</span>
            <label class="switch">
              <input type="checkbox" data-variant-toggle="${v.id}" ${!disabledVariants.has(v.id) ? "checked" : ""} ${!groupOn ? "disabled" : ""}>
              <span class="switch-track"></span>
              <span class="switch-state ${variantOn ? "on" : "off"}">${variantOn ? "Còn" : "Tạm hết"}</span>
            </label>
          </div>
        `;
      }).join("");

      return `
        <article class="food-admin-card ${groupOn ? "" : "group-off"}">
          <div class="food-admin-head">
            <div>
              <div class="food-admin-name">${escapeHtml(group.name)}</div>
              <div class="food-admin-price">${formatMoney(group.price)} / bát</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-group-toggle="${group.groupKey}" ${groupOn ? "checked" : ""}>
              <span class="switch-track"></span>
              <span class="switch-state ${groupOn ? "on" : "off"}">${groupOn ? "Đang bán" : "Tắt món"}</span>
            </label>
          </div>
          <div>${variantsHtml}</div>
        </article>
      `;
    }).join("");

    badge.textContent = `Đang mở ${totalAvailable}/${totalVariants} lựa chọn`;
  }

  function renderToppings() {
    const topGrid = document.getElementById("toppingGrid");
    const giaGrid = document.getElementById("giaViGrid");
    const disabledTop = new Set(adminState.config.disabledToppings);
    const disabledGia = new Set(adminState.config.disabledGiaVi);

    topGrid.innerHTML = adminState.catalog.toppings.map(key => {
      const isOn = !disabledTop.has(key);
      return `
        <div class="toggle-chip-card ${isOn ? "" : "is-off"}">
          <span class="toggle-chip-name">${escapeHtml(TOPPING_LABELS[key] || key)}</span>
          <label class="switch">
            <input type="checkbox" data-topping-toggle="${escapeHtml(key)}" ${isOn ? "checked" : ""}>
            <span class="switch-track"></span>
            <span class="switch-state ${isOn ? "on" : "off"}">${isOn ? "Còn" : "Hết"}</span>
          </label>
        </div>
      `;
    }).join("");

    giaGrid.innerHTML = adminState.catalog.giaVi.map(key => {
      const isOn = !disabledGia.has(key);
      return `
        <div class="toggle-chip-card ${isOn ? "" : "is-off"}">
          <span class="toggle-chip-name">${escapeHtml(GIA_VI_LABELS[key] || key)}</span>
          <label class="switch">
            <input type="checkbox" data-giavi-toggle="${escapeHtml(key)}" ${isOn ? "checked" : ""}>
            <span class="switch-track"></span>
            <span class="switch-state ${isOn ? "on" : "off"}">${isOn ? "Còn" : "Hết"}</span>
          </label>
        </div>
      `;
    }).join("");
  }

  function renderDrinks() {
    const list = document.getElementById("drinkList");
    const badge = document.getElementById("drinksCountBadge");
    const drinks = adminState.config.drinks || [];

    const activeCount = drinks.filter(d => d.available).length;
    badge.textContent = `${activeCount}/${drinks.length} loại đang mở`;

    if (drinks.length === 0) {
      list.innerHTML = `<div class="panel-card" style="text-align:center;color:var(--ink-muted)">Chưa có đồ uống nào. Hãy thêm ở biểu mẫu phía trên.</div>`;
      return;
    }

    list.innerHTML = drinks.map((d, idx) => `
      <div class="drink-admin-row ${d.available ? "" : "is-off"}" data-drink-index="${idx}">
        <input type="text" class="text-input" data-drink-field="name" value="${escapeHtml(d.name)}" aria-label="Tên nước">
        <input type="number" class="text-input" data-drink-field="price" value="${d.price}" min="0" step="1000" aria-label="Giá">
        <select class="text-input" data-drink-field="category" aria-label="Nhóm">
          <option value="soda" ${d.category === "soda" ? "selected" : ""}>Nước ngọt</option>
          <option value="water" ${d.category === "water" ? "selected" : ""}>Nước lọc</option>
          <option value="herbal" ${d.category === "herbal" ? "selected" : ""}>Thảo mộc / Sâm</option>
          <option value="tea" ${d.category === "tea" ? "selected" : ""}>Trà / Vối</option>
        </select>
        <input type="text" class="text-input" data-drink-field="placeholder" value="${escapeHtml(d.placeholder || "")}" placeholder="Gợi ý ghi chú..." aria-label="Gợi ý">
        <div class="drink-row-actions">
          <label class="switch" title="Bật / Tắt còn hàng">
            <input type="checkbox" data-drink-toggle="${idx}" ${d.available ? "checked" : ""}>
            <span class="switch-track"></span>
          </label>
          <button type="button" class="btn-outline btn-sm" data-drink-save="${idx}">Lưu</button>
          <button type="button" class="btn-danger-outline btn-sm" data-drink-delete="${idx}">Xóa</button>
        </div>
      </div>
    `).join("");
  }

  function bindEvents() {
    // Login form
    document.getElementById("loginForm").addEventListener("submit", async e => {
      e.preventDefault();
      const input = document.getElementById("adminPassword");
      const errEl = document.getElementById("loginError");
      const btn = document.getElementById("loginBtn");

      errEl.hidden = true;
      btn.disabled = true;
      btn.textContent = "Đang đăng nhập...";

      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: input.value })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Sai mật khẩu.");
        }
        adminState.token = data.token;
        sessionStorage.setItem(TOKEN_KEY, data.token);
        input.value = "";
        await loadDashboard();
        showToast("Đăng nhập thành công!", "success");
      } catch (err) {
        errEl.hidden = false;
        errEl.textContent = err.message || "Không thể đăng nhập.";
      } finally {
        btn.disabled = false;
        btn.textContent = "Đăng nhập";
      }
    });

    // Logout
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      try {
        await apiFetch("/api/admin/logout", { method: "POST" });
      } catch {
        // ignore
      }
      handleUnauthorized();
      showToast("Đã đăng xuất");
    });

    // Tabs
    document.querySelectorAll(".admin-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".admin-tab").forEach(t => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".tab-panel").forEach(p => {
          p.hidden = p.id !== `panel-${target}`;
        });
      });
    });

    // Toggle delegation inside main dashboard
    document.querySelector(".admin-main").addEventListener("change", e => {
      const target = e.target;

      if (target.dataset.quickNoodle) {
        const key = target.dataset.quickNoodle;
        const enable = target.checked;
        const variantIds = adminState.catalog.foods
          .flatMap(g => g.variants)
          .filter(v => v.key === key)
          .map(v => v.id);
        const set = new Set(adminState.config.disabledVariants);
        variantIds.forEach(id => (enable ? set.delete(id) : set.add(id)));
        adminState.config.disabledVariants = [...set];
        persistConfig(enable ? "Đã mở lại loại sợi này" : "Đã báo tạm hết loại sợi này");
        return;
      }

      if (target.dataset.groupToggle) {
        const groupKey = target.dataset.groupToggle;
        const set = new Set(adminState.config.disabledGroups);
        if (target.checked) set.delete(groupKey);
        else set.add(groupKey);
        adminState.config.disabledGroups = [...set];
        persistConfig(target.checked ? "Đã mở bán món" : "Đã tạm tắt món");
        return;
      }

      if (target.dataset.variantToggle) {
        const variantId = target.dataset.variantToggle;
        const set = new Set(adminState.config.disabledVariants);
        if (target.checked) set.delete(variantId);
        else set.add(variantId);
        adminState.config.disabledVariants = [...set];
        persistConfig(target.checked ? "Đã mở lại lựa chọn" : "Đã tạm tắt lựa chọn");
        return;
      }

      if (target.dataset.toppingToggle) {
        const key = target.dataset.toppingToggle;
        const set = new Set(adminState.config.disabledToppings);
        if (target.checked) set.delete(key);
        else set.add(key);
        adminState.config.disabledToppings = [...set];
        persistConfig(target.checked ? "Đã mở lại topping" : "Đã báo tạm hết topping");
        return;
      }

      if (target.dataset.giaviToggle) {
        const key = target.dataset.giaviToggle;
        const set = new Set(adminState.config.disabledGiaVi);
        if (target.checked) set.delete(key);
        else set.add(key);
        adminState.config.disabledGiaVi = [...set];
        persistConfig(target.checked ? "Đã mở lại gia vị" : "Đã báo tạm hết gia vị");
        return;
      }

      if (target.dataset.drinkToggle !== undefined) {
        const idx = Number(target.dataset.drinkToggle);
        if (adminState.config.drinks[idx]) {
          adminState.config.drinks[idx].available = target.checked;
          persistConfig(target.checked ? "Đã mở bán đồ uống" : "Đã báo tạm hết đồ uống");
        }
      }
    });

    // Enable all toppings button
    document.getElementById("enableAllToppingsBtn").addEventListener("click", () => {
      adminState.config.disabledToppings = [];
      adminState.config.disabledGiaVi = [];
      persistConfig("Đã mở lại toàn bộ topping & gia vị");
    });

    // Add drink form
    document.getElementById("addDrinkForm").addEventListener("submit", e => {
      e.preventDefault();
      const nameEl = document.getElementById("newDrinkName");
      const priceEl = document.getElementById("newDrinkPrice");
      const catEl = document.getElementById("newDrinkCategory");
      const phEl = document.getElementById("newDrinkPlaceholder");

      const name = nameEl.value.trim();
      const price = Number.parseInt(priceEl.value, 10);
      if (!name || !Number.isFinite(price) || price < 0) {
        showToast("Vui lòng nhập tên và giá hợp lệ", "error");
        return;
      }

      adminState.config.drinks.push({
        id: "",
        name,
        price,
        category: catEl.value,
        placeholder: phEl.value.trim() || "Ghi chú (VD: thêm cốc đá...)",
        available: true
      });

      nameEl.value = "";
      priceEl.value = "";
      phEl.value = "";
      persistConfig(`Đã thêm "${name}" vào thực đơn!`);
    });

    // Drink Save & Delete clicks
    document.getElementById("drinkList").addEventListener("click", e => {
      const saveBtn = e.target.closest("button[data-drink-save]");
      if (saveBtn) {
        const idx = Number(saveBtn.dataset.drinkSave);
        const row = saveBtn.closest(".drink-admin-row");
        const drink = adminState.config.drinks[idx];
        if (!row || !drink) return;

        const name = row.querySelector('[data-drink-field="name"]').value.trim();
        const price = Number.parseInt(row.querySelector('[data-drink-field="price"]').value, 10);
        const category = row.querySelector('[data-drink-field="category"]').value;
        const placeholder = row.querySelector('[data-drink-field="placeholder"]').value.trim();

        if (!name || !Number.isFinite(price) || price < 0) {
          showToast("Tên hoặc giá đồ uống chưa hợp lệ", "error");
          return;
        }

        drink.name = name;
        drink.price = price;
        drink.category = category;
        drink.placeholder = placeholder || "Ghi chú...";
        persistConfig(`Đã cập nhật "${name}"!`);
        return;
      }

      const delBtn = e.target.closest("button[data-drink-delete]");
      if (delBtn) {
        const idx = Number(delBtn.dataset.drinkDelete);
        const drink = adminState.config.drinks[idx];
        if (!drink) return;
        if (!window.confirm(`Xóa "${drink.name}" khỏi thực đơn?`)) return;
        adminState.config.drinks.splice(idx, 1);
        persistConfig(`Đã xóa "${drink.name}"`);
      }
    });
  }

  bindEvents();
  if (adminState.token) {
    loadDashboard();
  }
})();
