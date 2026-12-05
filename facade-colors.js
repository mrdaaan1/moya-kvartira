"use strict";

const assetRoot = "assets/facade-colors/";
const films = [
  ["03", "Кашемир софт тач", "96168", "Приглушённый серо-бежевый с ровной матовой поверхностью."],
  ["02", "Бежевый арт", "625716-24", "Тёплый серо-бежевый с мелким рельефом под штукатурку."],
  ["01", "Белый арт", "625719-24", "Почти белый с мелким рельефом."],
  ["04", "Руббер камея", "RUB 14", "Светлый нейтральный оттенок с гладкой матовой поверхностью."],
  ["05", "Сливочный мокко софт", "423", "Тёплый сливочно-бежевый."],
  ["06", "Веллюто Латте", "479-2", "Мягкий цвет латте с тонким зерном."],
  ["07", "Кремовая мягкая шагрень", "6898", "Светлый кремовый с мелкой зернистостью."],
];
const palette = [
  ["drumstick", "Приглушённый тауп", "Chicken Drumstick", "#b7a696", "Мягкий контраст с белым верхом. Самый нейтральный из пяти."],
  ["sirocco", "Сирокко", "15-1317 TCX", "#c29d83", "Песочно-бежевый с тёплым розоватым подтоном."],
  ["stock", "Кофейный тауп", "Chicken Stock", "#856e60", "Серо-коричневый оттенок, который связывает тёмную духовку с серым холодильником."],
  ["mousse", "Кофейный мусс", "17-1230 TCX", "#a57865", "Приглушённый розово-коричневый для более заметного тёплого акцента."],
  ["chestnut", "Каштановый", "Chestnut", "#8d6949", "Насыщенный тёплый коричневый с выраженным контрастом."],
];
const sketches = [
  ["01-greige", "Тёплый грейдж", "Мягкий сатин"],
  ["02-olive", "Серо-оливковый", "Поверхность под замшу"],
  ["03-stone", "Тёплый тауп", "Мелкая фактура под камень"],
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function photo(src, name, label) {
  const figure = element("figure");
  const link = element("a");
  link.href = src;
  const image = element("img");
  image.src = src;
  image.alt = name + " · " + label;
  image.loading = "lazy";
  image.decoding = "async";
  link.setAttribute("aria-label", "Увеличить: " + image.alt);
  link.append(image);
  figure.append(link, element("figcaption", label));
  return figure;
}

function photoPair(name, views) {
  const pair = element("div", "", "color-pair");
  for (const [source, label] of views) pair.append(photo(source, name, label));
  return pair;
}

function kitchenPair(name, views) {
  return photoPair(name, [[views.front, "Прямо"], [views.side, "Сбоку"]]);
}

function renderedPair(name, prefix) {
  return kitchenPair(name, {
    front: assetRoot + prefix + "-front.webp",
    side: assetRoot + prefix + "-side.webp",
  });
}

function disclosure(label, content) {
  const container = element("details");
  container.append(element("summary", label), content);
  return container;
}

function card(name, metadata, description, pair, { note, swatch } = {}) {
  const article = element("article", "", "color-card");
  const heading = element("h3", name);
  if (note) heading.append(element("small", note));
  article.append(heading);
  const meta = element("div", "", "color-meta");
  if (swatch) {
    const chip = element("span", "", "color-chip");
    chip.style.backgroundColor = swatch;
    chip.setAttribute("aria-hidden", "true");
    meta.append(chip);
  }
  meta.append(document.createTextNode(metadata));
  article.append(meta);
  if (description) article.append(element("p", description));
  article.append(pair);
  return article;
}

function add(section, article) {
  document.querySelector("#" + section + " .color-grid").append(article);
}

films.forEach(([id, name, code, description], index) => {
  const article = card(name, "Код плёнки " + code, description, renderedPair(name, "film-" + id));
  article.append(disclosure("Посмотреть образец", photoPair(name, [
    [assetRoot + "film-" + id + "-sample.webp", "Фото образца"],
    [assetRoot + "film-" + id + "-catalog.webp", "Каталожное изображение"],
  ])));
  add(index < 2 ? "favorites" : "light", article);
});

for (const sample of window.EXTRA_FACADE_SAMPLES) {
  const { name, meta, desc, note, views, references, photosOnly } = sample;
  const article = card(name, meta, desc, kitchenPair(name, { front: views[0], side: views[1] }), { note });
  article.append(disclosure("Посмотреть образец", photoPair(name, [
    [references[0], "Фото образца"],
    [references[1], photosOnly ? "Второе фото образца" : "Каталожное изображение"],
  ])));
  add("new-samples", article);
}

for (const [id, name, reference, swatch, description] of palette) {
  add("contrast", card(name, "Ориентир из палитры · " + reference, description, renderedPair(name, id), {
    note: "Точный код плёнки ПВХ пока не найден",
    swatch,
  }));
}

for (const [id, name, finish] of sketches) {
  add("sketches", card(name, finish, "", renderedPair(name, "sketch-" + id), {
    note: "Эскиз · точный код плёнки ПВХ пока не найден",
  }));
}

const { baseline, materials } = window.FACADE_DATA;
document.querySelector("#original-pair").append(kitchenPair("Кухня сейчас", baseline));
for (const material of materials) {
  const { name, code, renders, sample, texture, assessment } = material;
  const article = card(name, "Код плёнки " + code, assessment, kitchenPair(name + " · горизонтальный рисунок", renders.horizontal));
  const pair = article.querySelector(".color-pair");
  pair.before(element("p", "Горизонтальный рисунок", "color-meta"));
  article.append(disclosure("Вертикальный рисунок", kitchenPair(name + " · вертикальный рисунок", renders.vertical)));
  const samples = [[sample, "Фото образца"]];
  if (texture) samples.push([texture, "Полный рисунок"]);
  article.append(disclosure("Посмотреть образец", photoPair(name, samples)));
  add("wood", article);
}

const viewer = document.querySelector("#color-viewer");
document.querySelector(".color-main").addEventListener("click", event => {
  const link = event.target.closest(".color-pair a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
  event.preventDefault();
  const caption = link.querySelector("img").alt;
  const image = viewer.querySelector("img");
  image.src = link.href;
  image.alt = caption;
  viewer.querySelector("p").textContent = caption;
  viewer.showModal();
});
