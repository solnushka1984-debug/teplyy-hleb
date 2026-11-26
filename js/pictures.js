/* =====================================================================
   РИСУНКИ-ЗАГЛУШКИ ДЛЯ КАРТОЧЕК (SVG - картинка, нарисованная кодом,
   она не "мылится" при увеличении и ничего не нужно скачивать).
   Менять здесь обычно не надо: чтобы поставить своё фото, добавьте
   в js/data.js у товара строчку  image: "images/файл.jpg".
   ================================================================== */

window.PICTURES = {

  /* Хлеб «Кирпичик» */
  bread:
    '<rect width="240" height="160" fill="#F5E7CD"/>' +
    '<ellipse cx="120" cy="130" rx="88" ry="12" fill="#E4CCA3"/>' +
    '<path d="M42 110c-5-46 31-64 78-64s83 18 78 64v6c0 6-5 10-11 10H53c-6 0-11-4-11-10z" fill="#AF6B36"/>' +
    '<path d="M50 100c-3-36 27-50 70-50s73 14 70 50z" fill="#C58549"/>' +
    '<g stroke="#87501F" stroke-width="7" stroke-linecap="round">' +
    '<path d="M72 80l16-11"/><path d="M110 74l16-11"/><path d="M148 80l16-11"/></g>',

  /* Батон */
  baton:
    '<rect width="240" height="160" fill="#F7EAD3"/>' +
    '<ellipse cx="120" cy="126" rx="90" ry="11" fill="#E4CCA3"/>' +
    '<g transform="rotate(-13 120 86)">' +
    '<rect x="30" y="58" width="180" height="56" rx="28" fill="#B77440"/>' +
    '<rect x="38" y="64" width="164" height="34" rx="17" fill="#CE8C50"/>' +
    '<g stroke="#87501F" stroke-width="6" stroke-linecap="round">' +
    '<path d="M62 92l14-15"/><path d="M94 92l14-15"/><path d="M126 92l14-15"/><path d="M158 92l14-15"/></g></g>',

  /* Круассан */
  croissant:
    '<rect width="240" height="160" fill="#F5E7CD"/>' +
    '<ellipse cx="120" cy="128" rx="80" ry="10" fill="#E4CCA3"/>' +
    '<path d="M52 118C52 66 82 44 120 44s68 22 68 74" fill="none" stroke="#CE8B4C" stroke-width="42" stroke-linecap="round"/>' +
    '<path d="M52 118C52 66 82 44 120 44s68 22 68 74" fill="none" stroke="#DC9C5D" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M40 124l14-22 8 20z" fill="#B77440"/><path d="M200 124l-14-22-8 20z" fill="#B77440"/>' +
    '<g stroke="#93582A" stroke-width="6" stroke-linecap="round">' +
    '<path d="M88 60l-8 30"/><path d="M120 50v34"/><path d="M152 60l8 30"/></g>',

  /* Торт «Медовик» */
  cake:
    '<rect width="240" height="160" fill="#F2E0C2"/>' +
    '<ellipse cx="120" cy="134" rx="82" ry="10" fill="#DFC194"/>' +
    '<rect x="56" y="52" width="128" height="16" rx="8" fill="#D19A51"/>' +
    '<rect x="56" y="68" width="128" height="8" rx="4" fill="#F7EBD4"/>' +
    '<rect x="56" y="76" width="128" height="16" rx="8" fill="#C98F47"/>' +
    '<rect x="56" y="92" width="128" height="8" rx="4" fill="#F7EBD4"/>' +
    '<rect x="56" y="100" width="128" height="16" rx="8" fill="#D19A51"/>' +
    '<rect x="56" y="116" width="128" height="8" rx="4" fill="#F7EBD4"/>' +
    '<path d="M56 52c0-10 28-18 64-18s64 8 64 18z" fill="#E3AE68"/>' +
    '<circle cx="120" cy="30" r="9" fill="#A8372C"/><path d="M120 21c6-8 12-9 16-8" stroke="#7A5A2A" stroke-width="3" fill="none"/>',

  /* Эклеры */
  eclair:
    '<rect width="240" height="160" fill="#F7EAD3"/>' +
    '<ellipse cx="120" cy="124" rx="84" ry="10" fill="#E4CCA3"/>' +
    '<rect x="38" y="74" width="164" height="44" rx="22" fill="#DCA963"/>' +
    '<path d="M48 74h144a18 18 0 0 1 0 0c0 4-4 8-8 8h-8c-4 0-6 6-10 6s-6-6-10-6h-12c-4 0-6 6-10 6s-6-6-10-6h-12c-4 0-6 6-10 6s-6-6-10-6h-8c-4 0-8-4-8-8z" fill="#5E3A1E"/>' +
    '<rect x="46" y="56" width="148" height="26" rx="13" fill="#5E3A1E"/>' +
    '<g stroke="#F6EAD2" stroke-width="4" stroke-linecap="round">' +
    '<path d="M70 62l10 8"/><path d="M104 70l10-8"/><path d="M138 62l10 8"/><path d="M164 70l8-6"/></g>',

  /* Пирог с вишней */
  pie:
    '<rect width="240" height="160" fill="#F5E7CD"/>' +
    '<circle cx="120" cy="86" r="64" fill="#B77440"/>' +
    '<circle cx="120" cy="86" r="52" fill="#9C3A2C"/>' +
    '<g fill="#D6A062">' +
    '<rect x="60" y="76" width="120" height="11" rx="5"/>' +
    '<rect x="60" y="98" width="120" height="11" rx="5"/>' +
    '<rect x="104" y="34" width="11" height="104" rx="5"/>' +
    '<rect x="126" y="34" width="11" height="104" rx="5"/></g>' +
    '<circle cx="86" cy="60" r="6" fill="#7E2A20"/><circle cx="158" cy="112" r="6" fill="#7E2A20"/>',

  /* Заглушка на случай, если имя рисунка написано с ошибкой */
  fallback:
    '<rect width="240" height="160" fill="#F2E3C6"/>' +
    '<rect x="52" y="44" width="136" height="90" rx="10" fill="#E5CDAA" stroke="#B77440" stroke-width="3"/>' +
    '<circle cx="86" cy="72" r="10" fill="#C9945C"/>' +
    '<path d="M60 122l36-32 26 22 20-16 38 34z" fill="#C9945C"/>'
};
