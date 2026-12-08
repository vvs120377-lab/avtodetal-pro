/* =========================================================
   АвтоДеталь Про — логика лендинга
   ========================================================= */

/* Вставьте сюда URL веб-приложения Google Apps Script (Code.gs):
   Развёртывание → Новое развёртывание → Веб-приложение → Доступ: все.
   Пример: https://script.google.com/macros/s/AKfycb.../exec */
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyZAMn3SPQg2bBmSicrEVLliYl4dwCs5BQDhCTelG6KlrUks-up0yvfmtrVt9CIeawMlA/exec';

const STORAGE_KEY = 'autodetal_lead_requests';
const PAGE_NAME = 'АвтоДеталь Про — лендинг';

const CLASS_LABELS = {
  oem: 'Оригинал',
  analog: 'Европа / Япония (Аналог)',
  budget: 'Оптимальный бюджет'
};

const CLASS_SHORT = {
  oem: 'Оригинал',
  analog: 'Аналог',
  budget: 'Бюджет'
};

const UNIT_LABELS = {
  maintenance: 'ТО и расходники',
  brakes: 'Тормозная система',
  suspension: 'Подвеска и ходовая'
};

const catalogData = {
  maintenance: {
    kits: [
      {
        title: 'ТО-1 «Базовый»',
        note: 'Toyota / Lexus · бензин 1.6–2.0',
        variants: {
          oem: { article: '04152-31090', price: 12400, items: ['Масло Toyota 0W-20, 5 л', 'Фильтр масляный Toyota', 'Фильтр воздушный Toyota', 'Прокладка сливной пробки Toyota'] },
          analog: { article: 'AN-04152-DS', price: 7350, items: ['Масло Idemitsu 0W-20, 5 л', 'Фильтр масляный Denso', 'Фильтр воздушный Denso', 'Прокладка Nippon'] },
          budget: { article: 'BG-04152-01', price: 4890, items: ['Масло Lukoil Genesis 0W-20, 5 л', 'Фильтр масляный Sakura', 'Фильтр воздушный Sakura', 'Прокладка Ajusa'] }
        }
      },
      {
        title: 'ТО-2 «Расширенный»',
        note: 'Toyota / Lexus · бензин 2.0–2.5',
        variants: {
          oem: { article: '04152-0P010', price: 21900, items: ['Масло Toyota 0W-20, 5 л', 'Фильтр масляный Toyota', 'Фильтр салона угольный Toyota', 'Свечи Denso, 4 шт.'] },
          analog: { article: 'AN-0P010-KN', price: 13800, items: ['Масло Idemitsu 0W-20, 5 л', 'Фильтр масляный Denso', 'Фильтр салона угольный Denso', 'Свечи Denso Iridium, 4 шт.'] },
          budget: { article: 'BG-0P010-02', price: 9200, items: ['Масло Lukoil Genesis 0W-20, 5 л', 'Фильтр масляный Sakura', 'Фильтр салона Filtron', 'Свечи Bosch, 4 шт.'] }
        }
      },
      {
        title: 'ТО-3 «Городской»',
        note: 'Kia / Hyundai · бензин 1.6–2.0',
        variants: {
          oem: { article: '26300-35505', price: 16700, items: ['Масло Hyundai 0W-20, 5 л', 'Фильтр масляный Hyundai', 'Фильтр воздушный Hyundai', 'Свечи NGK, 4 шт.'] },
          analog: { article: 'AN-26300-MB', price: 10400, items: ['Масло Kixx 0W-20, 5 л', 'Фильтр масляный Mann', 'Фильтр воздушный Mann', 'Свечи NGK, 4 шт.'] },
          budget: { article: 'BG-26300-03', price: 6800, items: ['Масло S-Oil 0W-20, 5 л', 'Фильтр масляный Sakura', 'Фильтр воздушный Sakura', 'Свечи Champion, 4 шт.'] }
        }
      },
      {
        title: 'ТО «Зимний»',
        note: 'Nissan / Mitsubishi · бензин 1.6–2.4',
        variants: {
          oem: { article: '15208-65F0E', price: 18300, items: ['Масло Nissan 0W-20, 5 л', 'Фильтр масляный Nissan', 'Фильтр салона Nissan', 'Щётки стеклоочистителя, компл.'] },
          analog: { article: 'AN-15208-NS', price: 10900, items: ['Масло Eneos 0W-20, 5 л', 'Фильтр масляный Denso', 'Фильтр салона Denso', 'Щётки Denso, компл.'] },
          budget: { article: 'BG-15208-04', price: 7100, items: ['Масло Rosneft 0W-20, 5 л', 'Фильтр масляный Sakura', 'Фильтр салона Filtron', 'Щётки Alca, компл.'] }
        }
      },
      {
        title: 'ТО «Дизель»',
        note: 'VW / Skoda / Audi · TDI 2.0',
        variants: {
          oem: { article: '03N115562B', price: 19800, items: ['Масло VW 5W-30 LongLife, 5 л', 'Фильтр масляный VW', 'Фильтр топливный VW', 'Фильтр воздушный VW'] },
          analog: { article: 'AN-03N1155', price: 12200, items: ['Масло Motul 5W-30, 5 л', 'Фильтр масляный Mann', 'Фильтр топливный Mann', 'Фильтр воздушный Mann'] },
          budget: { article: 'BG-03N1155', price: 8300, items: ['Масло Mannol 5W-30, 5 л', 'Фильтр масляный Filtron', 'Фильтр топливный Filtron', 'Фильтр воздушный Filtron'] }
        }
      },
      {
        title: 'ТО «Премиум»',
        note: 'BMW / Mercedes-Benz · 2.0–3.0',
        variants: {
          oem: { article: '11427566327', price: 34600, items: ['Масло BMW 5W-30, 6.5 л', 'Фильтр масляный BMW', 'Фильтр воздушный BMW', 'Фильтр салона угольный BMW'] },
          analog: { article: 'AN-1142756', price: 21500, items: ['Масло Castrol 5W-30, 6.5 л', 'Фильтр масляный Mann', 'Фильтр воздушный Mann', 'Фильтр салона Mahle'] },
          budget: { article: 'BG-1142756', price: 14900, items: ['Масло Shell 5W-30, 6.5 л', 'Фильтр масляный Filtron', 'Фильтр воздушный Filtron', 'Фильтр салона Filtron'] }
        }
      }
    ]
  },

  brakes: {
    kits: [
      {
        title: 'Передний контур',
        note: 'Toyota Camry XV70 · 2.0–3.5',
        variants: {
          oem: { article: '43512-33190', price: 28900, items: ['Диски тормозные передние, 2 шт.', 'Колодки передние Toyota', 'Датчик износа', 'Крепёж суппорта'] },
          analog: { article: 'AN-43512-BR', price: 17400, items: ['Диски Brembo, 2 шт.', 'Колодки Brembo', 'Датчик износа', 'Крепёж суппорта'] },
          budget: { article: 'BG-43512-01', price: 11200, items: ['Диски NiBK, 2 шт.', 'Колодки NiBK', 'Датчик износа', 'Крепёж суппорта'] }
        }
      },
      {
        title: 'Задний контур',
        note: 'Kia Sportage / Hyundai Tucson',
        variants: {
          oem: { article: '58302-D9A00', price: 23700, items: ['Диски задние, 2 шт.', 'Колодки задние Hyundai', 'Пружины колодок', 'Смазка направляющих'] },
          analog: { article: 'AN-58302-KH', price: 14800, items: ['Диски ATE, 2 шт.', 'Колодки ATE', 'Пружины колодок', 'Смазка направляющих'] },
          budget: { article: 'BG-58302-02', price: 9600, items: ['Диски NiBK, 2 шт.', 'Колодки Sangsin', 'Пружины колодок', 'Смазка направляющих'] }
        }
      },
      {
        title: 'Спорт-комплект',
        note: 'BMW 3 F30 / 4 F32 · 2.0–3.0',
        variants: {
          oem: { article: '34116858047', price: 47500, items: ['Диски передние M Performance, 2 шт.', 'Колодки передние BMW', 'Датчик износа', 'Болты дисков'] },
          analog: { article: 'AN-3411685', price: 29900, items: ['Диски Brembo Xtra, 2 шт.', 'Колодки Textar', 'Датчик износа', 'Болты дисков'] },
          budget: { article: 'BG-3411685', price: 19800, items: ['Диски Zimmermann, 2 шт.', 'Колодки TRW', 'Датчик износа', 'Болты дисков'] }
        }
      },
      {
        title: 'Полный комплект',
        note: 'VW Tiguan / Passat · 1.4–2.0',
        variants: {
          oem: { article: '5Q0615301F', price: 56400, items: ['Диски передние, 2 шт.', 'Диски задние, 2 шт.', 'Колодки передние и задние', 'Датчики износа, 2 шт.'] },
          analog: { article: 'AN-5Q0615', price: 34900, items: ['Диски ATE, 4 шт.', 'Колодки ATE', 'Датчики износа, 2 шт.', 'Смазка направляющих'] },
          budget: { article: 'BG-5Q0615', price: 22700, items: ['Диски Metelli, 4 шт.', 'Колодки Remsa', 'Датчики износа, 2 шт.', 'Смазка направляющих'] }
        }
      },
      {
        title: 'Городской набор',
        note: 'Mazda CX-5 / 6 · 2.0–2.5',
        variants: {
          oem: { article: 'KDY9-33-28Z', price: 26300, items: ['Колодки передние Mazda', 'Диски передние, 2 шт.', 'Пружины колодок', 'Смазка направляющих'] },
          analog: { article: 'AN-KDY9-33', price: 15900, items: ['Колодки Nisshinbo', 'Диски Nisshinbo, 2 шт.', 'Пружины колодок', 'Смазка направляющих'] },
          budget: { article: 'BG-KDY9-05', price: 10400, items: ['Колодки Sangsin', 'Диски NiBK, 2 шт.', 'Пружины колодок', 'Смазка направляющих'] }
        }
      },
      {
        title: 'Премиум-контур',
        note: 'Audi A4 / A6 / Q5 · 2.0 TFSI',
        variants: {
          oem: { article: '8W0615301R', price: 62800, items: ['Диски передние, 2 шт.', 'Колодки передние Audi', 'Датчик износа', 'Крепёж суппорта'] },
          analog: { article: 'AN-8W0615', price: 38500, items: ['Диски Brembo, 2 шт.', 'Колодки Brembo', 'Датчик износа', 'Крепёж суппорта'] },
          budget: { article: 'BG-8W0615', price: 24900, items: ['Диски ATE, 2 шт.', 'Колодки TRW', 'Датчик износа', 'Крепёж суппорта'] }
        }
      }
    ]
  },

  suspension: {
    kits: [
      {
        title: 'Передняя ось',
        note: 'Toyota Corolla / Auris · 1.3–1.8',
        variants: {
          oem: { article: '48510-80285', price: 32400, items: ['Амортизаторы передние, 2 шт.', 'Опоры амортизаторов', 'Подшипники опор', 'Пыльники и отбойники'] },
          analog: { article: 'AN-48510-TY', price: 19700, items: ['Амортизаторы KYB, 2 шт.', 'Опоры SNR', 'Подшипники SNR', 'Пыльники и отбойники'] },
          budget: { article: 'BG-48510-01', price: 12800, items: ['Амортизаторы Fenox, 2 шт.', 'Опоры Febi', 'Подшипники Febi', 'Пыльники и отбойники'] }
        }
      },
      {
        title: 'Стабилизатор',
        note: 'Kia Rio / Hyundai Solaris',
        variants: {
          oem: { article: '54830-1R000', price: 9400, items: ['Стойки стабилизатора, 2 шт.', 'Втулки стабилизатора, 2 шт.', 'Крепёж', 'Смазка'] },
          analog: { article: 'AN-54830-KH', price: 5800, items: ['Стойки CTR, 2 шт.', 'Втулки CTR, 2 шт.', 'Крепёж', 'Смазка'] },
          budget: { article: 'BG-54830-02', price: 3700, items: ['Стойки Fenox, 2 шт.', 'Втулки Fenox, 2 шт.', 'Крепёж', 'Смазка'] }
        }
      },
      {
        title: 'Передняя подвеска',
        note: 'Hyundai Creta / Kia Soul',
        variants: {
          oem: { article: '54500-M0000', price: 41900, items: ['Рычаги передние, 2 шт.', 'Шаровые опоры, 2 шт.', 'Сайлентблоки', 'Крепёж'] },
          analog: { article: 'AN-54500-HY', price: 25600, items: ['Рычаги CTR, 2 шт.', 'Шаровые CTR, 2 шт.', 'Сайлентблоки CTR', 'Крепёж'] },
          budget: { article: 'BG-54500-03', price: 16300, items: ['Рычаги Fenox, 2 шт.', 'Шаровые Fenox, 2 шт.', 'Сайлентблоки Fenox', 'Крепёж'] }
        }
      },
      {
        title: 'Задняя ось',
        note: 'VW Tiguan / Skoda Kodiaq',
        variants: {
          oem: { article: '5Q0513029HP', price: 38200, items: ['Амортизаторы задние, 2 шт.', 'Пружины задние, 2 шт.', 'Опоры амортизаторов', 'Пыльники и отбойники'] },
          analog: { article: 'AN-5Q0513', price: 23400, items: ['Амортизаторы Sachs, 2 шт.', 'Пружины Sachs, 2 шт.', 'Опоры амортизаторов', 'Пыльники и отбойники'] },
          budget: { article: 'BG-5Q0513', price: 15100, items: ['Амортизаторы Fenox, 2 шт.', 'Пружины Klakson, 2 шт.', 'Опоры амортизаторов', 'Пыльники и отбойники'] }
        }
      },
      {
        title: 'Сайлентблоки',
        note: 'BMW 3 F30 / 5 F10',
        variants: {
          oem: { article: '31126854723', price: 27800, items: ['Сайлентблоки передних рычагов, 2 шт.', 'Сайлентблоки задних рычагов, 2 шт.', 'Болты', 'Смазка'] },
          analog: { article: 'AN-3112685', price: 16900, items: ['Сайлентблоки Lemförder, 4 шт.', 'Болты', 'Смазка', 'Крепёж'] },
          budget: { article: 'BG-3112685', price: 10700, items: ['Сайлентблоки Febi, 4 шт.', 'Болты', 'Смазка', 'Крепёж'] }
        }
      },
      {
        title: 'Полный комплект',
        note: 'Nissan X-Trail / Qashqai',
        variants: {
          oem: { article: '54302-4EXXX', price: 58600, items: ['Стойки передние, 2 шт.', 'Стойки задние, 2 шт.', 'Опоры, пыльники', 'Крепёж'] },
          analog: { article: 'AN-54302-NS', price: 35200, items: ['Стойки KYB, 4 шт.', 'Опоры SNR', 'Пыльники и отбойники', 'Крепёж'] },
          budget: { article: 'BG-54302-06', price: 22400, items: ['Стойки Fenox, 4 шт.', 'Опоры Febi', 'Пыльники и отбойники', 'Крепёж'] }
        }
      }
    ]
  }
};

/* ---------- Состояние и утилиты ---------- */

const state = {
  unit: 'maintenance',
  cls: 'oem'
};

const priceFormatter = new Intl.NumberFormat('ru-RU');

let formSource = 'Форма на странице';
let activeKit = 'Не выбран — подбор по VIN';
let lastFocusedElement = null;
let toastTimer = null;

const CHECK_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';

document.documentElement.classList.add('js');

function formatPrice(value) {
  return priceFormatter.format(value) + ' ₽';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[character];
  });
}

/* ---------- Каталог ---------- */

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const unit = catalogData[state.unit];
  if (!unit) return;

  const cls = state.cls;

  grid.innerHTML = unit.kits.map((kit, index) => {
    const variant = kit.variants[cls];
    if (!variant) return '';

    const isHit = index === 2;
    const price = isHit ? Math.round((variant.price * 0.9) / 10) * 10 : variant.price;
    const oldPrice = isHit ? variant.price : null;
    const classShort = CLASS_SHORT[cls];
    const kitLabel = UNIT_LABELS[state.unit] + ' / ' + kit.title + ' · ' + classShort;

    return `
      <article class="kit-card${isHit ? ' kit-card--hit' : ''}" style="animation-delay:${index * 45}ms">
        <div class="kit-card__head">
          <span class="kit-article">Арт. ${escapeHtml(variant.article)}</span>
          ${isHit
            ? '<span class="kit-badge">Хит заказа −10%</span>'
            : `<span class="kit-badge">${escapeHtml(classShort)}</span>`}
        </div>
        <h3 class="kit-title">${escapeHtml(kit.title)}</h3>
        <p class="kit-note">${escapeHtml(kit.note)} · ${escapeHtml(classShort)}</p>
        <ul class="kit-list">
          ${variant.items.map((item) => `<li>${CHECK_ICON}<span>${escapeHtml(item)}</span></li>`).join('')}
        </ul>
        <div class="kit-card__foot">
          <div class="kit-price">
            <span class="kit-price__now">${formatPrice(price)}</span>
            ${oldPrice ? `<span class="kit-price__old">${formatPrice(oldPrice)}</span>` : ''}
          </div>
          <button class="kit-btn" type="button" data-kit="${escapeHtml(kitLabel)}">Заказать</button>
        </div>
        <span class="kit-stock"><span class="stock-dot" aria-hidden="true"></span>В наличии · отгрузка сегодня</span>
      </article>
    `;
  }).join('');
}

function setActiveTab(group, activeButton) {
  group.querySelectorAll('.tab').forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function bindTabs() {
  const unitTabs = document.getElementById('unitTabs');
  const classTabs = document.getElementById('classTabs');

  if (unitTabs) {
    unitTabs.addEventListener('click', (event) => {
      const button = event.target.closest('[data-unit]');
      if (!button) return;
      state.unit = button.dataset.unit;
      setActiveTab(unitTabs, button);
      renderCatalog();
    });
  }

  if (classTabs) {
    classTabs.addEventListener('click', (event) => {
      const button = event.target.closest('[data-class]');
      if (!button) return;
      state.cls = button.dataset.class;
      setActiveTab(classTabs, button);
      renderCatalog();
    });
  }

  const grid = document.getElementById('catalogGrid');
  if (grid) {
    grid.addEventListener('click', (event) => {
      const button = event.target.closest('.kit-btn');
      if (!button) return;
      openModal(button.dataset.kit || activeKit);
    });
  }
}

/* ---------- Мобильное меню ---------- */

function setMenu(open) {
  const nav = document.getElementById('primaryNav');
  const burger = document.getElementById('burger');
  if (!nav || !burger) return;

  nav.classList.toggle('is-open', open);
  burger.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

function bindMenu() {
  const nav = document.getElementById('primaryNav');
  const burger = document.getElementById('burger');

  if (burger) {
    burger.addEventListener('click', () => {
      const isOpen = nav ? nav.classList.contains('is-open') : false;
      setMenu(!isOpen);
    });
  }

  if (nav) {
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
  }

  document.addEventListener('click', (event) => {
    if (!nav || !burger) return;
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(event.target) || burger.contains(event.target)) return;
    setMenu(false);
  });

  const desktopQuery = window.matchMedia('(min-width: 1025px)');
  const handleDesktop = (event) => {
    if (event.matches) setMenu(false);
  };

  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleDesktop);
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(handleDesktop);
  }
}

/* ---------- FAQ ---------- */

function bindFaq() {
  const items = Array.from(document.querySelectorAll('.faq-item'));

  items.forEach((item) => {
    const button = item.querySelector('.faq-question');
    if (!button) return;

    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');

      items.forEach((other) => {
        other.classList.remove('is-open');
        const otherButton = other.querySelector('.faq-question');
        if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------- Заголовок, появление блоков ---------- */

function bindHeaderState() {
  const update = () => {
    document.body.classList.toggle('scrolled', window.scrollY > 10);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initReveal() {
  const elements = Array.from(document.querySelectorAll('.reveal'));

  if (!('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((element) => observer.observe(element));
}

/* ---------- CTA: подставляем источник заявки ---------- */

function bindCtas() {
  const formCard = document.getElementById('leadFormCard');

  document.querySelectorAll('[data-cta]').forEach((cta) => {
    cta.addEventListener('click', (event) => {
      formSource = cta.dataset.cta === 'header'
        ? 'Кнопка «Подобрать деталь» (шапка)'
        : 'Кнопка «Подобрать запчасть со скидкой» (первый экран)';

      if (!formCard) return;
      event.preventDefault();
      formCard.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center'
      });
      formCard.classList.remove('is-highlight');
      void formCard.offsetWidth;
      formCard.classList.add('is-highlight');
      window.setTimeout(() => formCard.classList.remove('is-highlight'), 1600);
    });
  });
}

/* ---------- Валидация и отправка заявок ---------- */

function markInvalid(input) {
  if (!input) return;
  input.classList.add('is-invalid');
  input.setAttribute('aria-invalid', 'true');
}

function validateForm(form) {
  const nameInput = form.querySelector('[name="name"]');
  const contactInput = form.querySelector('[name="contact"]');
  let isValid = true;

  [nameInput, contactInput].forEach((input) => {
    if (!input) return;
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
  });

  if (!nameInput || nameInput.value.trim().length < 2) {
    markInvalid(nameInput);
    isValid = false;
  }

  if (!contactInput || contactInput.value.trim().length < 3) {
    markInvalid(contactInput);
    isValid = false;
  }

  if (!isValid) {
    showToast('Заполните имя и контакт — и мы сразу возьмёмся за подбор.');
    const firstInvalid = form.querySelector('.is-invalid');
    if (firstInvalid) firstInvalid.focus();
  }

  return isValid;
}

function clearValidation(form) {
  form.querySelectorAll('.is-invalid').forEach((input) => {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
  });
}

function buildLead({ name, contact, item, source }) {
  const now = new Date();

  return {
    id: 'lead_' + now.getTime() + '_' + Math.random().toString(36).slice(2, 7),
    datetime: now.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    iso: now.toISOString(),
    name: name.trim(),
    contact: contact.trim(),
    item: item || source || 'Форма на странице',
    source: source || 'Форма на странице',
    page: PAGE_NAME
  };
}

function saveLead(lead) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    list.push(lead);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-200)));
  } catch (error) {
    console.warn('[АвтоДеталь Про] Не удалось сохранить заявку в localStorage.', error);
  }
}

function sendLead(lead) {
  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.indexOf('ВАШ') !== -1) {
    console.info('[АвтоДеталь Про] Укажите GOOGLE_SCRIPT_URL в начале script.js. Заявка сохранена локально:', lead);
    return;
  }

  const payload = {
    datetime: lead.datetime,
    name: lead.name,
    contact: lead.contact,
    item: lead.item,
    source: lead.source,
    page: lead.page
  };

  fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(payload)
  }).catch((error) => {
    console.warn('[АвтоДеталь Про] Не удалось отправить заявку в Google Таблицу.', error);
  });
}

function submitLead(data) {
  const lead = buildLead(data);
  saveLead(lead);
  sendLead(lead);
  return lead;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4800);
}

function flashSubmitButton(form, successText) {
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;

  const initialText = button.textContent;
  button.disabled = true;
  button.textContent = successText;

  window.setTimeout(() => {
    button.disabled = false;
    button.textContent = initialText;
  }, 2600);
}

function bindLeadForm() {
  const form = document.getElementById('leadForm');
  if (!form) return;

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm(form)) return;

    const name = form.querySelector('[name="name"]').value;
    const contact = form.querySelector('[name="contact"]').value;

    submitLead({
      name,
      contact,
      item: formSource,
      source: formSource
    });

    showToast('Заявка принята! Свяжемся в течение 10 минут и пришлём 3 варианта цен.');
    flashSubmitButton(form, 'Заявка отправлена ✓');
    form.reset();
    clearValidation(form);
    formSource = 'Форма на странице';

    const formCard = document.getElementById('leadFormCard');
    if (formCard) formCard.classList.remove('is-highlight');
  });
}

/* ---------- Модальное окно быстрого заказа ---------- */

function openModal(kitLabel) {
  const modal = document.getElementById('orderModal');
  const modalKit = document.getElementById('modalKit');
  const nameInput = document.getElementById('modalName');
  if (!modal) return;

  activeKit = kitLabel || 'Не выбран — подбор по VIN';
  if (modalKit) modalKit.textContent = 'Комплект: ' + activeKit;

  lastFocusedElement = document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  window.setTimeout(() => {
    if (nameInput) nameInput.focus();
  }, 60);
}

function closeModal() {
  const modal = document.getElementById('orderModal');
  if (!modal) return;

  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

function bindModal() {
  const modal = document.getElementById('orderModal');
  const form = document.getElementById('modalForm');
  if (!modal || !form) return;

  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-close="modal"]')) closeModal();
  });

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm(form)) return;

    const name = form.querySelector('[name="name"]').value;
    const contact = form.querySelector('[name="contact"]').value;

    submitLead({
      name,
      contact,
      item: activeKit,
      source: 'Кнопка «Заказать» (карточка каталога)'
    });

    showToast('Заявка на «' + activeKit + '» принята! Уточним VIN и пришлём цены.');
    flashSubmitButton(form, 'Заявка отправлена ✓');
    form.reset();
    clearValidation(form);
    closeModal();
  });

  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;

    const focusable = Array.from(modal.querySelectorAll('button, input, a[href]'))
      .filter((element) => !element.disabled && element.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  const modal = document.getElementById('orderModal');
  if (modal && modal.classList.contains('is-open')) {
    closeModal();
    return;
  }

  setMenu(false);
});

/* ---------- Инициализация ---------- */

function init() {
  renderCatalog();
  bindTabs();
  bindMenu();
  bindFaq();
  bindLeadForm();
  bindModal();
  bindCtas();
  bindHeaderState();
  initReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

