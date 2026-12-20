import { useContext } from "react";
import { produce } from "immer";
import { useDroppable } from "@dnd-kit/core";
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Card from "./Card";
import { DataContext } from "@/DataContext";

const Column = ({ id, title, tasks = [] }) => {
  const { selectedBoardIndex, setData } = useContext(DataContext);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `column:${id}`,
    data: { type: "column", columnId: id },
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `columnArea:${id}`,
    data: { type: "columnArea", columnId: id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const taskIds = tasks.map((task) => task.id);

  const addNewTaskHandler = () => {
    setData((prev) =>
      produce(prev, (draft) => {
        const column = draft[selectedBoardIndex].columns.find(
          (item) => item.id === id,
        );
        if (column) {
          column.tasks = column.tasks ?? [];
          column.tasks.push({ id: Date.now(), title: "New Task" });
        }
      }),
    );
  };

  const onDeleteHandler = () => {
    if (!window.confirm(`Are you sure you want to delete this "${title}"?`)) {
      return;
    }
    setData((prev) =>
      produce(prev, (draft) => {
        draft[selectedBoardIndex].columns = draft[
          selectedBoardIndex
        ].columns.filter((column) => column.id !== id);
      }),
    );
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex w-72 shrink-0 flex-col self-start rounded-lg bg-lines-light px-2 shadow"
    >
      <h2
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        className="group/column text-heading-s relative top-0 cursor-grab touch-none select-none rounded bg-lines-light px-2 py-4 active:cursor-grabbing"
        title="Drag to reorder this column"
      >
        {title} ({tasks.length})
        <button
          className="text-body-m absolute bottom-0 right-0 top-0 p-2 text-red opacity-0 duration-300 focus:opacity-100 group-hover/column:opacity-100"
          onClick={onDeleteHandler}
          onPointerDown={(event) => event.stopPropagation()}
        >
          Delete
        </button>
      </h2>

      <div
        ref={setDropRef}
        className={`mb-5 flex min-h-[80px] flex-col gap-5 rounded-md ${
          isOver ? "bg-white/60" : ""
        }`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <Card
              key={task.id}
              title={task.title}
              cardId={task.id}
              columnId={id}
            />
          ))}
        </SortableContext>
      </div>

      <button
        className="text-heading-m -mx-2 mt-auto border-t border-light-grey bg-lines-light px-2 py-4 text-medium-grey"
        onClick={addNewTaskHandler}
      >
        + Add New Task
      </button>
    </div>
  );
};

export default Column;
