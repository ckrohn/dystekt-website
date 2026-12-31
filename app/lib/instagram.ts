import posts from "../../data/instagram.json";

export const instagramPosts = posts.map(post => ({
  ...post,
  id: `post-${post.url.split("/")[4]}`,
  reel: post.url.includes("/reel/"),
}));
