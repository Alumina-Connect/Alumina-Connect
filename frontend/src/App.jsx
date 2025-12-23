import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import SignupPage from "./pages/login/SignupPage";
import Dashboard from "./pages/dashboard/dashboard";
import AlProfile from "./pages/profile/Alumniprofile";
import StudentProfile from "./pages/profile/Studentprofile";
import LoginPage from "./pages/login/LoginPage";
import CreatePost from "./pages/post/CreatePost";
import CreateComment from "./pages/comment/CreateComment";
import ShowComments from "./pages/comment/ShowComments";
// 1. Import your ProtectedRoute component
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Default route goes to Login */}
        <Route path="/" element={<LoginPage />} />

        {/* Specific Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Signup Route */}
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              {" "}
              <Dashboard />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/alumni-profile"
          element={
            <ProtectedRoute>
              {" "}
              <AlProfile />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/alumni-profile"
          element={
            <ProtectedRoute>
              {" "}
              <AlProfile />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/student-profile"
          element={
            <ProtectedRoute>
              {" "}
              <StudentProfile />{" "}
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-post"
          element={
            <ProtectedRoute>
              {" "}
              <CreatePost />{" "}
            </ProtectedRoute>
          }
        />

        {/* <Route
          path="/show-posts"
          element={ <ProtectedRoute> <ShowPosts /> </ProtectedRoute> }
        /> */}

        <Route
          path="/posts/:postId/create-comment"
          element={
            <ProtectedRoute>
              {" "}
              <CreateComment />{" "}
            </ProtectedRoute>
          }
        />

        <Route
          path="/posts/:postId/comments"
          element={
            <ProtectedRoute>
              <ShowComments />
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
  );
}
export default App;
