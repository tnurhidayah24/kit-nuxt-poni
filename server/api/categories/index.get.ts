import { mockCategories } from "../../../shared/data/mock";

export default defineEventHandler((event) => {
  const query = getQuery(event);

  if (query.page !== undefined) {
    return mockCategories;
  }

  return mockCategories.items.map(({ name, postCount }) => ({
    name,
    postCount,
  }));
});
