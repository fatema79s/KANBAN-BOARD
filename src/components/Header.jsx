import { useContext, useState } from "react";
import DialogPrimitive from "./DialogPrimitive";
import DropdownPrimitive from "./DropdownPrimitive";
import iconVerticalEllipsis from "@assets/icon-vertical-ellipsis.svg";
import { DataContext } from "@/DataContext";
import AddNewBoardForm from "./AddNewBoardForm";

const Header = () => {
  const {data, setData, selectedBoardIndex} = useContext(DataContext);
    const [open, setOpen] = useState(false);

    const onEditBoard = () => setOpen(true);

    const onDeletBoard = () => {
        if (window.confirm("Are you want to delete this board?")) {
          //  setData((prev) => prev.tosplice(selectedBoardIndex, 1));
          setData((prev) => {
            const newData = [...prev];
            newData.splice(selectedBoardIndex, 1);
            return newData; 
          });
        }
    };
    return (
        <header className="flex h-[97px] shrink-0 items-center">
      <div className="flex w-[300px] items-center gap-4 self-stretch border-b border-r border-lines-light pl-8 text-[32px] font-bold">
        Kanban
      </div>
      <div className="flex flex-1 items-center justify-between self-stretch border-b border-lines-light pl-6 pr-6">
        <h2 className="text-heading-xl">
          {data?.[selectedBoardIndex]?.title || "No board selected"}
        </h2>
        
        <DropdownPrimitive
          items={{
            edit: { label: "Edit Board", onClick: onEditBoard },
            delete: {
              label: "Delete Board",
              onClick: onDeletBoard,
            },
          }}
          triggerComponent={() => (
            <button className="flex items-center gap-2 text-[14px] font-bold text-main-purple">
              <img src={iconVerticalEllipsis} alt="icon vertical ellipsis" />
            </button>
          )}
        />
        <DialogPrimitive isOpen={open} setOpen={setOpen} title="Edit Board">
        <AddNewBoardForm toggleDialog={setOpen}
         boardId={data[selectedBoardIndex]?.id}
         columns={data[selectedBoardIndex]?.columns}
         title={data[selectedBoardIndex]?.title}
          />
        </DialogPrimitive>
        </div>
      </header>
    )
}


export default Header;
