import test from "node:test";
import assert from "node:assert/strict";
import { moveCard, reorderColumns } from "./boardMoves.js";

const makeColumns = () => [
  {
    id: 1,
    title: "TODO",
    tasks: [
      { id: 1, title: "a" },
      { id: 2, title: "b" },
    ],
  },
  {
    id: 2,
    title: "DONE",
    tasks: [{ id: 3, title: "c" }],
  },
  { id: 3, title: "EMPTY", tasks: [] },
];

const titles = (columns) =>
  columns.map((column) => column.tasks.map((task) => task.title));

test("moveCard reorders a card inside its own column", () => {
  const columns = makeColumns();
  const next = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 1,
    cardId: 2,
    overId: 1,
    overType: "card",
  });
  assert.deepEqual(titles(next)[0], ["b", "a"]);
});

test("moveCard moves a card to the top of another column", () => {
  const columns = makeColumns();
  const next = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 2,
    cardId: 1,
    overId: 3,
    overType: "card",
  });
  assert.deepEqual(titles(next)[0], ["b"]);
  assert.deepEqual(titles(next)[1], ["a", "c"]);
});

test("moveCard appends a card when it is dropped on a column", () => {
  const columns = makeColumns();
  const next = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 2,
    cardId: 1,
    overId: "columnArea:2",
    overType: "columnArea",
  });
  assert.deepEqual(titles(next)[1], ["c", "a"]);
});

test("moveCard moves a card into an empty column", () => {
  const columns = makeColumns();
  const next = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 3,
    cardId: 2,
    overId: "columnArea:3",
    overType: "columnArea",
  });
  assert.deepEqual(titles(next)[0], ["a"]);
  assert.deepEqual(titles(next)[2], ["b"]);
});

test("moveCard leaves the columns untouched for an unknown card or column", () => {
  const columns = makeColumns();
  const unknownCard = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 2,
    cardId: 99,
    overId: 3,
    overType: "card",
  });
  const unknownColumn = moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 99,
    cardId: 1,
    overId: 3,
    overType: "card",
  });
  assert.equal(unknownCard, columns);
  assert.equal(unknownColumn, columns);
});

test("moveCard does not mutate the columns it is given", () => {
  const columns = makeColumns();
  const snapshot = JSON.stringify(columns);
  moveCard(columns, {
    fromColumnId: 1,
    toColumnId: 2,
    cardId: 1,
    overId: 3,
    overType: "card",
  });
  assert.equal(JSON.stringify(columns), snapshot);
});

test("reorderColumns moves a column to the target position", () => {
  const columns = makeColumns();
  const next = reorderColumns(columns, 3, 1);
  assert.deepEqual(
    next.map((column) => column.title),
    ["EMPTY", "TODO", "DONE"],
  );
});

test("reorderColumns is a no-op for the same or an unknown column", () => {
  const columns = makeColumns();
  assert.equal(reorderColumns(columns, 1, 1), columns);
  assert.equal(reorderColumns(columns, 1, 99), columns);
});
