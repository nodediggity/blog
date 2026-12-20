export default {
  layout: "post.njk",
  tags: "posts",
  isPost: true,
  permalink: ({ page }) => `/posts/${page.fileSlug}/`,
};
