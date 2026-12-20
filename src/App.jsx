import { useEffect, useState } from "react";
import Header from "./components/Header";
import SideMenu from "./components/SideMenu";
import Workspace from "./components/Workspace";
import { DataContext } from "./DataContext";
import initialData from "./data.json";

const normalize = (boards) =>
  boards.map((board) => ({
    ...board,
    columns: (board.columns ?? []).map((column) => ({
      ...column,
      tasks: column.tasks ?? [],
    })),
  }));

function App() {
  const [dataState, setDataState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("data"));
      if (Array.isArray(saved)) return normalize(saved);
    } catch {
      // Corrupted data, falling back to initial data
    }
    return normalize(initialData);
  });
  const [selectedBoardIndex, setSelectedBoardIndex] = useState(0);

  useEffect(() => {
    localStorage.setItem("data", JSON.stringify(dataState));
  }, [dataState]);

  return (
    <DataContext.Provider
      value={{
        data: dataState,
        setData: setDataState,
        selectedBoardIndex,
        setSelectedBoardIndex,
      }}
    >
      <div className="flex h-screen flex-col font-jakarta">
        <Header />
        <div className="flex flex-1">
          <SideMenu />
          <Workspace />
        </div>
      </div>
    </DataContext.Provider>
  );
}

export default App;
