/* Placeholders for the streamed parts of Home, Courts and Programs & Events (spec §4, v7.50): shown in place of the court
   cards / class cards / event rows for the moment their data takes, so the page's title and fixed text never wait on the
   database. Server-safe; same shimmer bars (.skel) as the Book page skeleton. */
const Bar = ({ w = "100%", h }: { w?: string | number; h?: string | number }) => <span className="skel" style={{ width: w, height: h }} />;

/** a row of court-card shaped placeholders (photo, title, a few lines, button) */
export function CardsSkel({ n = 3, what }: { n?: number; what: string }) {
  return (
    <div className="g3" role="status" aria-busy="true">
      <span className="sr-only">Loading {what}…</span>
      {Array.from({ length: n }, (_, i) => (
        <div className="badge court-card skel-card" key={i} aria-hidden="true">
          <div className="in">
            <span className="skel skel-art" />
            <div className="body"><Bar w="55%" h="1.3em" /><Bar w="85%" /><Bar w="70%" /><Bar w="40%" h="1.6em" /><Bar w={130} h={36} /></div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** event rows: date block + two lines */
export function RowsSkel({ n = 2, what }: { n?: number; what: string }) {
  return (
    <div className="stack" role="status" aria-busy="true">
      <span className="sr-only">Loading {what}…</span>
      {Array.from({ length: n }, (_, i) => (
        <div className="card ev-skel" key={i} aria-hidden="true">
          <Bar />
          <div><Bar w="45%" h="1.2em" /><Bar w="75%" /></div>
        </div>
      ))}
    </div>
  );
}
