import React, { useState, useRef } from 'react';
import { X, UploadCloud, Film, Image as ImageIcon, Sparkles, Tag, CheckCircle2, Video, ShieldAlert } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UploadModal({ isOpen, onClose, onPostCreated }) {
  const { user, updateRole } = useAuth();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [caption, setCaption] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const isConsumer = user && user.role === 'consumer';

  const handleSwitchToCreator = async () => {
    setSwitchingRole(true);
    try {
      await updateRole('creator');
    } catch (err) {
      alert('Failed to upgrade account to Creator.');
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    processFile(selectedFile);
  };

  const processFile = (fileObj) => {
    setFile(fileObj);
    const isVideo = fileObj.type.startsWith('video/');
    setMediaType(isVideo ? 'video' : 'image');

    // Generate local preview URL
    const url = URL.createObjectURL(fileObj);
    setPreviewUrl(url);

    // Simulate client-side compression feedback for image uploads
    if (!isVideo && fileObj.size > 1024 * 1024) {
      setIsCompressing(true);
      setTimeout(() => setIsCompressing(false), 600);
    }
  };

  const handleDragOver = (e) => e.preventDefault();
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('media', file);
    formData.append('caption', caption);
    formData.append('tags', tagsInput);

    try {
      const res = await API.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (onPostCreated) {
        onPostCreated(res.data.post);
      }
      resetForm();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload post');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreviewUrl('');
    setCaption('');
    setTagsInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-700/60">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-brand-pink" />
            <h3 className="font-bold text-slate-100">Create New Vibe</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isConsumer ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-purple/20 border border-brand-purple/40 flex items-center justify-center text-brand-purple shadow-xl shadow-brand-purple/20">
              <Video className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h4 className="text-xl font-bold text-slate-100">Creator Account Required</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                You are currently on a <span className="text-brand-pink font-semibold">Consumer Account</span>. Consumers can view, rate, comment, like, and share photos & videos.
              </p>
              <p className="text-xs text-slate-300 font-medium">
                Upgrade to a <span className="text-brand-purple font-bold">Creator Account</span> to upload photos & videos directly to Azure Blob Storage!
              </p>
            </div>

            <button
              onClick={handleSwitchToCreator}
              disabled={switchingRole}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-purple via-brand-pink to-brand-cyan text-white font-bold text-sm shadow-xl shadow-brand-purple/20 hover:opacity-95 transition-all flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{switchingRole ? 'Upgrading Account...' : 'Upgrade to Creator Account Now'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* File Upload Zone */}
          {!previewUrl ? (
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 hover:border-brand-pink/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-900/40 group"
            >
              <div className="w-14 h-14 rounded-full bg-slate-800/80 flex items-center justify-center text-brand-pink group-hover:scale-110 transition-transform mb-3 border border-slate-700">
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-200">Drag & drop your photo or video here</p>
              <p className="text-xs text-slate-400 mt-1">Supports MP4, MOV, JPG, PNG, WEBP (Max 50MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-black max-h-64 flex items-center justify-center group border border-slate-800">
              {mediaType === 'video' ? (
                <video src={previewUrl} controls className="max-h-64 w-auto object-contain" />
              ) : (
                <img src={previewUrl} alt="Preview" className="max-h-64 w-auto object-contain" />
              )}
              {isCompressing && (
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-brand-cyan flex items-center gap-1">
                  <Sparkles className="w-3 h-3 animate-spin" /> Compressing image...
                </div>
              )}
              <button
                type="button"
                onClick={resetForm}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Caption Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Caption</label>
            <textarea
              rows={3}
              placeholder="Write a caption... What's the vibe?"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink focus:ring-1 focus:ring-brand-pink transition-all resize-none"
            />
          </div>

          {/* Hashtags Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-brand-pink" /> Tags (comma separated)
            </label>
            <input
              type="text"
              placeholder="e.g. sunset, aesthetic, reels, travel"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={!file || loading}
            className="w-full py-3 rounded-xl gradient-brand text-white font-bold text-sm shadow-lg shadow-brand-pink/20 hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Uploading post...' : 'Share Post'}
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
