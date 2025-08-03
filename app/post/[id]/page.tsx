"use client";

import { useEffect, useState } from "react";
import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share,
  ArrowLeft,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { Post } from "@/store/posts-store";

export default function PostPage() {
  const params = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const { posts, handleLike } = usePosts();
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const postId = Number.parseInt(params?.id as string);

  useEffect(() => {
    const foundPost = posts.find((p) => p.id === postId);
    setPost(foundPost || null);
  }, [posts, postId]);

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Post not found</h1>
            <Button asChild>
              <Link href="/">Go back home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isLiked = user ? post.likedBy.includes(user.id) : false;
  const isOwner = user?.id === post.userId;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.body.substring(0, 100) + "...",
          url: window.location.href,
        });
      } catch (err) {
        console.log("Error sharing:", err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>

        <article className="prose prose-lg max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>
                    {post.author?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {post.author || `User ${post.userId}`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(post.createdAt)} · {post.readTime} min read
                  </p>
                </div>
              </div>

              {isOwner && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/edit/${post.id}`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Link>
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </header>

          <div className="mb-8">
            <div className="whitespace-pre-wrap leading-relaxed text-lg">
              {post.body}
            </div>
          </div>

          <Separator className="my-8" />

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => isAuthenticated && handleLike(post.id)}
                className={`${
                  isLiked ? "text-red-500" : ""
                } hover:text-red-500`}
                disabled={!isAuthenticated}
              >
                <Heart
                  className={`h-5 w-5 mr-2 ${isLiked ? "fill-current" : ""}`}
                />
                {post.likes}
              </Button>

              <Button variant="ghost" size="sm">
                <MessageCircle className="h-5 w-5 mr-2" />0
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Bookmark className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
