const operationSelect = document.getElementById("operation");
const arg1Input = document.getElementById("arg1");
const arg2Input = document.getElementById("arg2");
const message = document.getElementById("message");
const result = document.getElementById("result");
const calculateButton = document.getElementById("calculate");
const operationMeta = document.getElementById("operation-meta");
const arg2Wrap = document.getElementById("arg2-wrap");

// Здесь храним операции, которые пришли с сервера.
let operations = [];

function validateNumberField(input, label) {
  // Проверяем, что поле не пустое и в нем число.
  const value = input.value.trim();
  if (value === "" || Number.isNaN(Number(value))) {
    input.classList.add("input-error");
    message.textContent = `Введите корректное число в поле "${label}"`;
    message.classList.add("error");
    return false;
  }
  input.classList.remove("input-error");
  return true;
}

async function loadOperations() {
  // Загружаем список операций из API.
  const response = await fetch("/api/operations");
  const data = await response.json();
  operations = data;

  // Пересобираем выпадающий список операций.
  operationSelect.innerHTML = "";
  for (const operation of operations) {
    const option = document.createElement("option");
    option.value = operation.id;
    option.textContent = operation.name;
    option.dataset.arity = String(operation.arity);
    operationSelect.appendChild(option);
  }

  updateFieldsByOperation();
}

function updateFieldsByOperation() {
  // Находим текущую выбранную операцию.
  const selected = operations.find((item) => item.id === operationSelect.value);
  const arity = selected ? selected.arity : 2;

  if (selected) {
    operationMeta.textContent = `Описание: ${selected.description || "нет"}`;
  } else {
    operationMeta.textContent = "";
  }

  // Для унарной операции скрываем второе поле ввода.
  arg2Input.disabled = arity === 1;
  if (arity === 1) {
    arg2Wrap.style.display = "none";
    arg2Input.value = "";
    arg2Input.placeholder = "Не требуется";
  } else {
    arg2Wrap.style.display = "block";
    arg2Input.placeholder = "Например, 5";
  }
}

operationSelect.addEventListener("change", updateFieldsByOperation);

calculateButton.addEventListener("click", async () => {
  // Перед новым вычислением очищаем прошлые сообщения и подсветки.
  message.textContent = "";
  message.classList.remove("error");
  result.textContent = "";
  arg1Input.classList.remove("input-error");
  arg2Input.classList.remove("input-error");

  // Берем выбранную операцию из списка.
  const selected = operations.find((item) => item.id === operationSelect.value);
  if (!selected) {
    message.textContent = "Выберите операцию";
    message.classList.add("error");
    return;
  }

  // Формируем аргументы с учетом количества параметров у операции.
  const args = [arg1Input.value];
  if (selected.arity === 2) {
    args.push(arg2Input.value);
  }

  // Проверяем введенные данные на клиенте до отправки на сервер.
  if (!validateNumberField(arg1Input, "Число 1")) {
    return;
  }

  if (selected.arity === 2) {
    if (!validateNumberField(arg2Input, "Число 2")) {
      return;
    }
  }

  // Отправляем запрос на вычисление.
  const response = await fetch("/api/calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      operation: selected.id,
      args
    })
  });

  // Показываем ошибку или успешный результат.
  const data = await response.json();
  if (!response.ok) {
    message.textContent = data.error || "Ошибка выполнения операции";
    message.classList.add("error");
    return;
  }

  message.textContent = data.message;
  result.textContent = `Результат: ${data.result}`;
});

loadOperations().catch(() => {
  // Если сервер недоступен, показываем сообщение пользователю.
  message.textContent = "Не удалось загрузить список операций";
  message.classList.add("error");
});

arg1Input.addEventListener("input", () => {
  // Если пользователь исправляет поле, повторяем проверку сразу.
  if (arg1Input.classList.contains("input-error")) {
    validateNumberField(arg1Input, "Число 1");
  }
});

arg2Input.addEventListener("input", () => {
  // То же самое для второго аргумента.
  if (arg2Input.classList.contains("input-error")) {
    validateNumberField(arg2Input, "Число 2");
  }
});
