import { Board } from "./components/Board.tsx"
import { Chips, Header } from "./components/Header.tsx"
import { Sheet } from "./components/Sheet.tsx"
import { BoardProvider } from "./state/BoardProvider.tsx"
import { useBoard } from "./state/context.ts"

export default function App() {
  return (
    <BoardProvider>
      <Shell />
    </BoardProvider>
  )
}

function Shell() {
  const { status } = useBoard()
  return (
    <>
      <main>
        <Header />
        <Chips />
        <Board />
      </main>
      <Sheet />
      <p className="sr" role="status">
        {status}
      </p>
    </>
  )
}
