/*
 * EmptyState
 * Purpose: the box shown when there is nothing to display, such as
 *          "No Campus stories found".
 * Used by: University, Campus and Colleges pages (via CollegeDetail).
 *
 * Props:
 *   title     short heading
 *   children  the explanation text placed between the tags
 */

function EmptyState({ title, children }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

export default EmptyState;
