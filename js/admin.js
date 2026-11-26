/* =====================================================================
   СТРАНИЦА "Заявки" (zayavki.html): показывает список вместе с позициями.
   ================================================================== */

(function(){

  function el(id){ return document.getElementById(id); }

  function esc(s){
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function money(n){
    var rounded = Math.round(Number(n) || 0);
    var formatted;
    try{ formatted = new Intl.NumberFormat("ru-RU").format(rounded); }
    catch(e){ formatted = String(rounded); }
    return formatted + " ₽";
  }

  /* "2026-11-24T09:12:00Z" -> "24.11.2026 12:12" (время местного часового пояса) */
  function human(iso){
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    function two(n){ return (n < 10 ? "0" : "") + n; }
    return two(d.getDate()) + "." + two(d.getMonth() + 1) + "." + d.getFullYear() +
           " " + two(d.getHours()) + ":" + two(d.getMinutes());
  }

  function humanDate(isoDate){
    if (!isoDate) return "—";
    var parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    return parts[2] + "." + parts[1] + "." + parts[0];
  }

  /* Колонка с позициями: SKU, название, количество, сумма на строку */
  function itemsCell(o){
    if (o.items && o.items.length){
      return '<ul class="pos-list">' + o.items.map(function(it){
        var title = (it.title && it.title !== it.name)
          ? ' <span class="pos-list__title">' + esc(it.title) + '</span>'
          : '';
        var qty = (it.qty == null) ? 1 : it.qty;
        return '<li>' +
          '<b class="pos-list__sku">' + esc(it.sku) + '</b>' +
          '<span>' + esc(it.name || "") + '</span>' + title +
          '<span class="pos-list__qty">× ' + esc(qty) + '</span>' +
          '<span class="pos-list__sum">' + esc(money((it.price || 0) * qty)) + '</span>' +
        '</li>';
      }).join("") + '</ul>';
    }
    /* старые заявки (до появления SKU) - там было одно поле item */
    return esc(o.item || "—");
  }

  function totalCell(o){
    if (o.total != null) return esc(money(o.total));
    if (o.items && o.items.length){
      var s = o.items.reduce(function(sum, it){ return sum + (it.price || 0) * (it.qty == null ? 1 : it.qty); }, 0);
      return esc(money(s));
    }
    return "—";
  }

  function render(){
    var list = window.ORDERS.all();          /* свежие в начале */
    var body = el("orders-body");

    body.innerHTML = list.map(function(o){
      return '<tr>' +
        '<td>' + esc(human(o.createdAt)) + '</td>' +
        '<td>' + esc(o.name) + '</td>' +
        '<td><a class="link" href="tel:' + esc(String(o.phone || "").replace(/[^\d+]/g, "")) + '">' + esc(o.phone) + '</a></td>' +
        '<td>' + itemsCell(o) + '</td>' +
        '<td>' + totalCell(o) + '</td>' +
        '<td>' + esc(humanDate(o.date)) + '</td>' +
        '<td><button class="del" type="button" data-id="' + esc(o.id) + '" title="Удалить заявку">Удалить</button></td>' +
      '</tr>';
    }).join("");

    var pieces = list.reduce(function(s, o){
      if (o.count) return s + o.count;
      if (o.items) return s + o.items.length;
      return s + (o.item ? 1 : 0);
    }, 0);

    el("orders-count").textContent = list.length
      ? "Всего заявок: " + list.length + ", позиций в них: " + pieces +
        ". Заявки хранятся в этом браузере на этом устройстве."
      : "Всего заявок: 0";

    el("orders-empty").hidden = list.length !== 0;
    el("orders-table").hidden = list.length === 0;
    el("download-button").disabled = list.length === 0;

    if (!window.ORDERS.isSavedToFile()){
      var warn = el("storage-warning");
      warn.hidden = false;
      warn.textContent = "Браузер запретил память для файлов с диска, поэтому список живёт только " +
                         "в этой вкладке и исчезнет после её закрытия. Откройте сайт через " +
                         "start-site.bat (адрес http://localhost:8080) — тогда заявки сохраняются надёжнее.";
    }

    Array.prototype.forEach.call(body.querySelectorAll(".del"), function(btn){
      btn.addEventListener("click", function(){
        if (!confirm("Удалить эту заявку?")) return;
        window.ORDERS.remove(btn.getAttribute("data-id"));
        render();
      });
    });
  }

  /* Кнопка "Скачать файл заявок" - сохраняем JSON к себе на компьютер */
  el("download-button").addEventListener("click", function(){
    var text = window.ORDERS.asText();
    var blob = new Blob([text], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "zayavki-teplyy-hleb.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  });

  el("clear-button").addEventListener("click", function(){
    if (!confirm("Удалить ВСЕ заявки? Это не вернуть.")) return;
    window.ORDERS.clear();
    render();
  });

  /* Список обновляется сам, если заявка пришла, когда эта страница уже открыта:
     - storage - браузер сообщает, что память изменила ДРУГАЯ вкладка
     - focus / visibilitychange - когда ты возвращаешься на вкладку */
  el("refresh-button").addEventListener("click", render);
  window.addEventListener("storage", render);
  window.addEventListener("focus", render);
  document.addEventListener("visibilitychange", function(){
    if (!document.hidden) render();
  });

  render();

})();
