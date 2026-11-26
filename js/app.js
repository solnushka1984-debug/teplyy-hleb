/* =====================================================================
   СОБИРАЕТ СТРАНИЦУ ИЗ ТЕКСТОВ (js/data.js) + РАБОТАЕТ С ФОРМОЙ.
   Заявка состоит из нескольких позиций: SKU (артикул) + количество.
   Обычно этот файл менять не нужно.
   ================================================================== */

(function(){

  var D = window.SITE_DATA;
  var P = window.PICTURES || {};
  var OTHER = "__OTHER__";              // служебное значение пункта «Другое»
  var MAX_QTY = D.maxQty || 99;

  /* ---------- маленькие помощники ---------- */

  /* защита от спецсимволов: если в тексте попадётся "<", он не сломает страницу */
  function esc(s){
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function el(id){ return document.getElementById(id); }

  function setText(id, value){
    var node = el(id);
    if (node) node.textContent = value;
    return node;
  }

  function money(n){
    var rounded = Math.round(Number(n) || 0);
    var formatted;
    try{ formatted = new Intl.NumberFormat("ru-RU").format(rounded); }
    catch(e){ formatted = String(rounded); }
    return formatted + " ₽";
  }

  /* "позиция|позиции|позиций" -> правильное русское окончание */
  function plural(n, forms){
    var f = String(forms || "").split("|");
    if (f.length < 3) return n + " " + (f[0] || "");
    var d10 = n % 10, d100 = n % 100;
    var i = (d10 === 1 && d100 !== 11) ? 0 : (d10 >= 2 && d10 <= 4 && (d100 < 10 || d100 >= 20)) ? 1 : 2;
    return n + " " + f[i];
  }

  function todayISO(){
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) m = "0" + m;
    if (day.length < 2) day = "0" + day;
    return d.getFullYear() + "-" + m + "-" + day;
  }

  /* ---------- ТЕЛЕФОН: приводим к виду +7 (917) 555-66-77 ----------
     Правила:
     - начался с 8 или с 7 - считаем, что это Россия, показываем +7
     - ввёл только 10 цифр без кода - +7 подставляется само
     - цифры и скобки можно не набирать, маска сделает самa
     - настоящий иностранный номер (+380...) не переделываем */
  function phoneParts(value){
    var raw = String(value || "").trim();
    var isPlus = raw.charAt(0) === "+";
    var digits = raw.replace(/\D/g, "");

    if (isPlus && digits.charAt(0) !== "7" && digits.length > 10){
      return { foreign: true, digits: digits };
    }
    if (digits.length > 11) digits = digits.slice(digits.length - 11);
    if (digits.charAt(0) === "8" || digits.charAt(0) === "7") digits = digits.slice(1);
    return { foreign: false, digits: digits.slice(0, 10) };
  }

  function formatPhone(value){
    var p = phoneParts(value);
    if (p.foreign) return "+" + p.digits;
    var d = p.digits;
    if (!d.length) return "";
    var out = "+7 (" + d.slice(0, 3);
    if (d.length >= 3) out += ")";
    if (d.length > 3)  out += " " + d.slice(3, 6);
    if (d.length > 6)  out += "-" + d.slice(6, 8);
    if (d.length > 8)  out += "-" + d.slice(8, 10);
    return out;
  }

  function phoneReady(value){
    var p = phoneParts(value);
    return p.foreign ? p.digits.length >= 10 : p.digits.length === 10;
  }

  /* ---------- список всех SKU (позиций) ---------- */

  /* Если у товара есть массив skus - берём его. Если кто-то оставил старый
     формат (price без skus) - делаем один SKU автоматически, сайт не сломается. */
  function skusOf(p){
    if (p.skus && p.skus.length) return p.skus;
    return [{ sku: p.sku || p.name, title: "", price: p.price }];
  }

  var SKU_INDEX = {};
  D.products.forEach(function(p){
    skusOf(p).forEach(function(s){
      SKU_INDEX[String(s.sku)] = {
        sku: String(s.sku),
        title: s.title || "",
        price: Number(s.price) || 0,
        productName: p.name
      };
    });
  });

  function clampQty(n){
    n = parseInt(n, 10);
    if (isNaN(n) || n < 1) return 1;
    if (n > MAX_QTY) return MAX_QTY;
    return n;
  }

  /* ---------- 1. первый экран ---------- */
  setText("hero-city", D.city);
  setText("hero-brand", D.brand);
  setText("hero-tagline", D.tagline);
  setText("hero-button", D.heroButton);
  setText("hero-note", D.heroNote);
  setText("hero-phone", D.phone);
  el("hero-phone").href = "tel:" + D.phoneCall;
  document.title = "Пекарня «" + D.brand + "» — " + D.city + ", " + D.address;

  /* ---------- 2. карточки товаров со SKU ---------- */
  setText("products-title", D.productsTitle);
  setText("products-hint", D.productsHint);

  function pictureFor(p){
    if (p.image) {
      /* настоящее фото из папки images */
      return '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"' +
             ' loading="lazy" data-fallback="' + esc(p.picture || "fallback") + '">';
    }
    var inner = P[p.picture] || P.fallback;
    return '<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice"' +
           ' role="img" aria-label="Рисунок: ' + esc(p.name) + '">' + inner + '</svg>';
  }

  function cardHTML(p){
    var list = skusOf(p);
    var prices = list.map(function(s){ return Number(s.price) || 0; });
    var min = Math.min.apply(null, prices);
    var max = Math.max.apply(null, prices);
    var priceText = (min === max) ? money(min) : (D.priceFromLabel + " " + money(min));

    var skuRows = list.map(function(s){
      /* артикул (sku) покупателю НЕ показываем - он остаётся только в данных заявки */
      var title = s.title || D.addOneLabel || "Добавить в заявку";
      var label = (s.title || p.name) + ", " + money(s.price);
      return '' +
        '<li><button class="sku" type="button" data-sku="' + esc(s.sku) + '"' +
          ' aria-label="Добавить в заявку: ' + esc(label) + '">' +
          '<span class="sku__title">' + esc(title) + '</span>' +
          '<span class="sku__price">' + esc(money(s.price)) + '</span>' +
          '<span class="sku__add" aria-hidden="true">+</span>' +
        '</button></li>';
    }).join("");

    var labelHTML = list.length > 1
      ? '<span class="skus__label">' + esc(D.variantsLabel) + '</span>'
      : '';

    return '' +
      '<article class="card">' +
        '<span class="card__pic">' + pictureFor(p) + '</span>' +
        '<span class="card__body">' +
          '<span class="card__name">' + esc(p.name) + '</span>' +
          '<span class="card__desc">' + esc(p.description) + '</span>' +
          '<span class="card__price">' + esc(priceText) + '</span>' +
          '<span class="skus">' + labelHTML +
            '<ul class="skus__list">' + skuRows + '</ul>' +
          '</span>' +
        '</span>' +
      '</article>';
  }

  el("products").innerHTML = D.products.map(cardHTML).join("");

  /* если фото не нашло - показываем рисунок-заглушку */
  Array.prototype.forEach.call(document.querySelectorAll(".card__pic img"), function(img){
    img.addEventListener("error", function(){
      var holder = img.parentNode;
      var key = img.getAttribute("data-fallback") || "fallback";
      holder.innerHTML = '<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" role="img">' +
                         (P[key] || P.fallback) + '</svg>';
    });
  });

  /* ---------- 3. три шага ---------- */
  setText("steps-title", D.stepsTitle);
  el("steps").innerHTML = D.steps.map(function(s){
    return '<li class="step">' + esc(s) + '</li>';
  }).join("");

  /* ---------- 4. о нас ---------- */
  setText("about-title", D.aboutTitle);
  el("about-text").innerHTML = D.aboutParagraphs.map(function(t){
    return '<p>' + esc(t) + '</p>';
  }).join("");

  /* ---------- 5. контакты ---------- */
  setText("contacts-title", D.contactsTitle);
  el("hours").innerHTML = D.hours.map(function(h){
    return '<li><span>' + esc(h.days) + '</span><span class="hours__time">' + esc(h.time) + '</span></li>';
  }).join("");

  var addr = el("contact-address");
  addr.textContent = D.address;
  addr.href = D.addressMap;
  addr.target = "_blank";
  addr.rel = "noopener";

  var phone = el("contact-phone");
  phone.textContent = D.phone;
  phone.href = "tel:" + D.phoneCall;

  setText("messenger-title", D.messengerTitle);
  var tg = el("btn-telegram");
  tg.textContent = D.telegramButton;
  tg.href = D.telegramUrl;
  var wa = el("btn-whatsapp");
  wa.textContent = D.whatsappButton;
  wa.href = D.whatsappUrl;

  /* ---------- 6. ФОРМА: выбор SKU, количество, список позиций ---------- */
  setText("form-title", D.formTitle);
  setText("form-subtitle", D.formSubtitle);
  setText("positions-title", D.positionsTitle);
  setText("positions-empty", D.positionsEmpty);
  setText("add-position", D.addPosition);
  el("qty-minus").setAttribute("aria-label", D.qtyMinusLabel);
  el("qty-plus").setAttribute("aria-label", D.qtyPlusLabel);

  ["name", "phone", "item", "qty", "other", "date"].forEach(function(key){
    var f = D.formFields[key];
    if (!f) return;
    setText("label-" + key, f.label);
    var input = el("f-" + key);
    if (input && f.placeholder) input.placeholder = f.placeholder;
  });

  var itemSelect = el("f-item");
  D.products.forEach(function(p){
    var group = document.createElement("optgroup");        /* группа = товар */
    group.label = p.name;
    skusOf(p).forEach(function(s){
      var opt = document.createElement("option");          /* вариант = SKU  */
      opt.value = s.sku;
      /* покупателю - только название варианта и цена, без артикула */
      opt.textContent = (s.title ? s.title + " - " : "") + money(s.price);
      group.appendChild(opt);
    });
    itemSelect.appendChild(group);
  });
  var optOther = document.createElement("option");
  optOther.value = OTHER;
  optOther.textContent = D.itemOther;
  itemSelect.appendChild(optOther);

  var positions = [];                     /* [{sku, name, title, price, qty}] */

  function positionsCount(){ return positions.length; }
  function positionsSum(){
    return positions.reduce(function(s, it){ return s + it.price * it.qty; }, 0);
  }
  function itemsTotal(){
    return positions.reduce(function(s, it){ return s + it.qty; }, 0);
  }

  function addPosition(code, qty, noteText){
    var src;
    if (code === OTHER){
      noteText = String(noteText || "").trim();
      if (!noteText) return null;
      src = { sku: "ДРУГОЕ", title: noteText, price: 0, productName: "Своя позиция" };
    } else {
      src = SKU_INDEX[String(code)];
      if (!src) return null;
    }
    qty = clampQty(qty);
    for (var i = 0; i < positions.length; i++){
      if (positions[i].sku === src.sku && positions[i].title === src.title){
        positions[i].qty = clampQty(positions[i].qty + qty);   /* уже есть - добавляем */
        return positions[i];
      }
    }
    var item = { sku: src.sku, name: src.productName, title: src.title, price: src.price, qty: qty };
    positions.push(item);
    return item;
  }

  function setQty(index, value){
    if (positions[index]) positions[index].qty = clampQty(value);
  }

  function removeAt(index){ positions.splice(index, 1); }

  /* помечаем в карточках, какие SKU уже в заявке и сколько штук */
  function markCards(){
    Array.prototype.forEach.call(document.querySelectorAll(".sku"), function(btn){
      var code = btn.getAttribute("data-sku");
      var qty = 0;
      positions.forEach(function(it){ if (it.sku === code) qty += it.qty; });
      var badge = btn.querySelector(".sku__add");
      if (qty > 0){
        btn.classList.add("sku--in");
        if (badge) badge.textContent = "✓ " + qty;
      } else {
        btn.classList.remove("sku--in");
        if (badge) badge.textContent = "+";
      }
    });
  }

  function renderPositions(){
    var listEl = el("positions-list");
    el("positions-empty").hidden = positionsCount() !== 0;

    listEl.innerHTML = positions.map(function(it, i){
      return '' +
        '<li class="pos">' +
          '<span class="pos__top">' +
            '<span class="pos__name">' +
              '<span class="pos__product">' + esc(it.name) + '</span>' +
              (it.title ? '<small class="pos__title">' + esc(it.title) + '</small>' : '') +
            '</span>' +
            '<button class="pos__del" type="button" data-i="' + i + '">' + esc(D.removePosition) + '</button>' +
          '</span>' +
          '<span class="pos__bottom">' +
            '<span class="pos__ctrl">' +
              '<button class="pos__step" type="button" data-i="' + i + '" data-d="-1" aria-label="' + esc(D.qtyMinusLabel) + '">&minus;</button>' +
              '<input class="pos__input" type="number" min="1" max="' + MAX_QTY + '" step="1" inputmode="numeric"' +
                     ' value="' + it.qty + '" data-i="' + i + '" aria-label="Сколько: ' + esc(it.name) + '">' +
              '<button class="pos__step" type="button" data-i="' + i + '" data-d="1" aria-label="' + esc(D.qtyPlusLabel) + '">+</button>' +
            '</span>' +
            '<span class="pos__unit">' + esc(it.price > 0 ? money(it.price) + " × " + it.qty : D.priceByCall) + '</span>' +
            '<span class="pos__sum">' + esc(it.price > 0 ? money(it.price * it.qty) : "—") + '</span>' +
          '</span>' +
        '</li>';
    }).join("");

    var totalEl = el("positions-total");
    if (positionsCount()){
      totalEl.hidden = false;
      totalEl.textContent = D.totalLabel + ": " + money(positionsSum()) + " · " +
                            plural(positionsCount(), D.positionsCount) +
                            ", всего " + plural(itemsTotal(), "штука|штуки|штук");
    } else {
      totalEl.hidden = true;
      totalEl.textContent = "";
    }

    Array.prototype.forEach.call(listEl.querySelectorAll(".pos__step"), function(btn){
      btn.addEventListener("click", function(){
        var i = parseInt(btn.getAttribute("data-i"), 10);
        var step = parseInt(btn.getAttribute("data-d"), 10);
        setQty(i, (positions[i] ? positions[i].qty : 1) + step);
        renderPositions();
      });
    });

    Array.prototype.forEach.call(listEl.querySelectorAll(".pos__input"), function(input){
      input.addEventListener("change", function(){
        setQty(parseInt(input.getAttribute("data-i"), 10), input.value);
        renderPositions();
      });
    });

    Array.prototype.forEach.call(listEl.querySelectorAll(".pos__del"), function(btn){
      btn.addEventListener("click", function(){
        removeAt(parseInt(btn.getAttribute("data-i"), 10));
        renderPositions();
        note("");
      });
    });

    markCards();
  }

  function note(text){
    var box = el("add-note");
    if (box) box.textContent = text || "";
  }

  function describe(it){
    return it.name + (it.title ? " (" + it.title + ")" : "");
  }

  /* позиции прямо из карточки товара */
  Array.prototype.forEach.call(document.querySelectorAll(".sku"), function(btn){
    btn.addEventListener("click", function(){
      var added = addPosition(btn.getAttribute("data-sku"), 1, "");
      if (!added) return;
      show("positions", "");
      renderPositions();
      note(D.addedLabel + ": " + describe(added) + " × " + added.qty +
           ". " + D.totalLabel + ": " + money(positionsSum()));
    });
  });

  /* поле «сколько» над списком и стрелки к нему */
  function pickerQty(){ return clampQty(el("f-qty").value); }
  el("f-qty").addEventListener("change", function(){ el("f-qty").value = pickerQty(); });
  el("qty-minus").addEventListener("click", function(){
    el("f-qty").value = clampQty(parseInt(el("f-qty").value, 10) - 1);
  });
  el("qty-plus").addEventListener("click", function(){
    el("f-qty").value = clampQty(parseInt(el("f-qty").value, 10) + 1);
  });

  /* маска телефона: правим на каждом вводе и при уходе из поля */
  var phoneInput = el("f-phone");
  phoneInput.addEventListener("input", function(){
    var before = phoneInput.value;
    var done = formatPhone(before);
    /* если человек стирал символ, не добавляем ему новые */
    if (done.length > before.length && /\D$/.test(before) && phoneInput.selectionStart === before.length){
      done = done.slice(0, before.length);
    }
    if (done !== before){
      phoneInput.value = done;
      if (phoneInput.setSelectionRange) phoneInput.setSelectionRange(done.length, done.length);
    }
    if (phoneInput.value === "+") phoneInput.value = "";
    show("phone", "");
  });
  phoneInput.addEventListener("blur", function(){
    if (phoneInput.value.trim()) phoneInput.value = formatPhone(phoneInput.value);
  });

  function toggleOther(){
    el("other-wrap").hidden = itemSelect.value !== OTHER;
    show("item", "");
  }
  itemSelect.addEventListener("change", toggleOther);
  toggleOther();

  el("add-position").addEventListener("click", function(){
    var code = itemSelect.value;
    if (!code){ show("item", D.errorItem); return; }
    if (code === OTHER && !el("f-other").value.trim()){ show("item", D.errorOther); return; }

    var added = addPosition(code, pickerQty(), el("f-other").value);
    if (!added){ show("item", D.errorItem); return; }

    show("item", "");
    show("positions", "");
    el("f-qty").value = 1;
    if (code === OTHER){ el("f-other").value = ""; itemSelect.value = ""; toggleOther(); }
    renderPositions();
    note(D.addedLabel + ": " + describe(added) + " × " + added.qty +
         ". " + D.totalLabel + ": " + money(positionsSum()));
  });

  renderPositions();

  /* ---------- 7. галочка согласия: без неё кнопка не работает ---------- */
  setText("consent-label", D.consentLabel);
  setText("consent-hint", D.consentHint);
  setText("submit-button", D.submitButton);
  setText("success-text", D.successMessage);

  var consent = el("f-consent");
  var submitBtn = el("submit-button");
  var form = el("order-form");
  var success = el("success");

  function refreshButton(){
    submitBtn.disabled = !consent.checked;
    submitBtn.setAttribute("aria-disabled", consent.checked ? "false" : "true");
  }
  consent.addEventListener("change", refreshButton);
  refreshButton();

  function show(id, message){
    var box = el("err-" + id);
    if (box) box.textContent = message || "";
  }

  function validate(){
    var ok = true;
    var name = el("f-name").value.trim();
    var phoneVal = el("f-phone").value;
    var date = el("f-date").value;

    show("name", ""); show("phone", ""); show("date", ""); show("positions", "");

    if (name.length < 2){ show("name", D.errorName); ok = false; }

    if (!phoneReady(phoneVal)){ show("phone", D.errorPhone); ok = false; }

    if (positionsCount() === 0){ show("positions", D.errorPositions); ok = false; }

    if (!date || date < todayISO()){ show("date", D.errorDate); ok = false; }

    return ok;
  }

  form.addEventListener("submit", function(event){
    event.preventDefault();   /* страницу не перезагружаем, данные остаются */

    if (!consent.checked){ refreshButton(); return; }
    if (!validate()){
      var firstError = document.querySelector(".field__error:not(:empty)");
      if (firstError) firstError.parentNode.scrollIntoView({ block: "center" });
      return;
    }

    window.ORDERS.add({
      name:  el("f-name").value.trim(),
      phone: formatPhone(el("f-phone").value) || el("f-phone").value.trim(),
      date:  el("f-date").value,
      items: positions.map(function(it){
        return {
          sku: it.sku, name: it.name, title: it.title,
          price: it.price, qty: it.qty, sum: it.price * it.qty
        };
      }),
      count: itemsTotal(),
      total: positionsSum()
    });

    positions = [];
    renderPositions();
    form.reset();
    el("f-qty").value = 1;
    toggleOther();

    setText("success-note", D.successNote);
    el("orders-page-link").textContent = D.ordersLinkText;
    form.hidden = true;
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus();
    success.scrollIntoView({ block: "center" });
  });

  el("again-button").addEventListener("click", function(){
    form.reset();
    positions = [];
    renderPositions();
    el("f-qty").value = 1;
    toggleOther();
    ["name", "phone", "item", "date", "positions"].forEach(function(k){ show(k, ""); });
    note("");
    refreshButton();
    success.hidden = true;
    form.hidden = false;
    el("f-name").focus();
  });

  /* ---------- подвал ---------- */
  setText("requisites", D.requisites);
  setText("copyright", D.copyright);
  setText("orders-link", D.ordersLinkText);

})();
