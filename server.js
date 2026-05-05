const express = require("express");
const path = require("path");
const { getOperations, executeOperation } = require("./core/pluginManager");

const app = express();
const PORT = 5000;

// Позволяем серверу принимать JSON в теле запроса.
app.use(express.json());
// Раздаем статические файлы интерфейса из папки public.
app.use("/public", express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => {
  // Главная страница калькулятора.
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/operations", (_req, res) => {
  // Отдаем список операций, собранный из всех плагинов.
  const operations = getOperations();
  res.json(operations);
});

app.post("/api/calculate", (req, res) => {
  // Получаем выбранную операцию и аргументы от клиента.
  const operation = String(req.body.operation || "").trim();
  const args = Array.isArray(req.body.args) ? req.body.args : [];

  try {
    // Выполняем операцию через ядро.
    const result = executeOperation(operation, args);
    res.json({ message: "Операция выполнена успешно", result });
  } catch (error) {
    // Любую ошибку отдаём клиенту в понятном виде.
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Калькулятор запущен: http://127.0.0.1:${PORT}`);
});
