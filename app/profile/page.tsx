"use client";

import { useEffect, useState } from "react";
import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/protected-route";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { PenTool, Heart, BookOpen, Calendar } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/post-card";

export default function ProfilePage() {
  const { posts, getUserPosts, userPosts } = usePosts();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalViews: 0,
  });

  useEffect(() => {
    if (user) {
      getUserPosts();
    }
  }, [user, getUserPosts]);

  useEffect(() => {
    if (user) {
      const myPosts = posts.filter((post) => post.userId === user.id);
      const totalLikes = myPosts.reduce((sum, post) => sum + post.likes, 0);

      setStats({
        totalPosts: myPosts.length,
        totalLikes,
        totalViews: myPosts.length * 50,
      });
    }
  }, [posts, user]);

  const likedPosts = posts.filter(
    (post) => user && post.likedBy.includes(user.id)
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Profile Header */}
            <Card className="mb-8">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback className="text-2xl">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h1 className="text-3xl font-bold mb-2">{user?.name}</h1>
                    <p className="text-muted-foreground mb-4">
                      @{user?.username}
                    </p>
                    <p className="text-muted-foreground mb-4">
                      Member since{" "}
                      {user ? formatDate(new Date().toISOString()) : ""}
                    </p>

                    <div className="flex flex-wrap gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        <span>{stats.totalPosts} Posts</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4" />
                        <span>{stats.totalLikes} Likes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{stats.totalViews} Views</span>
                      </div>
                    </div>
                  </div>

                  <Button asChild>
                    <Link href="/create">
                      <PenTool className="h-4 w-4 mr-2" />
                      Write Story
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Content Tabs */}
            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="posts">
                  My Posts ({stats.totalPosts})
                </TabsTrigger>
                <TabsTrigger value="liked">
                  Liked ({likedPosts.length})
                </TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="posts" className="mt-6">
                {userPosts.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <PenTool className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">
                        No posts yet
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        Start sharing your thoughts and stories with the world.
                      </p>
                      <Button asChild>
                        <Link href="/create">Create Your First Post</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {userPosts.map((post, index) => (
                      <PostCard key={index} post={post} showActions={true} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="liked" className="mt-6">
                {likedPosts.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">
                        No liked posts yet
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        Explore posts and like the ones you enjoy.
                      </p>
                      <Button asChild>
                        <Link href="/">Discover Posts</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {likedPosts.map((post, index) => (
                      <PostCard key={index} post={post} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="analytics" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Total Posts
                      </CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {stats.totalPosts}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Stories published
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Total Likes
                      </CardTitle>
                      <Heart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {stats.totalLikes}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Across all posts
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Estimated Views
                      </CardTitle>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {stats.totalViews}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Estimated reach
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Popular Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(
                        new Set(userPosts.flatMap((post) => post.tags))
                      ).map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
