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
    "Placements": "placements",
    "Internships": "internships",
    "Higher Studies": "higher_studies",
    "Mistakes": "mistakes",
    "Projects": "projects"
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
            relevantPosts.sort((a,b) => ((b.upvotes||0) - (b.downvotes||0)) - ((a.upvotes||0) - (a.downvotes||0)));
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

    setPosts(prev => prev.map(p => {
      if (p.postId !== postId) return p;

      let newUpvotes = p.upvotes || 0;
      let newDownvotes = p.downvotes || 0;
      let newUpvotedBy = p.upvotedBy || [];
      let newDownvotedBy = p.downvotedBy || [];

      if (type === 'up') {
        if (newUpvotedBy.includes(userId)) {
           newUpvotes--;
           newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
        } else {
           newUpvotes++;
           newUpvotedBy = [...newUpvotedBy, userId];
           if (newDownvotedBy.includes(userId)) {
              newDownvotes--;
              newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
           }
        }
      } else {
        if (newDownvotedBy.includes(userId)) {
           newDownvotes--;
           newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
        } else {
           newDownvotes++;
           newDownvotedBy = [...newDownvotedBy, userId];
           if (newUpvotedBy.includes(userId)) {
              newUpvotes--;
              newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
           }
        }
      }

      return {
        ...p,
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        upvotedBy: newUpvotedBy,
        downvotedBy: newDownvotedBy
      };
    }));

    await togglePostVote(postId, userId, type);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const filteredPosts = posts.filter(p => {
    const matchesTab = activeTab === "All" || p.category === categoryMap[activeTab];
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (loading) return <div className="flex h-screen items-center justify-center bg-brand-black text-brand-green animate-pulse">Initializing AlumniConnect...</div>;

  return (
    <div className="min-h-screen bg-brand-black font-sans selection:bg-brand-green selection:text-brand-black">
      
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 h-16 bg-brand-black/80 backdrop-blur-md border-b border-brand-border flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-green to-emerald-600 flex items-center justify-center shadow-lg shadow-green-900/20">
            <GraduationCap className="text-brand-black w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white hidden sm:block">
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
            className="w-full bg-brand-dark border border-brand-border rounded-full py-2 pl-10 pr-4 text-sm text-brand-text focus:outline-none focus:border-brand-green/50 transition-colors"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="text-brand-muted hover:text-white transition-colors relative">
            <Bell className="w-5 h-5" />
          </button>
          
          {user?.role === 'alumni' && (
            <button 
              onClick={() => navigate('/create-post')}
              className="flex items-center gap-2 bg-brand-green text-brand-black px-4 py-2 rounded-full text-sm font-bold hover:bg-emerald-400 transition-all shadow-[0_0_15px_rgba(74,222,128,0.3)] hover:shadow-[0_0_25px_rgba(74,222,128,0.5)]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Post</span>
            </button>
          )}

          <div className="h-8 w-[1px] bg-brand-border mx-1"></div>

          <div className="flex items-center gap-3 group cursor-pointer relative">
             <div className="w-8 h-8 rounded-full bg-brand-card border border-brand-border flex items-center justify-center text-brand-green font-bold text-sm">
                {user?.fullName?.[0]}
             </div>
             
             <div className="absolute right-0 top-full mt-2 w-32 bg-brand-card border border-brand-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-1">
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-brand-border rounded-md">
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
             Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-green to-teal-400">{user?.fullName?.split(' ')[0]}</span>
           </h1>
           <p className="text-brand-muted text-sm">
             Viewing updates from <span className="text-brand-text font-medium">{user?.collegeName}</span>
           </p>
        </div>

        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
          {["All", "Placements", "Internships", "Higher Studies", "Mistakes", "Projects"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                activeTab === tab 
                  ? "bg-brand-green/10 border-brand-green text-brand-green shadow-[0_0_10px_rgba(74,222,128,0.1)]" 
                  : "bg-brand-card border-brand-border text-brand-muted hover:border-brand-muted/50 hover:text-brand-text"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {filteredPosts.length === 0 ? (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center">
               <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-dark mb-4">
                  <Search className="w-8 h-8 text-brand-muted" />
               </div>
               <h3 className="text-white font-bold text-lg">No posts found</h3>
            </div>
          ) : (
            filteredPosts.map(post => (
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