import { DataContext } from "@/DataContext";
import { produce } from "immer";
import { useContext, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import ConfirmDialog from "./ConfirmDialog";


/**
 * Card component that displays a task title
 *
 * @param {Object} props - The component's properties
 * @param {string} props.title - The title of the task to display
 *
 * @returns {JSX.Element} - The rendered Card component
 */



const Card = ({ title, columnId, cardId }) => {
  const { setData, selectedBoardIndex } = useContext(DataContext);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: cardId,
      data: { type: "card", columnId },
    });

  const onDeleteHandler = () => setIsConfirmOpen(true);

  const confirmDelete = () => {
    setData((prev) =>
      produce(prev, (draft) => {
        const column = draft[selectedBoardIndex].columns.find(
          (item) => item.id === columnId,
        );
        if (column) {
          column.tasks = column.tasks.filter((task) => task.id !== cardId);
        }
      }),
    );
    setIsConfirmOpen(false);
  };

  const toggleEditMode = () => {
    setIsEditMode(true);
  };

  const onFocusHandler = (e) => {
    e.target.select();
  };

  const onBlurHandler = (e) => {
    setIsEditMode(false);
    if (e.target.value.trim() === title) return;
    setData((prev) =>
      produce(prev, (draft) => {
        const column = draft[selectedBoardIndex].columns.find(
          (item) => item.id === columnId,
        );
        const card = column?.tasks.find((task) => task.id === cardId);
        if (card) card.title = e.target.value.trim();
      }),
    );
  };

  const onKeyDownHandler = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") e.target.blur();
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      className="group/card relative min-h-16 overflow-y-hidden rounded-lg bg-white px-4 py-3 shadow-sm"
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      {isEditMode ? (
        <textarea
          className="h-full resize-none text-heading-m outline-light-grey"
          defaultValue={title}
          onFocus={onFocusHandler}
          onBlur={onBlurHandler}
          onKeyDown={onKeyDownHandler}
          autoFocus
        ></textarea>
      ) : (
        <button
          className="peer h-full text-start text-heading-m"
          onClick={toggleEditMode}
        >
          {title}
        </button>
      )}
      <button
        className="absolute bottom-0 right-0 top-0 bg-white p-2 text-body-m text-red opacity-0 shadow duration-300 focus:opacity-100 group-hover/card:opacity-100 peer-focus:opacity-100"
        onClick={onDeleteHandler}
      >
        Delete
      </button>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Delete "${title}"?`}
        description="This card will be deleted. This cannot be undone."
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default Card;

