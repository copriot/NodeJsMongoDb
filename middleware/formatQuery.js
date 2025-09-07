module.exports = (req, res, next) => {
  const queryObj = { ...req.query };
  const excludedFields = ["sort", "fields", "limit", "page"];
  excludedFields.forEach((el) => delete queryObj[el]);

  const parsedQuery = {};

  Object.entries(queryObj).forEach(([key, value]) => {
    const match = key.match(/^(.+)\[([^\]]+)\]$/);
    if (match) {
      const [, field, op] = match;

      if (!parsedQuery[field]) parsedQuery[field] = {};
      parsedQuery[field][`$${op}`] = isNaN(value) ? value : Number(value);
    } else {
      parsedQuery[key] = isNaN(value) ? value : Number(value);
    }
  });

  req.formattedQuery = parsedQuery;
  next();
};
