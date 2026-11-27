// server.js — сервер-заглушка «Демалыса»
// Как настоящий сервер, отвечает не сразу и иногда с ошибкой.
// Каждая функция-запрос возвращает Promise.
// Код ниже не меняем — только настройки SERVER

// ===== Настройки: можно менять =====
const SERVER = {
  delay: 1500, // ответ через 1,5 секунды
  // поломка на один раз: '' — все работает,
  // 'events' — афиша, 'seats' — места,
  // 'booking' — запись, 'news' — подписка
  fail: 'news',
};

// ===== Данные на сервере =====
const SERVER_EVENTS = [
  { id: 1, title: 'Зимний джаз', category: 'music',
    date: '2026-12-05', time: '19:00', place: 'Казахская филармония',
    price: 5000, seats: 120 },
  { id: 2, title: 'Абай', category: 'theatre',
    date: '2026-12-06', time: '18:30', place: 'Театр имени Ауэзова',
    price: 4000, seats: 80 },
  { id: 3, title: 'Вечер на катке', category: 'sport',
    date: '2026-12-07', time: '20:00', place: 'Медеу',
    price: 3000, seats: 200 },
  { id: 4, title: 'Алдар Көсе', category: 'kids',
    date: '2026-12-12', time: '11:00', place: 'Театр кукол',
    price: 2000, seats: 60 },
  { id: 5, title: 'Открытая репетиция', category: 'music',
    date: '2026-12-13', time: '15:00', place: 'Казахконцерт',
    price: 0, seats: 50 },
  { id: 6, title: 'Лыжи для новичков', category: 'sport',
    date: '2026-12-14', time: '10:00', place: 'Шымбулак',
    price: 0, seats: 12 },
  { id: 7, title: 'Новогодняя елка', category: 'kids',
    date: '2026-12-20', time: '12:00', place: 'Центральный парк',
    price: 0, seats: 300 },
  { id: 8, title: 'Вечер импровизации', category: 'theatre',
    date: '2026-12-26', time: '20:00', place: 'Театр «Артишок»',
    price: 3500, seats: 4 },
];

// свободные места сейчас: id → сколько мест
const SERVER_SEATS = {
  1: 37, 2: 12, 3: 154, 4: 9, 5: 50, 6: 0, 7: 263, 8: 2,
};

// ===== Ответ сервера: Promise =====
// reply: через SERVER.delay мс — resolve(данные)
// или reject(ошибка), если включена поломка name
function reply(name, data) {
  // по сети данные идут текстом — JSON, как на уроке 38
  const text = JSON.stringify(data);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (SERVER.fail === name) {
        SERVER.fail = '';
        reject(new Error(`Сервер не ответил: ${name}`));
        return;
      }
      resolve(JSON.parse(text));
    }, SERVER.delay);
  });
}

// ===== Запросы: их вызывает script.js =====
// getEvents(): Promise со списком событий
function getEvents() {
  return reply('events', SERVER_EVENTS);
}

// getSeats(): Promise со свободными местами { id: мест }.
// Билеты покупают и другие: после каждого запроса
// на «Зимний джаз» становится на 3 места меньше
function getSeats() {
  const answer = reply('seats', SERVER_SEATS);
  SERVER_SEATS[1] = Math.max(0, SERVER_SEATS[1] - 3);
  return answer;
}

// sendBooking(eventId, tickets): Promise «запись принята»
function sendBooking(eventId, tickets) {
  return reply('booking', { eventId: eventId, tickets: tickets });
}

// sendNews(email): Promise «подписка оформлена»
function sendNews(email) {
  return reply('news', { email: email });
}
