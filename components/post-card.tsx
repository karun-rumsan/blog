"use client"

import type { Post } from "@/store/posts-store"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Heart, MessageCircle, Bookmark, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { usePosts } from "@/hooks/use-posts"
import Link from "next/link"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"

interface PostCardProps {
  post: Post
  showActions?: boolean
}

export function PostCard({ post, showActions = false }: PostCardProps) {
  const { user, isAuthenticated } = useAuth()
  const { handleLike, deletePost } = usePosts()
  const { toast } = useToast()

  const isLiked = user ? post.likedBy.includes(user.id) : false
  const isOwner = user?.id === post.userId

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      await deletePost(post.id)
      toast({
        title: "Post deleted",
        description: "Your post has been successfully deleted.",
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <Card className="mb-6 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{post.author?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{post.author || `User ${post.userId}`}</p>
              <p className="text-xs text-muted-foreground">
                {formatDate(post.createdAt)} · {post.readTime} min read
              </p>
            </div>
          </div>

          {showActions && isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/edit/${post.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <Link href={`/post/${post.id}`} className="block hover:opacity-80 transition-opacity">
          <h2 className="text-xl font-bold mb-2 line-clamp-2">{post.title}</h2>
          <p className="text-muted-foreground line-clamp-3 mb-3">{post.body}</p>
        </Link>

        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="pt-3 border-t">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => isAuthenticated && handleLike(post.id)}
              className={`${isLiked ? "text-red-500" : ""} hover:text-red-500`}
              disabled={!isAuthenticated}
            >
              <Heart className={`h-4 w-4 mr-1 ${isLiked ? "fill-current" : ""}`} />
              {post.likes}
            </Button>

            <Button variant="ghost" size="sm">
              <MessageCircle className="h-4 w-4 mr-1" />0
            </Button>
          </div>

          <Button variant="ghost" size="sm">
            <Bookmark className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
