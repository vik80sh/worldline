// Horizontal bars; rows are keyed by country so they glide when the order changes.
export default function Ranking({ rows, limit = 6 }) {
  const top = rows.slice(0, limit), max = top[0]?.value || 1;
  return (
    <ol className="rank">
      {top.map((r, i) => (
        <li key={r.name}>
          <span>{i + 1}. {r.name}</span>
          <div><i style={{ width: `${(r.value / max) * 100}%` }} className={r.name === "India" ? "india" : ""} /></div>
          <b>${r.value.toFixed(1)}T</b>
        </li>
      ))}
    </ol>
  );
}
