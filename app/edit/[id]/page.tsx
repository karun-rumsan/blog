"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/protected-route";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// 🧩 Zod schema
const schema = z.object({
  title: z.string().min(1, "Title is required"),
  body: z.string().min(1, "Content is required"),
});

type FormData = z.infer<typeof schema>;

export default function EditPostPage() {
  const params = useParams();
  const postId = Number.parseInt(params.id as string);

  const { posts, updatePost } = usePosts();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [postLoading, setPostLoading] = useState(true);

  // ⛳ RHF setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const body = watch("body") || "";

  // 🧠 Load post data
  useEffect(() => {
    const post = posts.find((p) => p.id === postId);

    if (post) {
      if (post.userId !== user?.id) {
        toast({
          title: "Access denied",
          description: "You can only edit your own posts.",
          variant: "destructive",
        });
        router.push("/");
        return;
      }

      setValue("title", post.title);
      setValue("body", post.body);
      setTags(post.tags || []);
      setPostLoading(false);
    } else if (posts.length > 0) {
      toast({
        title: "Post not found",
        description: "The post you are trying to edit does not exist.",
        variant: "destructive",
      });
      router.push("/");
    }
  }, [posts, postId, user, router, toast, setValue]);

  // 🏷️ Tag management
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !tags.includes(tag)) {
        setTags([...tags, tag]);
        setTagInput("");
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const calculateReadTime = (text: string) => {
    const wordsPerMinute = 200;
    const wordCount = text.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  // 📤 Submit handler
  const onSubmit = async (data: FormData) => {
    if (!user) return;

    setLoading(true);
    try {
      await updatePost(postId, {
        title: data.title,
        body: data.body,
        tags: tags.length > 0 ? tags : ["general"],
        readTime: calculateReadTime(data.body),
      });

      toast({
        title: "Post updated!",
        description: "Your post has been updated successfully.",
      });

      router.push("/profile");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update post. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (postLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <Navbar />
          <div className="flex items-center justify-center min-h-[50vh]">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Edit Post</CardTitle>
            </CardHeader>

            <form onSubmit={handleSubmit(onSubmit)}>
              <CardContent className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter your post title..."
                    {...register("title")}
                    className="text-lg"
                  />
                  {errors.title && (
                    <p className="text-sm text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                {/* Body */}
                <div className="space-y-2">
                  <Label htmlFor="body">Content</Label>
                  <Textarea
                    id="body"
                    placeholder="Tell your story..."
                    {...register("body")}
                    className="min-h-[200px] resize-none"
                  />
                  {errors.body && (
                    <p className="text-sm text-destructive">
                      {errors.body.message}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Estimated read time: {calculateReadTime(body)} min
                  </p>
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    placeholder="Add tags (press Enter or comma to add)..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                  />

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="flex items-center gap-1"
                        >
                          {tag}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-destructive"
                            onClick={() => removeTag(tag)}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Update Post
                  </Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </main>
      </div>
    </ProtectedRoute>
  );
}
