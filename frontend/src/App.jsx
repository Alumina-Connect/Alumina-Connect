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
import QuestionsPage from "./pages/question/QuestionPage";
import AnswersPage from "./pages/answer/AnswerPage";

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
              <Dashboard />
            </ProtectedRoute>
          }
        />
        
        [cite_start]{/* REMOVED DUPLICATE /alumni-profile ROUTE [cite: 26, 27] */}
        <Route
          path="/alumni-profile"
          element={
            <ProtectedRoute>
              <AlProfile />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/student-profile"
          element={
            <ProtectedRoute>
              <StudentProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-post"
          element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          }
        />

        <Route
          path="/posts/:postId/create-comment"
          element={
            <ProtectedRoute>
              <CreateComment />
            </ProtectedRoute>
          }
        />

        {/* This route is optional now since we view comments inside the Dashboard, 
            [cite_start]but it is good to keep for direct linking if needed. [cite: 31] */}
        <Route
          path="/posts/:postId/comments"
          element={
            <ProtectedRoute>
              <ShowComments />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/questions"
          element={
            <ProtectedRoute>
              <QuestionsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/answers"
          element={
            <ProtectedRoute>
              <AnswersPage />
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
  );
}
export default App;