# Kanban Board

A task board built with React: boards, columns and cards, with cards you can
drag between columns and columns you can reorder. Everything is saved in the
browser, so a board is still there when you come back.

The drag and drop is built with `dnd-kit`, the dialogs and menus with Radix UI,
and the state is updated with Immer so each change is a short, safe update
instead of a deep copy by hand.

---

## Features

- **Boards:** create boards and switch between them from the side menu.
- **Columns:** add and delete columns, and reorder them by dragging the column
  title.
- **Cards:** add, rename inline and delete cards.
- **Drag cards anywhere:** move a card inside its column, move it into another
  column at any position, or drop it into an empty column.
- **Drag overlay:** the card or column being dragged follows the pointer, so the
  board underneath stays readable.
- **Keyboard support:** columns and cards can be moved with the keyboard through
  the `dnd-kit` keyboard sensor.
- **Saved in the browser:** the whole board state is stored in `localStorage`
  and reloaded on start, with the bundled sample boards used the first time.

---

## How the drag and drop works

- One `DndContext` in `Workspace` owns the drag, and every state change happens
  once, in `onDragEnd`. Nothing is mutated while the pointer moves, which is
  what keeps the board from jumping.
- Each card is a `useSortable` item with `data: { type: "card", columnId }`.
- Each column is a `useSortable` item with the id `column:<id>` and
  `data: { type: "column", columnId }`, dragged from its title, which acts as
  the drag handle.
- The body of every column is also a `useDroppable` area, so a column with no
  cards still accepts a drop.
- The pure movement logic lives in `src/utils/boardMoves.js`
  (`moveCard` and `reorderColumns`) and returns new arrays, so it can be tested
  without a browser.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| Drag and drop | dnd-kit (`core`, `sortable`, `utilities`) |
| State updates | Immer |
| Dialogs and menus | Radix UI |
| Persistence | `localStorage` |

---

## Getting started

```bash
npm install
npm run dev      # Vite dev server
npm run build    # production build in dist/
npm run lint
```

The first time the app runs it starts from the sample boards in
`src/data.json`; after that it loads what is saved in the browser.

---

## Project structure

```
src/
  App.jsx                  data loading and the context provider
  DataContext.js           the board data and the selected board
  components/
    Workspace.jsx          the drag context and the board area
    Column.jsx             one column: sortable header and droppable body
    Card.jsx               one card: sortable, inline rename, delete
    Header.jsx, SideMenu.jsx, AddNewBoardForm.jsx, ...
  utils/boardMoves.js      pure move and reorder functions
  data.json                the sample boards
```

---

## Notes

- All data is local to one browser. There is no backend and no account.
- To reset the boards, clear the `data` key in `localStorage`.
