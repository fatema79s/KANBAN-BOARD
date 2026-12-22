import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { useContext, useMemo, useState } from "react";
import { produce } from "immer";
import Column from "./Column";
import { DataContext } from "@/DataContext";
import { moveCard, reorderColumns } from "@/utils/boardMoves";

const columnSortableId = (columnId) => `column:${columnId}`;

const Workspace = () => {
  const { data, setData, selectedBoardIndex } = useContext(DataContext);
  const board = data?.[selectedBoardIndex];
  const columns = useMemo(
    () => data?.[selectedBoardIndex]?.columns || [],
    [data, selectedBoardIndex],
  );
  const [activeTask, setActiveTask] = useState(null);
  const [activeColumn, setActiveColumn] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const columnIds = useMemo(
    () => columns.map((column) => columnSortableId(column.id)),
    [columns],
  );

  const addNewColumnHandler = () => {
    if (!data[selectedBoardIndex]) return;
    setData((prev) =>
      produce(prev, (draft) => {
        draft[selectedBoardIndex].columns.push({
          id: Date.now(),
          title: `New Column ${draft[selectedBoardIndex].columns.length}`,
          tasks: [],
        });
      }),
    );
  };

  const onDragStart = ({ active }) => {
    const activeData = active.data.current;
    if (activeData?.type === "card") {
      const column = columns.find((item) => item.id === activeData.columnId);
      setActiveTask(column?.tasks.find((task) => task.id === active.id) || null);
    }
    if (activeData?.type === "column") {
      setActiveColumn(columns.find((item) => item.id === activeData.columnId));
    }
  };

  const onDragCancel = () => {
    setActiveTask(null);
    setActiveColumn(null);
  };

  const onDragEnd = ({ active, over }) => {
    setActiveTask(null);
    setActiveColumn(null);

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;
    if (!activeData || !overData) return;

    if (activeData.type === "column") {
      setData((prev) =>
        produce(prev, (draft) => {
          draft[selectedBoardIndex].columns = reorderColumns(
            draft[selectedBoardIndex].columns,
            activeData.columnId,
            overData.columnId,
          );
        }),
      );
      return;
    }

    if (activeData.type !== "card") return;

    setData((prev) =>
      produce(prev, (draft) => {
        draft[selectedBoardIndex].columns = moveCard(
          draft[selectedBoardIndex].columns,
          {
            fromColumnId: activeData.columnId,
            toColumnId: overData.columnId,
            cardId: active.id,
            overId: over.id,
            overType: overData.type,
          },
        );
      }),
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="flex h-[calc(100vh-97px)] flex-1 gap-6 overflow-auto bg-light-grey p-6">
        {!board ? (
          <div className="text-heading-l flex h-full w-full items-center justify-center p-3 text-center text-red">
            Create a board first!
          </div>
        ) : (
          <>
            {columns.length === 0 ? (
              <div className="text-heading-l flex h-40 w-72 shrink-0 items-center justify-center rounded-md bg-lines-light/60 p-3 text-center text-medium-grey">
                This board is empty. Add a column to get started.
              </div>
            ) : (
              <SortableContext
                items={columnIds}
                strategy={horizontalListSortingStrategy}
              >
                {columns.map((item) => (
                  <Column
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    tasks={item.tasks}
                  />
                ))}
              </SortableContext>
            )}

            <button
              className="text-heading-l w-72 shrink-0 self-start rounded-md bg-lines-light p-3 text-medium-grey"
              onClick={addNewColumnHandler}
            >
              + New Column
            </button>
          </>
        )}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="text-heading-m min-h-16 rounded-lg bg-white px-4 py-3 shadow-sm">
            {activeTask.title}
          </div>
        ) : null}
        {activeColumn ? (
          <div className="text-heading-s w-72 rounded-lg bg-lines-light px-2 py-4 shadow">
            {activeColumn.title} ({activeColumn.tasks.length})
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default Workspace;
