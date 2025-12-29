import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, userDetails, logout } from "../../firebase/auth";
import { fetchPostsForDashboard, togglePostVote } from "../../firebase/data";
import { useNavigate, useLocation } from "react-router-dom";
import PostCard from "./PostCard";
import { Search, Bell, Plus, LogOut, GraduationCap, AlertCircle, User } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [profileIncomplete, setProfileIncomplete] = useState(false);

  const expandedPostId = location.state?.expandedPostId || null;

  const categoryMap = {
    Placements: "placements",
    Internships: "internships",
    "Higher Studies": "higher_studies",
    Mistakes: "mistakes",
    Projects: "projects",
  };

  // ✅ Helper function to check if profile is complete
  const isProfileComplete = (userData) => {
    if (!userData) return false;
    
    // Critical fields that MUST be present
    const hasBasicInfo = 
      userData.fullName && 
      userData.collegeName && 
      userData.educationTrack && 
      userData.role;
    
    return hasBasicInfo;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await userDetails(firebaseUser.uid);
        
        // ✅ Check if profile is complete
        if (!isProfileComplete(userData)) {
          setProfileIncomplete(true);
          
          // Redirect to appropriate profile page based on role
          const role = userData?.role;
          if (role === "student") {
            navigate("/student-profile", { 
              state: { 
                userType: "student", 
                isNewUser: false,
                message: "Please complete your profile to access the dashboard." 
              } 
            });
          } else if (role === "alumni") {
            navigate("/alumni-profile", { 
              state: { 
                userType: "alumni", 
                isNewUser: false,
                message: "Please complete your profile to access the dashboard." 
              } 
            });
          } else {
            // No role set - redirect to signup
            navigate("/signup", {
              state: {
                message: "Please select your role and complete your profile."
              }
            });
          }
          setLoading(false);
          return;
        }

        // Add uid to userData
        setUser({ ...userData, uid: firebaseUser.uid });

        // Fetch posts only if profile is complete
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

  // ✅ Handler to complete profile
  const handleCompleteProfile = () => {
    if (user?.role === "student") {
      navigate("/student-profile", { 
        state: { userType: "student", isNewUser: false } 
      });
    } else if (user?.role === "alumni") {
      navigate("/alumni-profile", { 
        state: { userType: "alumni", isNewUser: false } 
      });
    } else {
      navigate("/signup");
    }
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
              {user?.fullName?.[0] || "?"}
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
        {/* ✅ Profile Incomplete Warning Banner (if bypassed) */}
        {profileIncomplete && (
          <div className="mb-6 bg-yellow-500/10 border-2 border-yellow-500/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-yellow-400 font-bold text-lg mb-2">
                  Profile Incomplete
                </h3>
                <p className="text-yellow-100 text-sm mb-4">
                  You need to complete your profile to access the full dashboard and connect with your community.
                </p>
                <button
                  onClick={handleCompleteProfile}
                  className="bg-yellow-400 text-brand-black px-6 py-2 rounded-full font-bold text-sm hover:bg-yellow-300 transition-colors"
                >
                  Complete Profile Now
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back,{" "}
            <span className="text-brand-green">
              {user?.fullName?.split(" ")[0] || "User"}
            </span>
          </h1>
          <p className="text-brand-muted text-sm">
            {user?.collegeName ? (
              <>
                Viewing updates from{" "}
                <span className="text-brand-text font-medium">
                  {user.collegeName}
                </span>
              </>
            ) : (
              <span className="text-yellow-400">
                Complete your profile to see relevant updates
              </span>
            )}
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
            "Questions",
            "Common Queries"
          ].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                if (tab === "Projects") {
                  navigate("/projects");
                } else if (tab === "Questions") {
                  navigate("/questions");
                } else if (tab === "Common Queries") {
                  navigate("/answers");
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
            // ✅ Enhanced Empty State
            <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center">
              {profileIncomplete ? (
                // Show profile completion message
                <>
                  <AlertCircle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                  <h3 className="text-white font-bold text-xl mb-3">
                    Complete Your Profile
                  </h3>
                  <p className="text-brand-muted mb-6 max-w-md mx-auto">
                    To see posts and connect with your college community, please complete your {user?.role || "profile"} profile with your college details and education track.
                  </p>
                  <button
                    onClick={handleCompleteProfile}
                    className="inline-flex items-center gap-2 bg-brand-green text-brand-black px-6 py-3 rounded-full font-bold hover:bg-emerald-400 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    {user?.role === "student" ? "Complete Student Profile" : 
                     user?.role === "alumni" ? "Complete Alumni Profile" : 
                     "Complete Profile"}
                  </button>
                </>
              ) : (
                // Show regular no posts message
                <>
                  <Search className="w-12 h-12 text-brand-muted mx-auto mb-4 opacity-50" />
                  <h3 className="text-white font-bold text-lg mb-2">
                    No posts found
                  </h3>
                  <p className="text-brand-muted text-sm">
                    {searchQuery 
                      ? `No results for "${searchQuery}". Try a different search term.`
                      : `No ${activeTab === "All" ? "" : activeTab.toLowerCase()} posts available from your college yet.`}
                  </p>
                </>
              )}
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
