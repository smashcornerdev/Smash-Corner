/* Instant page switches (spec §4, v7.23). A page that reads the database can't be prefetched whole without fetching its
   data, so the background prefetch (RoutePreload) stops here: clicking a link switches to the new page at once (address,
   header highlight, scroll to top) and this empty space holds the footer in place for the moment the page's own data takes.
   The page then appears and plays its usual entrance (and the Book page its skeleton). Nothing is drawn here on purpose, so
   no extra loading animation is added and the page's own entrance isn't played twice. */
export default function SiteLoading() {
  return <div aria-busy="true" style={{ minHeight: "100vh" }} />;
}
