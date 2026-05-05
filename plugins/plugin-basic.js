module.exports = {
  // Уникальный id плагина.
  id: "basic",
  // Название плагина для интерфейса.
  name: "Базовые операции (+, -, *, /)",
  operations: [
    {
      // id операции, по нему ядро вызывает нужную функцию.
      id: "add",
      name: "Сложение",
      arity: 2,
      description: "Складывает первое и второе число",
      execute([a, b]) {
        // Возвращаем сумму двух чисел.
        return a + b;
      }
    },
    {
      id: "subtract",
      name: "Вычитание",
      arity: 2,
      description: "Вычитает второе число из первого",
      execute([a, b]) {
        // Возвращаем разность.
        return a - b;
      }
    },
    {
      id: "multiply",
      name: "Умножение",
      arity: 2,
      description: "Умножает первое число на второе",
      execute([a, b]) {
        // Возвращаем произведение.
        return a * b;
      }
    },
    {
      id: "divide",
      name: "Деление",
      arity: 2,
      description: "Делит первое число на второе",
      execute([a, b]) {
        // Защита от деления на ноль.
        if (b === 0) {
          throw new Error("Деление на ноль запрещено");
        }
        // Возвращаем частное.
        return a / b;
      }
    }
  ]
};
