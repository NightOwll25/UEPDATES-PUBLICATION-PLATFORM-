import { WP_API } from "./config";
import { formatPost } from "./formatPost";
import { getCategoryIds, normalizeCategory } from "./categories";
import { getArticleLikesBatch } from "./likes";

const postRequests = new Map();

function fetchPostsPage(url) {
  if (!postRequests.has(url)) {
    const request = fetch(url).then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Failed to fetch WordPress posts. HTTP status: ${response.status}`
        );
      }

      return {
        posts: await response.json(),
        total: Number(response.headers.get("X-WP-Total")) || 0,
        totalPages: Number(response.headers.get("X-WP-TotalPages")) || 0,
      };
    });

    postRequests.set(url, request);
    request.then(
      () => postRequests.delete(url),
      () => postRequests.delete(url)
    );
  }

  return postRequests.get(url);
}

export async function getPosts({
  page = 1,
  perPage = 12,
  categories = [],
  search = "",
  after = "",
  before = "",
  sticky = false,
} = {}) {
  const requestedPage = Math.max(1, Number(page) || 1);
  const requestedPerPage = Math.min(
    100,
    Math.max(1, Number(perPage) || 12)
  );
  const categoryIds = await getCategoryIds(categories);
  const emptyResult = {
    posts: [],
    total: 0,
    totalPages: 0,
    page: requestedPage,
    perPage: requestedPerPage,
  };

  if (categories.length > 0 && categoryIds.length === 0) {
    return emptyResult;
  }

  const params = new URLSearchParams({
    per_page: String(requestedPerPage),
    page: String(requestedPage),
    orderby: "date",
    order: "desc",
    _embed: "1",
  });

  if (categoryIds.length > 0) {
    params.set("categories", categoryIds.join(","));
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (after) {
    params.set("after", after);
  }

  if (before) {
    params.set("before", before);
  }

  if (sticky) {
    params.set("sticky", "true");
  }

  const pageResult = await fetchPostsPage(`${WP_API}/posts?${params}`);
  const rawPosts = pageResult.posts;
  const posts = rawPosts.map(formatPost);
  let likeStatusError = "";
  const likedByPost = {};

  try {
    const likeStates = await getArticleLikesBatch(
      rawPosts.map((post) => post.id)
    );

    likeStates.forEach((item) => {
      likedByPost[item.postId] = Boolean(item.liked);
    });
  } catch (error) {
    likeStatusError = error.message || "Unable to load like status.";
  }

  return {
    posts: posts.map((post) => ({
      ...post,
      liked: Boolean(likedByPost[post.id]),
      likeStatusError,
    })),
    total: pageResult.total,
    totalPages: pageResult.totalPages,
    page: requestedPage,
    perPage: requestedPerPage,
  };
}

export async function getPost(id) {
  const response = await fetch(
    `${WP_API}/posts/${encodeURIComponent(id)}?_embed`
  );

  if (!response.ok) {
    throw new Error(
      `Article not found or unavailable. HTTP status: ${response.status}`
    );
  }

  return formatPost(await response.json());
}

export async function getNewsletterIssues(existingPosts = null) {
  const posts = Array.isArray(existingPosts)
    ? existingPosts
    : existingPosts?.posts ||
      (await getPosts({ categories: ["Newsletter"], perPage: 20 })).posts;

  return posts
    .filter((post) =>
      (post.categories || []).some((category) => {
        const name = normalizeCategory(category.name || "");
        const slug = normalizeCategory(category.slug || "");

        return name === "newsletter" || slug === "newsletter";
      })
    )
    .map((post) => {
      const year = Number(post.newsletterPublicationYear);
      const month = Number(post.newsletterIssueMonth);
      const hasIssueDate =
        Number.isInteger(year) &&
        year >= 1900 &&
        year <= 2200 &&
        Number.isInteger(month) &&
        month >= 1 &&
        month <= 12;

      return {
        ...post,
        year: hasIssueDate ? year : null,
        month: hasIssueDate ? String(month).padStart(2, "0") : null,
        link: post.link || "",
        pdfUrl: post.pdfUrl || "",
      };
    })
    .sort((a, b) => {
      const aValid = Boolean(a.year && a.month);
      const bValid = Boolean(b.year && b.month);

      if (!aValid && !bValid) return 0;
      if (!aValid) return 1;
      if (!bValid) return -1;

      return Number(b.year) - Number(a.year) || Number(b.month) - Number(a.month);
    });
}
