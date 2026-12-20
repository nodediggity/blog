# Blog

A small [11ty](https://www.11ty.dev) site: Markdown in, plain HTML out.

```sh
npm install
npm start        # http://localhost:8080, with drafts
npm test
npm run build    # what gets published, in _site
```

## Writing a post

Add a Markdown file to `content/posts`. Its name becomes its address, so `my-post.md` is at `/posts/my-post/`.

```yaml
---
title: My post
description: One line, shown on the home page and in link previews.
draft: true
---
```

A draft shows with `npm start` and is never published, but the repository is public, and so is every branch that's pushed. So write each post on its own branch, and keep the branch on your Mac until it's ready:

1. Replace `draft: true` with the date, such as `date: 2027-01-31`.
2. Push the branch and open a pull request.
3. Merge it. That publishes the post.

For code, name the language after the opening backticks: `swift`, `objectivec`, `sh`, `json`, `xml` or `arm64`. Lines of up to about 70 characters fit without wrapping.

The name, description and address of the site are in `_data/site.js`, and the projects on the home page are in `_data/projects.js`.
