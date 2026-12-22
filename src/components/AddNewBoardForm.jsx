import { useContext, useState } from "react";
import Button from "./Button";
import TextField from "./TextField";
import iconCross from "@assets/icon-cross.svg";
import { DataContext } from "@/DataContext";

const AddNewBoardForm = ({
  toggleDialog,
  boardId,
  columns = [{ id: Date.now() }],
  title,
}) => {
  const { data, setData, setSelectedBoardIndex } = useContext(DataContext);
  const [columnsArray, setColumnsArray] = useState(columns);
  const [errors, setErrors] = useState({ boardName: "", columns: {} });

  const removeColumnHandler = (id) => {
    setColumnsArray((prev) => prev.filter((column) => column.id !== id));
  };

  const addNewColumnHandler = () => {
    setColumnsArray((prev) => [...prev, { id: Date.now() }]);
  };

  const clearBoardError = () =>
    setErrors((prev) => (prev.boardName ? { ...prev, boardName: "" } : prev));

  const updateData = (boardName, newColumnsArray, setData, boardId) => {
    if (boardId) {
      setData((prevData) => {
        return prevData.map((board) => {
          if (board.id === boardId) {
            return { ...board, title: boardName, columns: newColumnsArray };
          }
          return board;
        });
      });
    } else {
      const newBoard = {
        id: Date.now(),
        title: boardName,
        columns: newColumnsArray,
      };

      setData((prevData) => [...prevData, newBoard]);
      setSelectedBoardIndex(data.length);
    }
  };

  const validate = (boardName, columnTitles) => {
    const nextErrors = { boardName: "", columns: {} };

    if (!boardName) {
      nextErrors.boardName = "Can't be empty";
    } else if (
      data.some(
        (board) =>
          board.id !== boardId &&
          board.title.trim().toLowerCase() === boardName.toLowerCase(),
      )
    ) {
      nextErrors.boardName = "A board with this name already exists";
    }

    const seen = new Set();
    columnsArray.forEach((column, index) => {
      const title = columnTitles[index];
      if (!title) {
        nextErrors.columns[column.id] = "Can't be empty";
      } else if (seen.has(title.toLowerCase())) {
        nextErrors.columns[column.id] = "This column name is already used";
      }
      seen.add(title.toLowerCase());
    });

    return nextErrors;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const boardName = String(formData.get("boardName") ?? "").trim();
    const columnTitles = columnsArray.map((column) =>
      String(formData.get(column.id) ?? "").trim(),
    );

    const nextErrors = validate(boardName, columnTitles);
    if (nextErrors.boardName || Object.keys(nextErrors.columns).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ boardName: "", columns: {} });
    const newColumnsArray = columnsArray.map((column, index) => ({
      id: column.id,
      title: columnTitles[index],
      tasks: boardId ? (column.tasks ?? []) : [],
    }));

    updateData(boardName, newColumnsArray, setData, boardId);
    toggleDialog(false);
  };

  return (
    <form onSubmit={handleFormSubmit}>
      <div>
        <h3 className="pb-2 pt-6 text-body-m text-medium-grey">Name</h3>
        <TextField
          placeholder="e.g. Web Design"
          name="boardName"
          defaultValue={title}
          isInvalid={Boolean(errors.boardName)}
          errorText={errors.boardName}
          onChange={clearBoardError}
        />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="pt-6 text-body-m text-medium-grey">Columns</h3>
        {columnsArray.map((obj) => (
          <div key={obj.id} className="flex items-center gap-4">
            <TextField
              placeholder="e.g. Web Design"
              name={obj.id}
              defaultValue={obj.title}
              isInvalid={Boolean(errors.columns[obj.id])}
              errorText={errors.columns[obj.id]}
            />
            <button type="button" onClick={() => removeColumnHandler(obj.id)}>
              <img src={iconCross} alt="icon cross" />
            </button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={addNewColumnHandler}
        >
          + Add New Column
        </Button>
      </div>
      <div className="mt-6">
        <Button type="submit" variant="primary" size="sm" isFullWidth>
          {boardId ? "Update" : "Create New"} Board
        </Button>
      </div>
    </form>
  );
};

export default AddNewBoardForm;
