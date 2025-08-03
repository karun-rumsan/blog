"use client"

import { usePostsStore } from "@/store/posts-store"
import { useAuth } from "./use-auth"
import { useEffect, useCallback } from "react"

export const usePosts = () => {
  const {
    posts,
    userPosts,
    loading,
    error,
    fetchPosts,
    fetchUserPosts,
    createPost,
    updatePost,
    deletePost,
    likePost,
    getFilteredPosts,
  } = usePostsStore()

  const { user } = useAuth()

  // Memoize fetchPosts to prevent infinite loops
  const memoizedFetchPosts = useCallback(() => {
    fetchPosts()
  }, [fetchPosts])

  useEffect(() => {
    if (posts.length === 0) {
      memoizedFetchPosts()
    }
  }, [memoizedFetchPosts, posts.length])

  const handleLike = useCallback(
    (postId: number) => {
      if (user) {
        likePost(postId, user.id)
      }
    },
    [user, likePost],
  )

  const getUserPosts = useCallback(() => {
    if (user) {
      fetchUserPosts(user.id)
    }
  }, [user, fetchUserPosts])

  return {
    posts,
    userPosts,
    loading,
    error,
    createPost,
    updatePost,
    deletePost,
    handleLike,
    getUserPosts,
    getFilteredPosts,
  }
}
