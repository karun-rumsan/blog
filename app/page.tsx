"use client";

import type React from "react";

import { useEffect, useState, useMemo } from "react";
import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PostCard } from "@/components/post-card";

export default function HomePage() {
  const { posts, loading, getFilteredPosts } = usePosts();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const searchParams = useSearchParams();

  // Initialize search query from URL
  useEffect(() => {
    const searchFromUrl = searchParams.get("search");
    if (searchFromUrl) {
      setSearchQuery(searchFromUrl);
    }
  }, [searchParams]);

  // Memoize filtered posts to prevent infinite loops
  const filteredPosts = useMemo(() => {
    return getFilteredPosts(searchQuery, selectedTag);
  }, [posts, searchQuery, selectedTag, getFilteredPosts]);

  const allTags = useMemo(() => {
    return Array.from(new Set(posts.flatMap((post) => post.tags)));
  }, [posts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {!isAuthenticated && (
          <div className="text-center py-12 mb-8 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg">
            <h1 className="text-4xl font-bold mb-4">Welcome to BlogSpace</h1>
            <p className="text-xl text-muted-foreground mb-6">
              Discover amazing stories, thinking, and expertise from writers on
              any topic.
            </p>
            <Button asChild size="lg">
              <Link href="/register">Start Reading</Link>
            </Button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3">
            <div className="mb-6">
              <form
                onSubmit={handleSearch}
                className="flex gap-2 mb-4 md:hidden"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    type="search"
                    placeholder="Search posts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button type="submit">Search</Button>
              </form>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedTag === "" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTag("")}
                >
                  All
                </Button>
                {allTags.map((tag) => (
                  <Button
                    key={tag}
                    variant={selectedTag === tag ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedTag(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold mb-2">No posts found</h3>
                <p className="text-muted-foreground">
                  {searchQuery || selectedTag
                    ? "Try adjusting your search or filter criteria."
                    : "Be the first to create a post!"}
                </p>
                {isAuthenticated && (
                  <Button asChild className="mt-4">
                    <Link href="/create">Create Post</Link>
                  </Button>
                )}
              </div>
            ) : (
              <div>
                {filteredPosts.map((post, index) => (
                  <PostCard key={index} post={post} />
                ))}
              </div>
            )}
          </div>

          <div className="lg:w-1/3">
            <div className="sticky top-24">
              <div className="bg-card rounded-lg p-6 mb-6">
                <h3 className="font-semibold mb-4">Trending Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {allTags.slice(0, 10).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                      onClick={() => setSelectedTag(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {isAuthenticated && (
                <div className="bg-card rounded-lg p-6">
                  <h3 className="font-semibold mb-4">Quick Actions</h3>
                  <div className="space-y-2">
                    <Button
                      asChild
                      className="w-full bg-transparent"
                      variant="outline"
                    >
                      <Link href="/create">Write a Story</Link>
                    </Button>
                    <Button
                      asChild
                      className="w-full bg-transparent"
                      variant="outline"
                    >
                      <Link href="/profile">View Your Posts</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
