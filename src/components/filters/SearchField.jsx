/*
 * SearchField
 * Purpose: a text box for searching publications.
 * Used by: ArticleFilters, and OfficesPage (which has its own filter bar).
 *
 * Props:
 *   value     the text currently in the box
 *   onChange  called with the new text each time the visitor types
 *   label     placeholder text, also read aloud by screen readers
 */

function SearchField({ value, onChange, label = "Search publications" }) {
  return (
    <label className="section-search">
      <span aria-hidden="true">⌕</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
      />
    </label>
  );
}

export default SearchField;
