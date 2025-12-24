import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/login/LoginPage";
import SignupPage from "./pages/login/SignupPage";
import Dashboard from "./pages/dashboard/dashboard";

import AlProfile from "./pages/profile/Alumniprofile";
import StudentProfile from "./pages/profile/Studentprofile";

import CreatePost from "./pages/post/CreatePost";
import CreateComment from "./pages/comment/CreateComment";
import ShowComments from "./pages/comment/ShowComments";

import QuestionsPage from "./pages/question/QuestionPage";
import AnswersPage from "./pages/answer/AnswerPage";

import ProjectPage from "./pages/project/ProjectPage";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* AUTH */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* PROFILES */}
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

        {/* POSTS */}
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

        <Route
          path="/posts/:postId/comments"
          element={
            <ProtectedRoute>
              <ShowComments />
            </ProtectedRoute>
          }
        />

        {/* Q&A */}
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

        {/* PROJECTS (UNIFIED PAGE) */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <ProjectPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
