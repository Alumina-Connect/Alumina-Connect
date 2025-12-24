import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, userDetails, logout } from "../../firebase/auth";
import { fetchPostsForDashboard, togglePostVote } from "../../firebase/data";
import { useNavigate, useLocation } from "react-router-dom";
import PostCard from "./PostCard";
import { Search, Bell, Plus, LogOut, GraduationCap } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const expandedPostId = location.state?.expandedPostId || null;

  const categoryMap = {
    Placements: "placements",
    Internships: "internships",
    "Higher Studies": "higher_studies",
    Mistakes: "mistakes",
    Projects: "projects",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await userDetails(firebaseUser.uid);
        setUser(userData);

        if (userData?.collegeName && userData?.educationTrack) {
          try {
            const relevantPosts = await fetchPostsForDashboard(
              userData.collegeName,
              userData.educationTrack
            );
            relevantPosts.sort(
              (a, b) =>
                (b.upvotes || 0) -
                (b.downvotes || 0) -
                ((a.upvotes || 0) - (a.downvotes || 0))
            );
            setPosts(relevantPosts);
          } catch (error) {
            console.error("Error fetching posts:", error);
          }
        }
      } else {
        navigate("/login");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleVote = async (postId, type) => {
    if (!user) return;
    const userId = user.uid;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.postId !== postId) return p;

        let upvotes = p.upvotes || 0;
        let downvotes = p.downvotes || 0;
        let upvotedBy = p.upvotedBy || [];
        let downvotedBy = p.downvotedBy || [];

        if (type === "up") {
          if (upvotedBy.includes(userId)) {
            upvotes--;
            upvotedBy = upvotedBy.filter((id) => id !== userId);
          } else {
            upvotes++;
            upvotedBy.push(userId);
            if (downvotedBy.includes(userId)) {
              downvotes--;
              downvotedBy = downvotedBy.filter((id) => id !== userId);
            }
          }
        } else {
          if (downvotedBy.includes(userId)) {
            downvotes--;
            downvotedBy = downvotedBy.filter((id) => id !== userId);
          } else {
            downvotes++;
            downvotedBy.push(userId);
            if (upvotedBy.includes(userId)) {
              upvotes--;
              upvotedBy = upvotedBy.filter((id) => id !== userId);
            }
          }
        }

        return {
          ...p,
          upvotes,
          downvotes,
          upvotedBy,
          downvotedBy,
        };
      })
    );

    await togglePostVote(postId, userId, type);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const filteredPosts = posts.filter((p) => {
    const matchesTab =
      activeTab === "All" || p.category === categoryMap[activeTab];
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-brand-black text-brand-green animate-pulse">
        Initializing AlumniConnect...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black font-sans">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 h-16 bg-brand-black/80 backdrop-blur-md border-b border-brand-border flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-green to-emerald-600 flex items-center justify-center">
            <GraduationCap className="text-brand-black w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-white hidden sm:block">
            AlumniConnect
          </span>
        </div>

        <div className="flex-1 max-w-xl mx-4 hidden md:block relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
          <input
            type="text"
            placeholder="Search discussions, alumni, or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-brand-dark border border-brand-border rounded-full py-2 pl-10 pr-4 text-sm text-brand-text focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-4">
          <Bell className="w-5 h-5 text-brand-muted" />

          {user?.role === "alumni" && (
            <button
              onClick={() => navigate("/create-post")}
              className="flex items-center gap-2 bg-brand-green text-brand-black px-4 py-2 rounded-full text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              New Post
            </button>
          )}

          <div className="flex items-center gap-3 group cursor-pointer relative">
            <div className="w-8 h-8 rounded-full bg-brand-card flex items-center justify-center text-brand-green font-bold">
              {user?.fullName?.[0]}
            </div>
            <div className="absolute right-0 top-full mt-2 w-32 bg-brand-card border border-brand-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-1">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-brand-border rounded-md"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back,{" "}
            <span className="text-brand-green">
              {user?.fullName?.split(" ")[0]}
            </span>
          </h1>
          <p className="text-brand-muted text-sm">
            Viewing updates from{" "}
            <span className="text-brand-text font-medium">
              {user?.collegeName}
            </span>
          </p>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {[
            "All",
            "Placements",
            "Internships",
            "Higher Studies",
            "Mistakes",
            "Projects",
          ].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                if (tab === "Projects") {
                  navigate("/projects");
                } else {
                  setActiveTab(tab);
                }
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium border ${
                activeTab === tab
                  ? "bg-brand-green/10 border-brand-green text-brand-green"
                  : "bg-brand-card border-brand-border text-brand-muted"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* POSTS */}
        <div className="space-y-6">
          {filteredPosts.length === 0 ? (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center">
              <Search className="w-8 h-8 text-brand-muted mx-auto mb-4" />
              <h3 className="text-white font-bold text-lg">
                No posts found
              </h3>
            </div>
          ) : (
            filteredPosts.map((post) => (
              <PostCard
                key={post.postId}
                post={post}
                currentUser={user}
                onVote={handleVote}
                defaultOpen={post.postId === expandedPostId}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
