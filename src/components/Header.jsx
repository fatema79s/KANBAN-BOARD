import { useContext, useState } from "react";
import DialogPrimitive from "./DialogPrimitive";
import DropdownPrimitive from "./DropdownPrimitive";
import ConfirmDialog from "./ConfirmDialog";
import iconVerticalEllipsis from "@assets/icon-vertical-ellipsis.svg";
import { DataContext } from "@/DataContext";
import AddNewBoardForm from "./AddNewBoardForm";

const Header = () => {
  const { data, setData, selectedBoardIndex, setSelectedBoardIndex } =
    useContext(DataContext);
  const [open, setOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const board = data?.[selectedBoardIndex];

  const onEditBoard = () => setOpen(true);

  const onDeleteBoard = () => {
    if (!board) return;
    setIsConfirmOpen(true);
  };

  const confirmDeleteBoard = () => {
    setData((prev) => prev.filter((_, index) => index !== selectedBoardIndex));
    setSelectedBoardIndex((prev) => Math.max(0, Math.min(prev, data.length - 2)));
    setIsConfirmOpen(false);
  };

  return (
    <header className="flex h-[97px] shrink-0 items-center">
      <div className="flex w-[300px] items-center gap-4 self-stretch border-b border-r border-lines-light pl-8 text-[32px] font-bold">
        Kanban
      </div>
      <div className="flex flex-1 items-center justify-between self-stretch border-b border-lines-light pl-6 pr-6">
        <h2 className="text-heading-xl">
          {board?.title || "No board selected"}
        </h2>

        {board && (
          <DropdownPrimitive
            items={{
              edit: { label: "Edit Board", onClick: onEditBoard },
              delete: {
                label: "Delete Board",
                onClick: onDeleteBoard,
              },
            }}
            triggerComponent={() => (
              <button className="flex items-center gap-2 text-[14px] font-bold text-main-purple">
                <img src={iconVerticalEllipsis} alt="icon vertical ellipsis" />
              </button>
            )}
          />
        )}

        <DialogPrimitive isOpen={open} setOpen={setOpen} title="Edit Board">
          <AddNewBoardForm
            toggleDialog={setOpen}
            boardId={board?.id}
            columns={board?.columns}
            title={board?.title}
          />
        </DialogPrimitive>

        <ConfirmDialog
          open={isConfirmOpen}
          onOpenChange={setIsConfirmOpen}
          title={`Delete "${board?.title ?? ""}"?`}
          description="The board, its columns and its cards will be deleted. This cannot be undone."
          onConfirm={confirmDeleteBoard}
        />
      </div>
    </header>
  );
};

export default Header;
