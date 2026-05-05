const test = require("node:test");
const assert = require("node:assert/strict");

const { getOperations, executeOperation } = require("../core/pluginManager");

test("ядро автоматически загружает операции из plugin-* файлов", () => {
  const operations = getOperations();
  const operationIds = operations.map((operation) => operation.id);

  assert.ok(operationIds.includes("add"));
  assert.ok(operationIds.includes("subtract"));
  assert.ok(operationIds.includes("multiply"));
  assert.ok(operationIds.includes("divide"));
  assert.ok(operationIds.includes("square"));
  assert.ok(operationIds.includes("sqrt"));
});

test("базовые операции работают корректно", () => {
  assert.equal(executeOperation("add", [2, 3]), 5);
  assert.equal(executeOperation("subtract", [9, 4]), 5);
  assert.equal(executeOperation("multiply", [6, 7]), 42);
  assert.equal(executeOperation("divide", [20, 4]), 5);
});

test("дополнительные операции работают корректно", () => {
  assert.equal(executeOperation("square", [9]), 81);
  assert.equal(executeOperation("sqrt", [81]), 9);
});

test("ядро возвращает ошибку при отсутствии операции/плагина", () => {
  assert.throws(
    () => executeOperation("missing-operation", [1, 2]),
    /плагин не найден/i
  );
});

test("ядро валидирует некорректные аргументы и доменные ошибки", () => {
  assert.throws(() => executeOperation("add", ["abc", 2]), /числами/i);
  assert.throws(() => executeOperation("divide", [10, 0]), /ноль/i);
  assert.throws(() => executeOperation("sqrt", [-4]), /отрицательного/i);
});
