import { create } from "zustand";

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
  author?: string;
  createdAt: string;
  updatedAt: string;
  likes: number;
  likedBy: number[];
  tags: string[];
  readTime: number;
}

interface PostsState {
  posts: Post[];
  userPosts: Post[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  fetchUserPosts: (userId: number) => void;
  createPost: (
    post: Omit<Post, "id" | "createdAt" | "updatedAt" | "likes" | "likedBy">
  ) => Promise<void>;
  updatePost: (id: number, post: Partial<Post>) => Promise<void>;
  deletePost: (id: number) => Promise<void>;
  likePost: (id: number, userId: number) => void;
  searchPosts: (query: string) => Post[];
  getFilteredPosts: (query: string, tag: string) => Post[];
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: [],
  userPosts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    set({ loading: true, error: null });
    try {
      // Get posts from localStorage first
      const localPosts = JSON.parse(localStorage.getItem("blog-posts") || "[]");

      // Fetch from JSONPlaceholder as well
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts?_limit=20"
      );
      const apiPosts = await response.json();

      // Transform API posts to match our interface
      const transformedApiPosts: Post[] = apiPosts.map((post: any) => ({
        ...post,
        author: `User ${post.userId}`,
        createdAt: new Date(
          Date.now() - Math.random() * 10000000000
        ).toISOString(),
        updatedAt: new Date().toISOString(),
        likes: Math.floor(Math.random() * 100),
        likedBy: [],
        tags: ["general", "blog"],
        readTime: Math.ceil(post.body.length / 200),
      }));

      // Combine local and API posts
      const allPosts = [...localPosts, ...transformedApiPosts];
      set({ posts: allPosts, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch posts", loading: false });
    }
  },

  fetchUserPosts: (userId: number) => {
    const { posts } = get();
    const userPosts = posts.filter((post) => post.userId === userId);
    set({ userPosts });
  },

  createPost: async (postData) => {
    set({ loading: true });
    try {
      const newPost: Post = {
        ...postData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        likes: 0,
        likedBy: [],
      };

      const { posts } = get();
      const updatedPosts = [newPost, ...posts];

      // Save to localStorage
      const localPosts = JSON.parse(localStorage.getItem("blog-posts") || "[]");
      localPosts.unshift(newPost);
      localStorage.setItem("blog-posts", JSON.stringify(localPosts));

      set({ posts: updatedPosts, loading: false });
    } catch (error) {
      set({ error: "Failed to create post", loading: false });
    }
  },

  updatePost: async (id: number, postData) => {
    set({ loading: true });
    try {
      const { posts } = get();
      const updatedPosts = posts.map((post) =>
        post.id === id
          ? { ...post, ...postData, updatedAt: new Date().toISOString() }
          : post
      );

      // Update localStorage
      const localPosts = JSON.parse(localStorage.getItem("blog-posts") || "[]");
      const updatedLocalPosts = localPosts.map((post: Post) =>
        post.id === id
          ? { ...post, ...postData, updatedAt: new Date().toISOString() }
          : post
      );
      localStorage.setItem("blog-posts", JSON.stringify(updatedLocalPosts));

      set({ posts: updatedPosts, loading: false });
    } catch (error) {
      set({ error: "Failed to update post", loading: false });
    }
  },

  deletePost: async (id: number) => {
    set({ loading: true });
    try {
      const { posts } = get();
      const updatedPosts = posts.filter((post) => post.id !== id);

      // Update localStorage
      const localPosts = JSON.parse(localStorage.getItem("blog-posts") || "[]");
      const updatedLocalPosts = localPosts.filter(
        (post: Post) => post.id !== id
      );
      localStorage.setItem("blog-posts", JSON.stringify(updatedLocalPosts));

      set({ posts: updatedPosts, loading: false });
    } catch (error) {
      set({ error: "Failed to delete post", loading: false });
    }
  },

  likePost: (id: number, userId: number) => {
    const { posts } = get();
    const updatedPosts = posts.map((post) => {
      if (post.id === id) {
        const isLiked = post.likedBy.includes(userId);
        return {
          ...post,
          likes: isLiked ? post.likes - 1 : post.likes + 1,
          likedBy: isLiked
            ? post.likedBy.filter((uid) => uid !== userId)
            : [...post.likedBy, userId],
        };
      }
      return post;
    });

    // Update localStorage for local posts
    const localPosts = JSON.parse(localStorage.getItem("blog-posts") || "[]");
    const updatedLocalPosts = localPosts.map((post: Post) => {
      if (post.id === id) {
        const isLiked = post.likedBy.includes(userId);
        return {
          ...post,
          likes: isLiked ? post.likes - 1 : post.likes + 1,
          likedBy: isLiked
            ? post.likedBy.filter((uid) => uid !== userId)
            : [...post.likedBy, userId],
        };
      }
      return post;
    });
    localStorage.setItem("blog-posts", JSON.stringify(updatedLocalPosts));

    set({ posts: updatedPosts });
  },

  searchPosts: (query: string) => {
    const { posts } = get();
    if (!query.trim()) return posts;

    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(query.toLowerCase()) ||
        post.body.toLowerCase().includes(query.toLowerCase()) ||
        post.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );
  },

  getFilteredPosts: (query: string, tag: string) => {
    const { posts } = get();
    let filtered = posts;

    if (query.trim()) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(query.toLowerCase()) ||
          post.body.toLowerCase().includes(query.toLowerCase()) ||
          post.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      );
    }

    if (tag) {
      filtered = filtered.filter((post) => post.tags.includes(tag));
    }

    return filtered;
  },
}));
