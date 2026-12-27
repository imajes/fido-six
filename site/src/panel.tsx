import { D, white, rendered } from "./type"
import { Arrows, Id, Matrix } from "./elements"

export function Panel({ face, proof, graded, page, setPage, id = "" }) {
  const n = proof.pages?.length || 0
  const p = Math.min(n - 1, page),
    lines = proof.pages?.flat().length || 0
  const name = D.names[face]
  return (
    <figure className="reading-figure">
      <div className="panel-head">
        <span>
          <i style={{ background: D.colors[face] }} />
          {id && n > 0 && <Id>{id + "." + (p + 1)}</Id>}
          {name}
        </span>
        {n > 0 && (
          <span>
            {lines} {lines === 1 ? "line" : "lines"} · {n} {n === 1 ? "page" : "pages"}
          </span>
        )}
      </div>
      {proof.error ? (
        <div className="reading-error">{proof.error}</div>
      ) : (
        <div className="black-box">
          <Matrix
            grid={rendered(proof.grids[p], white, graded)}
            label={name + ". Page " + (p + 1) + ". " + proof.pages[p].map((row) => row.text).join(" / ")}
          />
        </div>
      )}
      {n > 0 && (
        <figcaption className="panel-caption">
          <span>
            {face === "TT" ? "Fixed-width letters" : "Proportional letters"}
            {proof.pages[p].some((row) => row.gaps.includes(1)) && " · Shorter word space"}
          </span>
          {n > 1 && (
            <div className="pg">
              <span>
                {p + 1} / {n}
              </span>
              <Arrows
                what={name + " page"}
                disabledPrev={p === 0}
                disabledNext={p === n - 1}
                prev={() => setPage(p - 1)}
                next={() => setPage(p + 1)}
              />
            </div>
          )}
          {n === 1 && <span>64 × 32</span>}
        </figcaption>
      )}
    </figure>
  )
}
