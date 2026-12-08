/*
 * ErrorMessage
 * Purpose: the box shown when publications could not be loaded.
 * Used by: University, Campus, Colleges and Newsletter pages.
 *
 * Props:
 *   title    short heading, e.g. "Unable to load Campus stories"
 *   message  the technical error text (from usePosts)
 *   hint     (optional) one more line of advice for the visitor
 *   action   (optional) a retry button or link
 */

function ErrorMessage({ title, message, hint, action = null }) {
  return (
    <div role="alert" className="empty-state empty-state--error">
      <span className="empty-state-icon" aria-hidden="true">
        !
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {hint ? <p>{hint}</p> : null}
      {action ? <div className="empty-state-actions">{action}</div> : null}
    </div>
  );
}

export default ErrorMessage;
