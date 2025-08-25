import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Plus,
  Search,
  TrendingUp,
  Users,
  MessageSquare,
  Image as ImageIcon,
  X,
  Hash,
} from "lucide-react";
import Post from "./Post";
import { Link } from "react-router-dom";

interface PostData {
  id: string;
  author: string;
  avatar: string;
  timestamp: string;
  content: string;
  image?: string;
  tags: string[];
  likes: number;
  comments: any[];
  isLiked?: boolean;
}

const mockPosts: PostData[] = [
  {
    id: "1",
    author: "Alex Thompson",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alex",
    timestamp: "2 hours ago",
    content:
      "Just analyzed $TSLA's latest delivery numbers. The Q4 performance exceeded expectations, but I'm watching the margin trends closely. The competition in EV space is heating up! 🚗⚡",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
    tags: ["TSLA", "EV", "bullish", "earnings"],
    likes: 42,
    comments: [
      {
        id: "1",
        author: "Sarah Chen",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
        content:
          "Great analysis! The competition is definitely intensifying, but Tesla's charging network advantage is still significant.",
        timestamp: "1 hour ago",
      },
    ],
  },
  {
    id: "2",
    author: "Maria Rodriguez",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria",
    timestamp: "4 hours ago",
    content:
      "Fed meeting tomorrow - expecting a 25bps cut. This could be the catalyst for a year-end rally. Tech stocks looking particularly attractive at these levels. What's your take?",
    tags: ["Fed", "rates", "tech", "rally"],
    likes: 28,
    comments: [],
  },
  {
    id: "3",
    author: "David Kim",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
    timestamp: "6 hours ago",
    content:
      "$NVDA breaking out of its consolidation pattern. The AI narrative is far from over, and with data center demand still strong, I see this heading to new highs. Position sizing is key though!",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=600&q=80",
    tags: ["NVDA", "AI", "breakout", "bullish"],
    likes: 67,
    comments: [
      {
        id: "1",
        author: "Jennifer Liu",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jennifer",
        content:
          "Agreed on the breakout, but valuations are getting stretched. I'm taking some profits here.",
        timestamp: "3 hours ago",
      },
      {
        id: "2",
        author: "Robert Wilson",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=robert",
        content:
          "The data center buildout cycle has years to run. This is just the beginning.",
        timestamp: "2 hours ago",
      },
    ],
  },
];

export default function DiscoveryPage() {
  const [posts, setPosts] = useState<PostData[]>(mockPosts);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newPost, setNewPost] = useState({
    content: "",
    image: "",
    tags: "" as string,
  });
  const [filteredPosts, setFilteredPosts] = useState<PostData[]>(mockPosts);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setFilteredPosts(posts);
      return;
    }

    const filtered = posts.filter(
      (post) =>
        post.content.toLowerCase().includes(term.toLowerCase()) ||
        post.author.toLowerCase().includes(term.toLowerCase()) ||
        post.tags.some((tag) => tag.toLowerCase().includes(term.toLowerCase())),
    );
    setFilteredPosts(filtered);
  };

  const handleCreatePost = () => {
    if (!newPost.content.trim()) return;

    const tags = newPost.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const post: PostData = {
      id: Date.now().toString(),
      author: "You",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=you",
      timestamp: "Just now",
      content: newPost.content,
      image: newPost.image || undefined,
      tags,
      likes: 0,
      comments: [],
      isLiked: false,
    };

    const updatedPosts = [post, ...posts];
    setPosts(updatedPosts);
    setFilteredPosts(updatedPosts);
    setNewPost({ content: "", image: "", tags: "" });
    setIsCreateOpen(false);
  };

  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = posts.reduce(
    (sum, post) => sum + post.comments.length,
    0,
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/" className="flex items-center space-x-2">
                <TrendingUp className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">StockHub Discovery</h1>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/stocks">
                <Button variant="outline" size="sm">
                  Stock Dashboard
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredPosts.length}</div>
              <p className="text-xs text-muted-foreground">
                Community insights
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalLikes}</div>
              <p className="text-xs text-muted-foreground">
                Community engagement
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Users
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1.2k</div>
              <p className="text-xs text-muted-foreground">Online now</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Create */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search posts, users, or tags..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Share Your Market Insights</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=you"
                      alt="You"
                    />
                    <AvatarFallback>Y</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-4">
                    <Textarea
                      placeholder="What's your take on the market today? Share your analysis, insights, or questions..."
                      value={newPost.content}
                      onChange={(e) =>
                        setNewPost({ ...newPost, content: e.target.value })
                      }
                      className="min-h-[120px] resize-none"
                    />

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Add image URL (optional)"
                          value={newPost.image}
                          onChange={(e) =>
                            setNewPost({ ...newPost, image: e.target.value })
                          }
                          className="text-sm"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Hash className="h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Add tags (comma separated): AAPL, bullish, earnings"
                          value={newPost.tags}
                          onChange={(e) =>
                            setNewPost({ ...newPost, tags: e.target.value })
                          }
                          className="text-sm"
                        />
                      </div>
                    </div>

                    {newPost.image && (
                      <div className="relative">
                        <img
                          src={newPost.image}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={() => setNewPost({ ...newPost, image: "" })}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}

                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsCreateOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreatePost}
                        disabled={!newPost.content.trim()}
                      >
                        Post
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Posts Feed */}
        <div className="space-y-6">
          {filteredPosts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No posts found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm
                    ? "Try adjusting your search terms"
                    : "Be the first to share your market insights!"}
                </p>
                {!searchTerm && (
                  <Button onClick={() => setIsCreateOpen(true)}>
                    Create First Post
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredPosts.map((post) => <Post key={post.id} {...post} />)
          )}
        </div>
      </div>
    </div>
  );
}
