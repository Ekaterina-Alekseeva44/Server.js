const btnDeleteAll = document.getElementById("btn-deleteAll");

async function addFilm(film) {
  await fetch("https://sb-film.skillbox.cc/films", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      email: "Caterinazh@mail.ru",
    },
    body: JSON.stringify(film),
  });
}

async function getFilms() {
  const search = createSearchStr(filterForm);

  console.log("search = ", search); // проверка строки поиска

  // получаем фильмы с учетом фильтра
  const filmsResponse = await fetch(
    "https://sb-film.skillbox.cc/films" + search,
    {
      headers: {
        email: "Caterinazh@mail.ru",
      },
    }
  );

  return filmsResponse.json();
}

function renderTable(data) {
  const filmTableBody = document.getElementById("film-tbody");

  // Clear table body first
  filmTableBody.innerHTML = "";

  // Then add new rows
  data.forEach((film, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${film.title}</td>
      <td>${film.genre}</td>
      <td>${film.releaseYear}</td>
      <td>${film.isWatched ? "Да" : "Нет"}</td>
    `;

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Удалить';
    btnDelete.className = 'btn';
    btnDelete.addEventListener('click', () => {
      deleteFilmById(film.id); // функция для удаления фильма по id
    });
    const buttonsCell = document.createElement('td');
    buttonsCell.appendChild(btnDelete);
    row.appendChild(buttonsCell);
    filmTableBody.appendChild(row);
  });
}

btnDeleteAll.addEventListener('click', (e) => {
  e.preventDefault();
  deleteFilmsALL();
})

async function deleteFilmById(id) {
  await fetch(`https://sb-film.skillbox.cc/films/${id}`, {
    method: 'DELETE',
    headers: {
      email: "Caterinazh@mail.ru",
    },
  }
  );
  showFilms();
}

async function deleteFilmsALL() {
  await fetch(`https://sb-film.skillbox.cc/films`, {
    method: 'DELETE',
    headers: {
      email: "Caterinazh@mail.ru",
    },
  }
  );
  showFilms();
}


// Есть особенность. Если не установлен checkbox, его не будет в результате. 
function formToObject(form) {
  return Object.fromEntries(new FormData(form));
}

// Здесь будем делать search строчку по полям формы
// Самый простой вариант - использовать класс FormData и делать из него объект
function createSearchStr(form) {
  const formData = formToObject(form); // Создает объект из элементов формы

  // https://www.w3docs.com/snippets/javascript/how-to-encode-javascript-object-to-query-string.html
  const searchParams = new URLSearchParams(); // специльный объект для создания поисковых строк

  for (let key in formData) {
    // пустой элемент
    if (!formData[key].length) continue;

    searchParams.append(key, formData[key]); // добавляем элемент в поисковую строку
  }

  const res = searchParams.toString();

  return res.length ? `?${res}` : "";
}

async function showFilms() {
  const films = await getFilms();
  console.log(films);

  renderTable(films);
}

// получаем форму фильтров
const filterForm = document.forms["form-filter"];
// получаем форму фильма
const filmForm = document.forms["film-form"];

// Вешаем обработчики для полей формы фильтров
for (let i = 0; i < filterForm.length; ++i) {
  const elem = filterForm.elements[i];

  if (elem.localName === "input") elem.addEventListener("input", showFilms);

  if (elem.localName === "select") elem.addEventListener("change", showFilms);
}

const valid = new JustValidate("#film-form", {
  validateBeforeSubmitting: true,
}); // Проверка на валидацию

valid
  .addField(document.querySelector("#title"), [
    { rule: "required", errorMessage: "Введите название" },
  ])
  .addField(document.querySelector("#genre"), [
    { rule: "required", errorMessage: "Введите жанр" },
  ])
  .addField(document.querySelector("#releaseYear"), [
    { rule: "required", errorMessage: "Введите год" },
    { rule: "number", errorMessage: "Значение должно быть числом" },
    { rule: "minLength", value: 4, errorMessage: "Введите корректно год" },
  ]);

valid.onSuccess(async (e) => {
  const formData = formToObject(filmForm);

  // Нужно всегда отправлять isWatched (даже если не установили)
  if (!("isWatched" in formData))
    formData["isWatched"] = "false"

  await addFilm(formData);
  filterForm.reset();
  filmForm.reset();
  showFilms();

});


showFilms();




