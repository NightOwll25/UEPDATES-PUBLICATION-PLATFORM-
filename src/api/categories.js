/*
 * api/categories.js
 * Purpose: everything about WordPress categories.
 */

import { WP_API } from "./config";

let categoriesPromise;

/*
 * Converts category names and slugs into a consistent format so they can
 * be compared. Example: "Newsletters" becomes "newsletter".
 */
export function normalizeCategory(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/s$/, "");
}

export function getCategories() {
  if (!categoriesPromise) {
    categoriesPromise = (async () => {
      const categories = [];
      let page = 1;

      while (true) {
        const params = new URLSearchParams({
          per_page: "100",
          page: String(page),
          _fields: "id,name,slug,parent,count",
        });
        const response = await fetch(`${WP_API}/categories?${params}`);

        if (!response.ok) {
          throw new Error(
            `Failed to fetch WordPress categories. HTTP status: ${response.status}`
          );
        }

        const results = await response.json();
        categories.push(...results);

        if (results.length < 100) break;
        page += 1;
      }

      return categories;
    })().catch((error) => {
      categoriesPromise = null;
      throw error;
    });
  }

  return categoriesPromise;
}

function addDescendantIds(categories, parentId, categoryIds) {
  categories.forEach((category) => {
    if (
      Number(category.parent) === parentId &&
      !categoryIds.has(category.id)
    ) {
      categoryIds.add(category.id);
      addDescendantIds(categories, category.id, categoryIds);
    }
  });
}

export async function getCategoryIds(names = []) {
  const requested = [...new Set(names.map(normalizeCategory).filter(Boolean))];

  if (requested.length === 0) return [];

  const categories = await getCategories();
  const categoryIds = new Set();

  categories
    .filter((category) => {
      const values = [
        normalizeCategory(category.name || ""),
        normalizeCategory(category.slug || ""),
      ];

      return requested.some((name) => values.includes(name));
    })
    .forEach((category) => {
      categoryIds.add(category.id);
      addDescendantIds(categories, category.id, categoryIds);
    });

  return [...categoryIds];
}

/*
 * Gets the categories embedded in a WordPress post response.
 * The "_embed" request parameter makes WordPress include them.
 * Returns a simple list like [{ id, name, slug }].
 */
export function getPostCategories(post) {
  const termGroups = post._embedded?.["wp:term"] || [];

  return termGroups
    .flat()
    .filter((term) => term.taxonomy === "category")
    .map((term) => ({
      id: term.id,
      name: term.name,
      slug: term.slug,
    }));
}

/*
 * Checks whether a formatted WordPress post belongs to a category.
 *
 * Both the category name and slug are checked so that pages can
 * filter posts even when WordPress uses different naming formats.
 */
export function postHasCategory(post, categoryName) {
  const targetCategory = normalizeCategory(categoryName);

  if (!targetCategory) {
    return false;
  }

  return (post?.categories || []).some((category) => {
    const name = normalizeCategory(category.name || "");
    const slug = normalizeCategory(category.slug || "");

    return name === targetCategory || slug === targetCategory;
  });
}
