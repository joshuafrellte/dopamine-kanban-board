import { icons } from "../icons.ts"
import { doneCount, dueInfo, isReady, priorityPhrase, styleOf } from "../model/rules.ts"
import type { Card as CardRecord } from "../model/types.ts"
import { useBoard } from "../state/context.ts"
import { COLORS } from "../model/palette.ts"

export function CardView({ card, dragging }: { card: CardRecord; dragging: boolean }) {
  const { state, act } = useBoard()
  const color = COLORS[card.color]
  const open = card.column === "doing"
  const ready = isReady(card)
  const done = card.column === "done"
  const classes = ["card"]
  if (done) classes.push("done")
  if (ready) classes.push("ready")
  if (card.id === state.justMovedId) classes.push("settle")
  if (card.id === state.pickedId) classes.push("picked")
  if (dragging) classes.push("dragging")
  const key = [
    card.id,
    card.id === state.justMovedId ? `m${state.settleToken}` : "",
    card.id === state.pickedId ? `p${state.pickToken}` : "",
  ].join("-")

  return (
    <article
      key={key}
      className={classes.join(" ")}
      tabIndex={0}
      data-id={card.id}
      style={{ ["--card" as string]: color.card, ["--tab" as string]: color.tab }}
      aria-label={done ? `${card.title || "New task"}, cleared` : card.title || "New task"}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.target !== event.currentTarget) return
        act({ type: "open", id: card.id })
      }}
    >
      <div className={done ? "card-face" : undefined}>
        <div className="tab">{card.category}</div>
        <div className="card-body">
          <h3>{card.title}</h3>
          {open ? (
            <>
              <Bar card={card} />
              {card.subtasks.length > 0 && <SubList card={card} />}
              <ExpandedMeta card={card} />
              {ready && (
                <button type="button" className="btn butter wide finish" data-act="finish">
                  Move to Done
                </button>
              )}
            </>
          ) : (
            <>
              <Bar card={card} />
              {done ? null : <CollapsedMeta card={card} />}
            </>
          )}
        </div>
      </div>
      {done && <img className="done-mark" src={icons.checkThin} alt="" />}
    </article>
  )
}

function Bar({ card, big = false }: { card: CardRecord; big?: boolean }) {
  const { state } = useBoard()
  const count = card.subtasks.length
  if (!count) return null
  const done = doneCount(card)
  const mode = styleOf(card, state.progressMode)
  const num = mode === "percent" ? `${Math.round((done / count) * 100)}%` : `${done}/${count}`
  return (
    <div className={big ? "bar big" : "bar"}>
      {mode === "percent" ? (
        <div className="percent">
          <span style={{ width: `${Math.round((done / count) * 100)}%` }} />
        </div>
      ) : (
        <div className="segments">
          {card.subtasks.map((sub) => (
            <i key={sub.id} className={sub.done ? "seg on" : "seg"} />
          ))}
        </div>
      )}
      <b className="num">{num}</b>
    </div>
  )
}

function SubList({ card }: { card: CardRecord }) {
  const { state, act } = useBoard()
  const items = card.showAll ? card.subtasks : card.subtasks.slice(0, 5)
  const hidden = card.subtasks.length - items.length
  return (
    <div className="subs">
      {items.map((sub) => (
        <div className="sub" key={sub.id}>
          <input
            type="checkbox"
            checked={sub.done}
            aria-label={sub.title}
            className={state.justSubId === sub.id ? "just" : ""}
            onChange={() => act({ type: "toggleSub", cardId: card.id, subId: sub.id })}
          />
          <span>{sub.title}</span>
        </div>
      ))}
      {hidden > 0 && (
        <button type="button" className="more" data-act="more">
          show {hidden} more
        </button>
      )}
    </div>
  )
}

function CollapsedMeta({ card }: { card: CardRecord }) {
  const { state } = useBoard()
  const due = dueInfo(card.due, new Date(), state.dateFormat)
  return (
    <>
      {due?.badge ? <div className="badge">{due.badge}</div> : due ? <p className="meta">Due {due.short}</p> : null}
      {card.priority && !due?.badge ? <p className="meta">{priorityPhrase(card.priority)}</p> : null}
    </>
  )
}

function ExpandedMeta({ card }: { card: CardRecord }) {
  const { state } = useBoard()
  const due = dueInfo(card.due, new Date(), state.dateFormat)
  const bits: string[] = []
  if (card.priority) bits.push(priorityPhrase(card.priority))
  if (due) bits.push("due " + due.soon)
  if (!bits.length) return null
  return <p className="meta">{bits.join(", ")}</p>
}

export { Bar }
