/*
 * ErrorMessage
 * Purpose: the box shown when publications could not be loaded.
 * Used by: University, Campus, Colleges and Newsletter pages.
 *
 * Props:
 *   title    short heading, e.g. "Unable to load Campus stories"
 *   message  the technical error text (from usePosts)
 *   hint     (optional) one more line of advice for the visitor
 */

function ErrorMessage({ title, message, hint }) {
  return (
    <div role="alert" className="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>
      {hint ? <p>{hint}</p> : null}
    </div>
  );
}

export default ErrorMessage;
