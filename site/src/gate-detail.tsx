import { D, intensity, run } from "./type"

const gates = ["G9", "69"]

export function GateDetail({ graded = true }: { graded?: boolean }) {
  return (
    <figure className="gate-detail">
      <figcaption>
        <strong>The gate is G9.</strong> If you read 69, look at the bottom left. In Tom Thumb that one dot is the
        entire difference. Fido Six opens up the G beside the crossbar so you can recognize it by its shape.
      </figcaption>
      <table aria-label="Gate numbers in both typefaces">
        <thead>
          <tr>
            <td />
            {gates.map((gate) => (
              <th scope="col" key={gate}>
                {gate}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {["I", "TT"].map((face) => (
            <tr key={face}>
              <th scope="row">{D.names[face]}</th>
              {gates.map((gate) => (
                <td key={gate}>
                  <svg viewBox="-2 -1 11 6" role="img" aria-label={D.names[face] + " " + gate}>
                    {Array.from(run(D.fonts[face], gate).dots, ([position, level]) => {
                      const [x, y] = position.split(",")
                      return (
                        <circle
                          key={position}
                          cx={x}
                          cy={y}
                          r={0.418}
                          fill={graded ? intensity("#EDECE1", level) : "#EDECE1"}
                        />
                      )
                    })}
                    {face === "TT" && (
                      <g aria-hidden="true">
                        <path d="M-1.85 3.58 -1.05 4 -1.85 4.42Z" fill="#ffb192" />
                        <circle cx="0" cy="4" r=".59" fill="none" stroke="#ffb192" strokeWidth=".10" />
                      </g>
                    )}
                  </svg>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
