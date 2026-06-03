const getPaginateOptions = (query, extraOptions = {}) => {
  const page = parseInt(query.page) || 1;
  const limit = Math.min(parseInt(query.limit) || 10, 100);
  const sort = { createdAt: -1, ...extraOptions.sort };

  return {
    page,
    limit,
    sort,
    ...extraOptions,
  };
};

export default getPaginateOptions;
