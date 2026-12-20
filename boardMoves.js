const findColumnIndex = (columns, columnId) =>
  columns.findIndex((column) => column.id === columnId);

export function reorderColumns(columns, fromColumnId, toColumnId) {
  const from = findColumnIndex(columns, fromColumnId);
  const to = findColumnIndex(columns, toColumnId);
  if (from === -1 || to === -1 || from === to) return columns;

  const next = [...columns];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function moveCard(
  columns,
  { fromColumnId, toColumnId, cardId, overId, overType },
) {
  const from = findColumnIndex(columns, fromColumnId);
  const to = findColumnIndex(columns, toColumnId);
  if (from === -1 || to === -1) return columns;

  const source = columns[from];
  const cardIndex = source.tasks.findIndex((task) => task.id === cardId);
  if (cardIndex === -1) return columns;

  if (from === to) {
    const toIndex =
      overType === "card"
        ? source.tasks.findIndex((task) => task.id === overId)
        : source.tasks.length - 1;
    if (toIndex === -1 || toIndex === cardIndex) return columns;

    const tasks = [...source.tasks];
    const [moved] = tasks.splice(cardIndex, 1);
    tasks.splice(toIndex, 0, moved);
    const next = [...columns];
    next[from] = { ...source, tasks };
    return next;
  }

  const destination = columns[to];
  const insertAt =
    overType === "card"
      ? destination.tasks.findIndex((task) => task.id === overId)
      : destination.tasks.length;
  const targetIndex = insertAt === -1 ? destination.tasks.length : insertAt;

  const moved = source.tasks[cardIndex];
  const next = [...columns];
  next[from] = {
    ...source,
    tasks: source.tasks.filter((task) => task.id !== cardId),
  };
  const destinationTasks = [...destination.tasks];
  destinationTasks.splice(targetIndex, 0, moved);
  next[to] = { ...destination, tasks: destinationTasks };
  return next;
}
