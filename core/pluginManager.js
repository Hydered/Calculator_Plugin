const fs = require("fs");
const path = require("path");

// Папка, где лежат все плагины калькулятора.
const pluginsDir = path.join(__dirname, "..", "plugins");

function loadPlugins() {
  // Если папки с плагинами нет, просто возвращаем пустой список.
  if (!fs.existsSync(pluginsDir)) {
    return [];
  }

  // Берем только файлы вида plugin-*.js, чтобы не подхватывать лишнее.
  const pluginFiles = fs
    .readdirSync(pluginsDir)
    .filter((file) => file.startsWith("plugin-") && file.endsWith(".js"));

  const plugins = [];
  for (const file of pluginFiles) {
    const fullPath = path.join(pluginsDir, file);
    // Сбрасываем кеш require, чтобы новые плагины подхватывались без перезапуска.
    delete require.cache[require.resolve(fullPath)];
    const plugin = require(fullPath);
    // Проверяем, что структура плагина корректная.
    validatePlugin(plugin, file);
    plugins.push(plugin);
  }

  return plugins;
}

function validatePlugin(plugin, fileName) {
  if (!plugin || typeof plugin !== "object") {
    throw new Error(`Плагин ${fileName} имеет неверный формат`);
  }
  if (!plugin.id || !plugin.name || !Array.isArray(plugin.operations)) {
    throw new Error(`Плагин ${fileName} не соответствует интерфейсу`);
  }
  for (const operation of plugin.operations) {
    if (!operation.id || !operation.name || typeof operation.execute !== "function") {
      throw new Error(`Плагин ${fileName} содержит некорректную операцию`);
    }
  }
}

function getOperations() {
  // Собираем единый список операций из всех найденных плагинов.
  const plugins = loadPlugins();
  return plugins.flatMap((plugin) =>
    plugin.operations.map((operation) => ({
      id: operation.id,
      name: operation.name,
      arity: Number(operation.arity || 2),
      description: operation.description || "",
      plugin: plugin.name
    }))
  );
}

function executeOperation(operationId, args) {
  // Каждый раз заново читаем плагины, чтобы изменения применялись сразу.
  const plugins = loadPlugins();
  const allOperations = plugins.flatMap((plugin) =>
    plugin.operations.map((operation) => ({ ...operation, pluginName: plugin.name }))
  );
  // Ищем нужную операцию по id, который пришел с клиента.
  const plugin = allOperations.find((item) => item.id === operationId);

  if (!plugin) {
    throw new Error("Выбранная операция недоступна: плагин не найден");
  }

  const arity = Number(plugin.arity || 2);
  // Проверяем, что передали нужное количество аргументов.
  if (args.length < arity) {
    throw new Error(`Для операции "${plugin.name}" нужно аргументов: ${arity}`);
  }

  // Преобразуем аргументы в числа и валидируем.
  const numericArgs = args.slice(0, arity).map((value) => Number(value));
  if (numericArgs.some((value) => Number.isNaN(value))) {
    throw new Error("Все аргументы должны быть числами");
  }

  // Запускаем код операции из выбранного плагина.
  return plugin.execute(numericArgs);
}

module.exports = {
  getOperations,
  executeOperation
};
