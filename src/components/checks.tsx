import type { ChoiceCheck, OrderCheck } from "@/lib/types";

export function Bars({ rows }: { rows: { label: string; share: number; text: string }[] }) {
  return (
    <dl className="bars">
      {rows.map(({ label, share, text }, i) => (
        <div key={label} className={i === 0 ? "ours" : undefined}>
          <dt>{label}</dt>
          <dd>
            <span style={{ width: `${Math.max(1, share * 100)}%` }} />
            <b>{text}</b>
          </dd>
        </div>
      ))}
    </dl>
  );
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

export function Checks({
  choice,
  order,
  unit,
}: {
  choice?: ChoiceCheck;
  order?: OrderCheck;
  unit: "file" | "piece";
}) {
  const things = unit === "file" ? "files" : "pieces";
  const count = (stops: { connected: boolean }[]) => stops.filter((s) => s.connected).length;
  return (
    <div className="checks">
      {choice && (
        <section>
          <h3>Were these the right {things}?</h3>
          <p>
            The share of all the {unit === "file" ? "imports" : "links between pieces of code"}{" "}
            RepoPilot found that start or end at a {unit} on the route.
          </p>
          <Bars
            rows={[
              { label: "This route", share: choice.chosen, text: percent(choice.chosen) },
              {
                label: `First ${things} A to Z`,
                share: choice.alphabetical,
                text: percent(choice.alphabetical),
              },
              {
                label: "Picked at random",
                share: choice.chance,
                text: percent(choice.chance),
              },
            ]}
          />
        </section>
      )}
      {order && (
        <section>
          <h3>Does the order help?</h3>
          <p>
            How many of the {order.route.length} {unit === "file" ? "source files" : "pieces"}{" "}
            arrive after another one they connect to. The first one never can.
          </p>
          <Bars
            rows={[
              { label: "This order", n: count(order.route) },
              { label: `Same ${things} A to Z`, n: count(order.alphabetical) },
              { label: `Same ${things} shuffled`, n: order.chance },
            ].map(({ label, n }) => ({
              label,
              share: n / order.route.length,
              text: Number.isInteger(n) ? String(n) : n.toFixed(1),
            }))}
          />
          <p className="small">{verdict(order, things)}</p>
        </section>
      )}
      <p className="small">
        These tests measure what RepoPilot aims for, so it has an advantage in them. They don’t show
        that anyone learns faster.
      </p>
    </div>
  );
}

function verdict(order: OrderCheck, things: string) {
  const ours = order.route.filter((s) => s.connected).length;
  const gain = ours - Math.max(order.chance, order.alphabetical.filter((s) => s.connected).length);
  if (gain < 0.01)
    return `Here the order makes no difference. The choice of ${things} is what counts.`;
  if (gain < 1)
    return `The gain is small. These ${things} are so closely connected that most orders would work.`;
  return "Here the order makes a clear difference.";
}
