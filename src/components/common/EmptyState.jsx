/*
 * EmptyState
 * Purpose: the box shown when there is nothing to display, such as
 *          "No Campus stories found".
 * Used by: University, Campus and Colleges pages (via CollegeDetail).
 *
 * Props:
 *   title     short heading
 *   icon      (optional) one glyph shown above the heading
 *   action    (optional) a button or link that gives the reader a way out
 *   children  the explanation text placed between the tags
 */

function EmptyState({ title, icon = "◍", action = null, children }) {
  return (
    <div className="empty-state">
      {icon ? (
        <span className="empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
      {action ? <div className="empty-state-actions">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
