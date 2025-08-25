import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Heart,
  MessageCircle,
  Share2,
  Send,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface PostProps {
  id: string;
  author: string;
  avatar: string;
  timestamp: string;
  content: string;
  image?: string;
  tags: string[];
  likes: number;
  comments: Comment[];
  isLiked?: boolean;
}

export default function Post({
  id = "1",
  author = "John Trader",
  avatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
  timestamp = "2 hours ago",
  content = "Just analyzed $AAPL's latest earnings report. The revenue growth is impressive, but I'm concerned about the margin compression in their services segment. What are your thoughts on the upcoming iPhone cycle?",
  image = "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=80",
  tags = ["AAPL", "earnings", "bullish"],
  likes = 24,
  comments = [
    {
      id: "1",
      author: "Sarah Chen",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
      content:
        "Great analysis! I agree about the margin concerns, but their ecosystem lock-in is still strong.",
      timestamp: "1 hour ago",
    },
    {
      id: "2",
      author: "Mike Johnson",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mike",
      content:
        "The iPhone 15 cycle should help with hardware revenue. I'm staying long.",
      timestamp: "45 minutes ago",
    },
  ],
  isLiked = false,
}: PostProps) {
  const [liked, setLiked] = useState(isLiked);
  const [likeCount, setLikeCount] = useState(likes);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [postComments, setPostComments] = useState(comments);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
  };

  const handleComment = () => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        author: "You",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=you",
        content: newComment,
        timestamp: "Just now",
      };
      setPostComments([...postComments, comment]);
      setNewComment("");
    }
  };

  const getTagColor = (tag: string) => {
    if (tag.startsWith("$") || /^[A-Z]{1,5}$/.test(tag)) {
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    }
    if (["bullish", "buy", "long"].includes(tag.toLowerCase())) {
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    }
    if (["bearish", "sell", "short"].includes(tag.toLowerCase())) {
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    }
    return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
  };

  const getTagIcon = (tag: string) => {
    if (["bullish", "buy", "long"].includes(tag.toLowerCase())) {
      return <TrendingUp className="h-3 w-3" />;
    }
    if (["bearish", "sell", "short"].includes(tag.toLowerCase())) {
      return <TrendingDown className="h-3 w-3" />;
    }
    return null;
  };

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-start space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={avatar} alt={author} />
            <AvatarFallback>
              {author
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-sm">{author}</h3>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{timestamp}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-4">
        {/* Post Content */}
        <p className="text-sm leading-relaxed">{content}</p>

        {/* Post Image */}
        {image && (
          <div className="rounded-lg overflow-hidden">
            <img
              src={image}
              alt="Post image"
              className="w-full h-64 object-cover"
            />
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                getTagColor(tag),
              )}
            >
              {getTagIcon(tag)}
              {tag.startsWith("$") ? tag : `#${tag}`}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={cn(
                "flex items-center space-x-1 text-xs",
                liked && "text-red-500",
              )}
            >
              <Heart className={cn("h-4 w-4", liked && "fill-current")} />
              <span>{likeCount}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1 text-xs"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{postComments.length}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="flex items-center space-x-1 text-xs"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="space-y-4 pt-4 border-t">
            {/* Existing Comments */}
            <div className="space-y-3">
              {postComments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.avatar} alt={comment.author} />
                    <AvatarFallback>
                      {comment.author
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="bg-muted rounded-lg px-3 py-2">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-xs">
                          {comment.author}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="text-xs">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="flex space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=you"
                  alt="You"
                />
                <AvatarFallback>Y</AvatarFallback>
              </Avatar>
              <div className="flex-1 flex space-x-2">
                <Input
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleComment()}
                  className="text-xs"
                />
                <Button
                  size="sm"
                  onClick={handleComment}
                  disabled={!newComment.trim()}
                >
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
