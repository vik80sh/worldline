import { CATS, STATUS } from "../lib/world.mjs";

export default function Timeline({ events, year }) {
  if (!events.length) return <p className="dim">Nothing listed for this filter.</p>;
  return (
    <ol className="tl">
      {events.map((ev) => (
        <li key={ev.year + ev.title} className={year && ev.year > year ? "ahead" : ""}>
          <b className="yr">{ev.year}</b>
          <div>
            <p className="meta"><span className={"badge " + ev.status}>{STATUS[ev.status]}</span><span>{CATS[ev.cat]}</span><span>{ev.who}</span></p>
            <h3>{ev.title}</h3>
            <p>{ev.text} {ev.src && <a href={ev.src[1]} target="_blank" rel="noopener noreferrer">{ev.src[0]}</a>}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
