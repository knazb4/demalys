// Демалыс: афиша Алматы
// Новый код урока пишем выше «Запуска»
console.log('script.js подключен');

// ===== Данные: события афиши =====
// На уроке 42 этот массив придет из файла data.json
const EVENTS = [];
const CATS = {
  music: 'Музыка',
  theatre: 'Театр',
  kids: 'Детям',
  sport: 'Спорт',
};

// ===== Помощники: дата и цена текстом =====
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг',
  'сен', 'окт', 'ноя', 'дек'];

// '2026-12-05' → '5 дек'
function formatDate(date) {
  const day = Number(date.slice(8, 10));
  const month = MONTHS[Number(date.slice(5, 7)) - 1];
  return `${day} ${month}`;
}

// 0 → 'Бесплатно', 5000 → '5000 ₸'
function formatPrice(price) {
  return price === 0 ? 'Бесплатно' : `${price} ₸`;
}

const statsEl = document.querySelector('#stats');
const statusEl = document.querySelector('#status');

const retryBtn = document.createElement('button');
retryBtn.textContent = 'Повторить';
retryBtn.className = 'btn';
retryBtn.type = 'button';
retryBtn.hidden = true;

statusEl.after(retryBtn);

const promoEl = document.querySelector('#promo');
const promoText = document.querySelector('#promo-text');
const chips = document.querySelectorAll('.chip');
const eventsList = document.querySelector('#events');
const eventSelect = document.querySelector('#event-select');
const searchInput = document.querySelector('#search');
const freeOnlyInput = document.querySelector('#free-only');
const hasSeatsInput = document.querySelector('#has-seats');
const sortSelect = document.querySelector('#sort');
const resetFiltersBtn = document.querySelector('#reset-filters');
const foundEl = document.querySelector('#found');
const emptyEl = document.querySelector('#empty');
const chipsBox = document.querySelector('#chips');
const favList = document.querySelector('#favs');
const favCount = document.querySelector('#fav-count');
const favEmpty = document.querySelector('#favs-empty');
const bookForm = document.querySelector('#book-form');
const submitBtn = bookForm.querySelector('button');
const formError = document.querySelector('#form-error');
const bookList = document.querySelector('#bookings');
const bookCount = document.querySelector('#book-count');
const bookEmpty = document.querySelector('#bookings-empty');
const resetBtn = document.querySelector('#reset');
const toast = document.querySelector('#toast');
const promoBtn = document.querySelector('#promo-toggle');

const state = {
  query: '',
  category: 'all',
  freeOnly: false,
  hasSeats: false,
  sort: 'date',
  favs: [],
  bookings: [],
  nextId: 1,
};

function renderStats() {
  const free = EVENTS.filter(ev => ev.price === 0).length;

  statsEl.textContent = `Событий: ${EVENTS.length} · бесплатных: ${free}`;
}

function renderChipCounts() {
  chips.forEach((chip) => {
    const count = chip.dataset.cat === 'all'
      ? EVENTS.length
      : EVENTS.filter(ev => ev.category === chip.dataset.cat).length;

    chip.querySelector('.chip-count').textContent = count;
  });
}

function showPromo(ev) {
  promoText.textContent = `${ev.title} — ${formatDate(ev.date)}, ${ev.place}`;
  promoEl.hidden = false;
  console.log('Анонс:', ev.title);
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function createCard(ev) {
  const li = make('li', 'card', '');

  const left = seatsLeft(ev);
li.classList.toggle('is-full', left === 0);

  li.dataset.id = ev.id;
  li.dataset.cat = ev.category;

  li.append(
    make('span', 'tag', CATS[ev.category]),
    make('h3', 'title', ev.title),
    make('p', 'meta', `${formatDate(ev.date)} · ${ev.time} · ${ev.place}`),
    make('p', 'price', formatPrice(ev.price)),
    make('p', 'seats', left === 0 ? 'Мест нет' : `Осталось мест: ${left}`)
  );

const isFav = state.favs.includes(ev.id);
const favBtn = make(
  'button',
  'btn-fav',
  isFav ? '♥ В избранном' : '♡ В избранное'
);

favBtn.dataset.action = 'fav';
favBtn.classList.toggle('is-fav', isFav);

const bookBtn = make('button', 'btn', 'Записаться');
bookBtn.dataset.action = 'book';
bookBtn.disabled = left === 0;

const infoBtn = make('button', 'btn-link', 'Подробнее');
infoBtn.dataset.action = 'info';

const actions = make('div', 'card-actions', '');
actions.append(favBtn, bookBtn, infoBtn);
actions.append(bookBtn);
li.append(actions);
  
return li;
}

function renderEvents() {
  const visible = getVisible();

  eventsList.replaceChildren();

  visible.forEach((ev) => {
    eventsList.append(createCard(ev));
  });

  foundEl.textContent = `Найдено: ${visible.length}`;
  emptyEl.hidden = visible.length > 0;
}

function fillSelect() {
  eventSelect.replaceChildren();

  EVENTS.forEach(ev => {
    const option = make('option', '', `${ev.title} · ${formatDate(ev.date)}`);
    option.value = ev.id;
    eventSelect.append(option);
  });

  console.log('Событий в форме:', eventSelect.options.length);
}

function getVisible() {
  const visible = EVENTS.filter((ev) => {
    const matchesQuery = ev.title.toLowerCase().includes(state.query);
    const matchesCategory =
      state.category === 'all' || ev.category === state.category;
    const matchesPrice = !state.freeOnly || ev.price === 0;
    const matchesSeats = !state.hasSeats || seatsLeft(ev) > 0;

    return matchesQuery && matchesCategory && matchesPrice && matchesSeats;
  });

  if (state.sort === 'cheap') {
    return visible.sort((a, b) => a.price - b.price);
  }

  if (state.sort === 'expensive') {
    return visible.sort((a, b) => b.price - a.price);
  }

  return visible.sort((a, b) => a.date.localeCompare(b.date));
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim().toLowerCase();

  renderEvents();
  console.log(`Поиск «${state.query}»: ${getVisible().length}`);
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  searchInput.value = '';
  state.query = '';

  renderEvents();
  console.log('Esc — Поиск очищен');
});

chipsBox.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;

  state.category = chip.dataset.cat;

  chips.forEach((item) => {
    item.classList.toggle('is-active', item === chip);
  });

  renderEvents();
});

eventsList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');

  if (btn === null) {
    return;
  }

  const id = Number(btn.closest('.card').dataset.id);
  const ev = EVENTS.find((item) => item.id === id);

  if (btn.dataset.action === 'fav') {
    toggleFav(id);
    render();
    const word = state.favs.includes(id) ? 'в избранном' : 'убрано';
    showToast(`«${ev.title}» ${word}`);
  }

  if (btn.dataset.action === 'book') {
    eventSelect.value = id;
    bookForm.elements.name.focus();
    console.log('В форме:', ev.title);
  }

  if (btn.dataset.action === 'info') {
    showInfo(ev);
  }
});

function toggleFav(id) {
  if (state.favs.includes(id)) {
    state.favs = state.favs.filter((favId) => favId !== id);
  } else {
    state.favs.push(id);
  }
}

function renderFavs() {
  favList.replaceChildren();

  state.favs.forEach((id) => {
    const ev = EVENTS.find((item) => item.id === id);
    const text = `${ev.title} · ${formatDate(ev.date)}`;
    favList.append(make('li', 'mini-item', text));
  });

  favCount.textContent = state.favs.length;
  favEmpty.hidden = state.favs.length > 0;
}

function render() {
  renderEvents();
  renderFavs();
  renderBookings();
  save();
}

function validate(name, tickets, left) {
  if (name.length < 2) {
    return 'Имя — минимум 2 буквы';
  }

  if (!Number.isInteger(tickets) || tickets < 1 || tickets > 5) {
    return 'Билетов — от 1 до 5';
  }

  if (tickets > left) {
    return `Свободных мест: ${left}`;
  }

  return '';
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const eventId = Number(bookForm.elements.eventId.value);
  const name = bookForm.elements.name.value.trim();
  const tickets = Number(bookForm.elements.tickets.value);
  const ev = EVENTS.find((item) => item.id === eventId);
  const error = validate(name, tickets, seatsLeft(ev));

  formError.textContent = error;

  if (error !== '') {
    console.log('Ошибка формы:', error);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Отправляем…';

  try {
    await sendBooking(eventId, tickets);

    state.bookings.push({
      id: state.nextId,
      eventId: eventId,
      name: name,
      tickets: tickets,
    });

    state.nextId = state.nextId + 1;
    bookForm.reset();
    bookForm.elements.name.focus();
    render();

    showToast(`Вы записаны: ${ev.title}, билетов: ${tickets}`);

  } catch (serverError) {
    formError.textContent = 'Сервер не ответил. Попробуйте еще раз';
    console.log('Ошибка записи:', serverError.message);

  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Записаться';
  }
});

function renderBookings() {
  bookList.replaceChildren();

  state.bookings.forEach((booking) => {
    const ev = EVENTS.find((item) => item.id === booking.eventId);
    const text = `${ev.title} · ${booking.name} · билетов: ${booking.tickets}`;
    const row = make('li', 'mini-item', text);

    const cancelBtn = make('button', 'btn-link', 'Отменить');
    cancelBtn.type = 'button';
    cancelBtn.dataset.id = booking.id;

    row.append(' ', cancelBtn);
    bookList.append(row);
  });

  bookCount.textContent = state.bookings.length;
  bookEmpty.hidden = state.bookings.length > 0;
}

function seatsLeft(ev) {
  let taken = 0;

  state.bookings.forEach((booking) => {
    if (booking.eventId === ev.id) {
      taken += booking.tickets;
    }
  });

  return ev.seats - taken;
}

bookList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-id]');
  if (!btn) return;

  const id = Number(btn.dataset.id);

  state.bookings = state.bookings.filter((booking) => booking.id !== id);
  render();

  showToast(`Запись отменена, осталось: ${state.bookings.length}`);
});

const STORAGE_KEY = 'demalys';

function save() {
  const data = {
    favs: state.favs,
    bookings: state.bookings,
    nextId: state.nextId,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function load() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    console.log('Сохранений нет');
    return;
  }

  try {
    const data = JSON.parse(saved);

    if (
      !data ||
      !Array.isArray(data.favs) ||
      !Array.isArray(data.bookings) ||
      !Number.isInteger(data.nextId) ||
      data.nextId < 1
    ) {
      console.log('Данные испорчены, начинаем заново');
      return;
    }

    state.favs = data.favs;
    state.bookings = data.bookings;
    state.nextId = data.nextId;

    console.log('Загрузили избранное и записи');
  } catch (error) {
    console.log('Данные испорчены, начинаем заново');
  }
}

resetBtn.addEventListener('click', () => {
  state.favs = [];
  state.bookings = [];
  state.nextId = 1;

  render();
  showToast('Избранное и записи очищены');
});

let toastId = null;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  console.log('Сообщение:', text);

  clearTimeout(toastId);

  toastId = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3000);
}

let promoIndex = 0;
let promoId = null;

function nextPromo() {
  promoIndex = (promoIndex + 1) % EVENTS.length;
  showPromo(EVENTS[promoIndex]);
}

function startPromo() {
  if (promoId !== null) return;

  promoId = setInterval(nextPromo, 4000);
  promoBtn.textContent = '⏸ Пауза';
}

function pausePromo() {
  clearInterval(promoId);
  promoId = null;
  promoBtn.textContent = '▶ Дальше';
  console.log('Анонс на паузе');
}

promoBtn.addEventListener('click', () => {
  if (promoId === null) {
    startPromo();
  } else {
    pausePromo();
  }
});

const newsForm = document.querySelector('#news-form');
const newsNote = document.querySelector('#news-note');
const NEWS_KEY = 'demalys-news';

function showSubscribed(email) {
  newsNote.textContent = `Вы подписаны: ${email}`;
  newsForm.hidden = true;
}

newsForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const email = newsForm.elements.namedItem('email').value.trim();
  const newsBtn = newsForm.querySelector('button');

  if (newsBtn.disabled) return;

  if (!email.includes('@')) {
    newsNote.textContent = 'Проверьте почту: нужен знак @';
    return;
  }

  newsNote.textContent = '';
  newsBtn.disabled = true;
  newsBtn.textContent = 'Отправляем...';

  sendNews(email)
    .then(() => {
      localStorage.setItem(NEWS_KEY, email);
      showSubscribed(email);
      showToast('Подписка оформлена');
    })
    .catch((error) => {
      newsNote.textContent = 'Не удалось оформить подписку';
      console.log('Ошибка подписки:', error.message);
    })
    .finally(() => {
      newsBtn.disabled = false;
      newsBtn.textContent = 'Подписаться';
    });
});

const savedEmail = localStorage.getItem(NEWS_KEY);

if (savedEmail !== null) {
  showSubscribed(savedEmail);
}

freeOnlyInput.addEventListener('change', () => {
  state.freeOnly = freeOnlyInput.checked;
  renderEvents();
});

hasSeatsInput.addEventListener('change', () => {
  state.hasSeats = hasSeatsInput.checked;
  renderEvents();
});

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  renderEvents();
});

resetFiltersBtn.addEventListener('click', () => {
  state.query = '';
  state.category = 'all';
  state.freeOnly = false;
  state.hasSeats = false;
  state.sort = 'date';

  searchInput.value = '';
  freeOnlyInput.checked = false;
  hasSeatsInput.checked = false;
  sortSelect.value = 'date';

  chips.forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.cat === 'all');
  });

  renderEvents();
});

function start() {
  renderStats();
  renderChipCounts();
  showPromo(EVENTS[0]);
  fillSelect();
  render();
  startPromo();
}

async function getJSON(url) {
  const response = await fetch(url);

  console.log(`${url}:`, response.status, response.ok);

  if (!response.ok) {
    throw new Error(`${url}: ошибка ${response.status}`);
  }

  return await response.json();
}

async function loadEvents() {
  statusEl.hidden = false;
  statusEl.textContent = 'Афиша загружается...';
  statusEl.classList.remove('is-error');
  retryBtn.hidden = true;

  console.log('Запрашиваем события и места');

  try {
    const [events, seats] = await Promise.all([
  getJSON('data.json'),
  getSeats()
]);

    EVENTS.length = 0;
    EVENTS.push(...events);

    EVENTS.forEach((ev) => {
      ev.seats = seats[ev.id];
    });

    console.log('События получены', events);
    console.log('Места получены', seats);

    statusEl.hidden = true;
    retryBtn.hidden = true;
    start();

  } catch (error) {
    statusEl.hidden = false;
    statusEl.textContent = error.message;
    statusEl.classList.add('is-error');
    retryBtn.hidden = false;
    console.log('Ошибка:', error.message);
  }
}

retryBtn.addEventListener('click', () => {
  retryBtn.disabled = true;

  console.log('Повторяем через 2 секунды');

  wait(2000).then(() => {
    retryBtn.disabled = false;
    loadEvents();
  });
});

console.log('1. Начало');
setTimeout(() => {
  console.log('2. Таймер');
}, 0);
Promise.resolve().then(() => {
  console.log('3. Promise');
});
console.log('4. Конец');

// ===== Шаг 9. Найдите и исправьте 5 ошибок =====
const refreshBtn = document.querySelector('#refresh');

refreshBtn.addEventListener('click', async () => {
  refreshBtn.disabled = true;

  try {
    const seats = await getSeats();

    EVENTS.forEach((ev) => {
      ev.seats = seats[ev.id];
    });

    renderEvents();
    showToast('Свободные места обновлены');

  } catch (error) {
    showToast('Не удалось обновить места');
    console.log('Ошибка:', error.message);

  } finally {
    refreshBtn.disabled = false;
  }
});

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function loadData() {
  const response = await fetch('data.json');
  console.log('Ответ:', response);
  console.log('Статус:', response.status);

  const data = await response.json();
  console.log('Данные из файла:', data);
}

// ===== Подробнее о событии =====
const infoPanel = document.querySelector('#info');
const infoTitle = document.querySelector('#info-title');
const infoText = document.querySelector('#info-text');
const infoMeta = document.querySelector('#info-meta');

async function showInfo(ev) {
  infoPanel.hidden = false;
  infoTitle.textContent = ev.title;
  infoText.textContent = 'Загрузка описания...';
  infoMeta.textContent = '';

  try {
    const info = await getJSON(`events/${ev.id}.json`);

    infoText.textContent = info.about;
    infoMeta.textContent = `${info.duration} · ${info.age}`;

  } catch (error) {
    infoText.textContent = 'Не удалось загрузить описание';
    console.log('Ошибка:', error.message);
  }
}

// ===== Запуск =====
load();
loadEvents();