# Демалыс — афиша Алматы

Учебный проект модуля «DOM, формы и асинхронность». Начат на уроке 40, дальше — уроки 41–44.

## Файлы

| Файл | Что внутри | На уроках |
|---|---|---|
| index.html | разметка: 7 зон с номерами в комментариях, у элементов для JavaScript — id | не меняем |
| style.css | стили: переменные в :root, разделы в порядке зон, классы-состояния is-… | не меняем |
| script.js | данные EVENTS и CATS, помощники, наш код и «Запуск» в конце | пишем |
| images/ | logo.svg — значок, hero.jpg — фон шапки | не меняем |

## Зоны страницы

| № | Зона | HTML | id для JavaScript |
|---|---|---|---|
| 1 | Шапка | header.header | #stats |
| 2 | Анонс | section.promo | #promo, #promo-text, #promo-toggle |
| 3 | Фильтры | div.filters | #search, #chips, #free-only, #sort |
| 4 | Карточки | ul.cards | #events, #found, #empty, #status |
| 5 | Колонка | aside.sidebar | #favs, #book-form, #bookings |
| 6 | Подвал | footer.footer | #news-form, #news-note |
| 7 | Сообщение | p.toast | #toast |

## Договоренности

- class — для CSS: как выглядит (.card, .chip, .panel).
- id — для JavaScript: найти один элемент (#events, #stats, #book-form).
- data-* — данные для JavaScript: data-id, data-cat, data-action.
- is-… — класс-состояние, его ставит JavaScript: is-active, is-fav, is-full, is-visible.
- hidden — атрибут: элемент спрятан, пока не нужен.
- В script.js элементы находим один раз в разделе «Элементы страницы», все, что меняется, — в state, страницу рисует render().

## Что дальше

- Урок 41. Promise: загрузка с задержкой: «Загрузка…» в #status, потом карточки.
- Урок 42. async/await и fetch: EVENTS — из файла data.json.
- Урок 43. REST API: запись уходит на сервер: POST и статусы.
- Урок 44. Итоговое повторение: страница целиком, ошибки загрузки.
