import { useCallback, useEffect, useRef, useState } from "react";
import { getPosts } from "../api/wordpress";

const EMPTY_RESULT = {
  posts: [],
  total: 0,
  totalPages: 0,
  page: 1,
  perPage: 12,
};

export function usePosts(options = {}) {
  const enabled = options.enabled !== false;
  const categoriesKey = (options.categories || []).join("|");
  const perPage = options.perPage || 12;
  const search = options.search || "";
  const after = options.after || "";
  const before = options.before || "";
  const sticky = Boolean(options.sticky);
  const queryKey = JSON.stringify([
    categoriesKey,
    perPage,
    search,
    after,
    before,
    sticky,
  ]);

  const [state, setState] = useState({
    queryKey: "",
    result: EMPTY_RESULT,
    error: "",
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const requestVersion = useRef(0);
  const loading = enabled && state.queryKey !== queryKey;

  const fetchPage = useCallback(
    (pageToLoad) =>
      getPosts({
        page: pageToLoad,
        perPage,
        categories: categoriesKey ? categoriesKey.split("|") : [],
        search,
        after,
        before,
        sticky,
      }),
    [after, before, categoriesKey, perPage, search, sticky]
  );

  const loadPage = useCallback(
    async (pageToLoad) => {
      const version = ++requestVersion.current;

      try {
        const next = await fetchPage(pageToLoad);

        if (version !== requestVersion.current) return;

        setState((current) => ({
          ...current,
          result: {
            ...next,
            posts: [...current.result.posts, ...next.posts],
          },
          error: "",
        }));
      } catch (loadError) {
        if (version === requestVersion.current) {
          setState((current) => ({
            ...current,
            error: loadError.message || "Unable to load publications.",
          }));
        }
      } finally {
        if (version === requestVersion.current) {
          setLoadingMore(false);
        }
      }
    },
    [fetchPage]
  );

  useEffect(() => {
    if (!enabled) {
      requestVersion.current += 1;
      return undefined;
    }

    const version = ++requestVersion.current;

    fetchPage(1).then(
      (next) => {
        if (version === requestVersion.current) {
          setState({ queryKey, result: next, error: "" });
        }
      },
      (loadError) => {
        if (version === requestVersion.current) {
          setState({
            queryKey,
            result: EMPTY_RESULT,
            error: loadError.message || "Unable to load publications.",
          });
        }
      }
    );

    return () => {
      requestVersion.current += 1;
    };
  }, [enabled, fetchPage, queryKey]);

  const hasMore = state.result.page < state.result.totalPages;
  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore) {
      setLoadingMore(true);
      loadPage(state.result.page + 1);
    }
  }, [hasMore, loadPage, loading, loadingMore, state.result.page]);

  return {
    ...state.result,
    loading,
    loadingMore,
    error: state.queryKey === queryKey ? state.error : "",
    hasMore,
    loadMore,
  };
}
