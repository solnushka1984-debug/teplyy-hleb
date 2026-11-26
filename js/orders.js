/* =====================================================================
   СПИСОК ЗАЯВОК (orders - "заявки").
   Пока сайт без сервера, заявки хранятся в самом браузере
   (localStorage - небольшая память браузера, "список внутри проекта"
   на этом устройстве). Отдельно объяснено в README.md, как перенести
   их на настоящий склад или в Telegram.
   ================================================================== */

window.ORDERS = (function(){

  var KEY = "teplyy-hleb:orders:v1";   // имя "папки" для заявок в памяти браузера
  var memory = [];                     // запасной список, если браузер память запретила
  var useMemory = false;

  function readRaw(){
    try{
      var v = window.localStorage.getItem(KEY);
      return v ? JSON.parse(v) : [];    // JSON.parse - превратить текст обратно в список
    }catch(e){
      useMemory = true;
      return memory.slice();
    }
  }

  function writeRaw(list){
    memory = list.slice();
    if (useMemory) return true;
    try{
      window.localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    }catch(e){
      useMemory = true;
      return false;
    }
  }

  /* Заявка = объект с полями. id нужен, чтобы заявку можно было удалить. */
  function all(){
    return readRaw().slice().reverse();  // свежие - в начале
  }

  function add(order){
    var list = readRaw();
    order.id = Date.now() + "-" + Math.floor(Math.random()*1000);
    order.createdAt = new Date().toISOString();
    list.push(order);
    writeRaw(list);
    return order;
  }

  function remove(id){
    var list = readRaw().filter(function(o){ return o.id !== id; });
    writeRaw(list);
    return list;
  }

  function clear(){
    writeRaw([]);
  }

  /* Превращает список в текст для скачивания (файл .json). */
  function asText(){
    return JSON.stringify(readRaw(), null, 2);
  }

  function isSavedToFile(){ return !useMemory; }

  return { all:all, add:add, remove:remove, clear:clear, asText:asText, isSavedToFile:isSavedToFile };
})();
