import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import UploadModal from './components/UploadModal';
import CommentModal from './components/CommentModal';
import FeedPage from './pages/FeedPage';
import ExplorePage from './pages/ExplorePage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activeCommentPost, setActiveCommentPost] = useState(null);
  const [newCreatedPost, setNewCreatedPost] = useState(null);

  const handlePostCreated = (post) => {
    setNewCreatedPost(post);
  };

  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
            {/* Top Navigation */}
            <Navbar onOpenUpload={() => setIsUploadOpen(true)} />

            <div className="flex-1 max-w-7xl w-full mx-auto flex">
              {/* Desktop Left Navigation Sidebar */}
              <Sidebar onOpenUpload={() => setIsUploadOpen(true)} />

              {/* Main Dynamic View Content */}
              <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
                <Routes>
                  <Route
                    path="/"
                    element={
                      <FeedPage
                        onOpenComments={(post) => setActiveCommentPost(post)}
                        createdPost={newCreatedPost}
                      />
                    }
                  />
                  <Route
                    path="/reels"
                    element={
                      <FeedPage
                        onOpenComments={(post) => setActiveCommentPost(post)}
                        createdPost={newCreatedPost}
                      />
                    }
                  />
                  <Route
                    path="/explore"
                    element={<ExplorePage onOpenComments={(post) => setActiveCommentPost(post)} />}
                  />
                  <Route path="/search" element={<SearchPage />} />
                  <Route
                    path="/profile/:username"
                    element={<ProfilePage onOpenComments={(post) => setActiveCommentPost(post)} />}
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>

            {/* Global Modals */}
            <UploadModal
              isOpen={isUploadOpen}
              onClose={() => setIsUploadOpen(false)}
              onPostCreated={handlePostCreated}
            />

            <CommentModal
              post={activeCommentPost}
              isOpen={Boolean(activeCommentPost)}
              onClose={() => setActiveCommentPost(null)}
            />
          </div>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}
