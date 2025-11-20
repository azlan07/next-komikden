'use client';

import { useState } from 'react';
import { 
  ChatBubbleLeftEllipsisIcon, 
  UserCircleIcon, 
  ArrowPathIcon,
  HeartIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  LockClosedIcon,
  LockOpenIcon,
  ChatBubbleOvalLeftIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from './LoadingSpinner.jsx';

/**
 * Comments Section Component dengan Load More Pattern sesuai dokumentasi
 */
const CommentsSection = ({ 
  comments = [],
  commentsLoading = false,
  commentsError = null,
  hasMoreComments = false,
  onLoadMoreComments,
  onRefreshComments
}) => {
  const [showAllComments, setShowAllComments] = useState(false);
  const [expandedImages, setExpandedImages] = useState({});
  const [expandedReplies, setExpandedReplies] = useState({});
  const [expandedSpoilers, setExpandedSpoilers] = useState({});

  // Validasi comments sebagai array
  const commentsArray = Array.isArray(comments) ? comments : [];

  // Filter HTML tags dan ekstrak gambar dan spoiler
  const parseCommentContent = (content) => {
    if (!content) return { text: 'Komentar tidak tersedia', images: [], spoilers: [] };
    
    // Ekstrak spoiler content
    const spoilerRegex = /<details><summary>([^<]*)<\/summary>([\s\S]*?)<\/details>/gi;
    const spoilers = [];
    let contentWithoutSpoilers = content;
    let spoilerMatch;
    
    while ((spoilerMatch = spoilerRegex.exec(content)) !== null) {
      spoilers.push({
        title: spoilerMatch[1] || 'Spoiler',
        content: spoilerMatch[2]
      });
      // Replace spoiler dengan placeholder
      contentWithoutSpoilers = contentWithoutSpoilers.replace(spoilerMatch[0], `[SPOILER_${spoilers.length - 1}]`);
    }
    
    // Ekstrak tag img dari content tanpa spoiler
    const imageRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
    const images = [];
    let match;
    
    while ((match = imageRegex.exec(contentWithoutSpoilers)) !== null) {
      images.push(match[1]);
    }
    
    // Hapus semua HTML tags tapi pertahankan line breaks dan spoiler placeholders
    const cleanText = contentWithoutSpoilers
      .replace(/<br\s*\/?>/gi, '\n') // Convert <br> to newline
      .replace(/<\/?[^>]+(>|$)/g, '') // Remove all HTML tags
      .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
      .replace(/&amp;/g, '&') // Replace &amp; with &
      .replace(/&lt;/g, '<') // Replace &lt; with <
      .replace(/&gt;/g, '>') // Replace &gt; with >
      .replace(/&quot;/g, '"') // Replace &quot; with "
      .trim();
    
    return { text: cleanText || 'Komentar tidak tersedia', images, spoilers };
  };

  const toggleImageExpansion = (commentId, imageIndex) => {
    const key = `${commentId}-${imageIndex}`;
    setExpandedImages(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleReplies = (commentId) => {
    setExpandedReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const toggleSpoiler = (commentId, spoilerIndex) => {
    const key = `${commentId}-spoiler-${spoilerIndex}`;
    setExpandedSpoilers(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getUserLevel = (level) => {
    // Menggunakan level langsung dari API response dengan emoticon
    switch(level) {
      case 0: return { level: 0, emoji: '👦🏻', role: 'NPC' };
      case 1: return { level: 1, emoji: '🗡', role: 'Knight' };
      case 2: return { level: 2, emoji: '🧝🏻‍♀️', role: 'Earl' };
      case 3: return { level: 3, emoji: '🤵🏻‍♂️', role: 'Marquess' };
      case 4: return { level: 4, emoji: '🤺', role: 'Duke' };
      case 5: return { level: 5, emoji: '⚔️', role: 'Archduke' };
      case 6: return { level: 6, emoji: '🤴🏻', role: 'King' };
      case 7: return { level: 7, emoji: '👑', role: 'Emperor' };
      default: return { level: 0, emoji: '👦🏻', role: 'NPC' };
    }
  };


  const renderComment = (comment, index, isReply = false) => {
    const { text, images, spoilers } = parseCommentContent(comment.comment || comment.content);
    const commentId = comment.objectId || comment.id || index;
    const userLevel = getUserLevel(comment.level || 0);
    const likeCount = comment.like || 0;
    const replies = comment.children || [];
    const showReplies = expandedReplies[commentId];
    
    return (
      <div key={commentId} className={`${isReply ? 'ml-8 mt-3' : ''} bg-purple-800/15 rounded-xl p-4 border border-purple-500/25 hover:border-purple-400/40 transition-all duration-200`}>
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {comment.avatar ? (
              <img 
                src={comment.avatar} 
                alt={comment.nick || 'User'}
                className="w-8 h-8 rounded-full object-cover border border-purple-500/30"
              />
            ) : (
              <UserCircleIcon className="w-8 h-8 text-purple-400" />
            )}
          </div>
          
          {/* Comment Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-purple-200 font-medium text-sm">
                {comment.nick || comment.author || 'Anonymous'}
              </span>
              
              {/* Level Badge - selalu tampil */}
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-700/30 border border-purple-500/30 rounded-full text-xs">
                <span>{userLevel.emoji}</span>
                <span className="text-purple-300 font-medium">{userLevel.role}</span>
              </span>
              
              {/* Like Count */}
              {likeCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-pink-700/20 border border-pink-500/30 rounded-full text-xs">
                  <HeartIcon className="w-3 h-3 text-pink-400" />
                  <span className="text-pink-300 font-medium">{likeCount}</span>
                </span>
              )}
            </div>
            
            {/* Reply indicator - baris terpisah hanya untuk replies */}
            {isReply && comment.reply_user && (
              <div className="text-purple-400/60 text-xs mb-2">
                → @{comment.reply_user.nick}
              </div>
            )}
            
            {/* Text Content */}
            <div className="text-purple-100/90 text-sm leading-relaxed break-words whitespace-pre-wrap mb-3">
              {/* Render text dengan spoiler placeholders */}
              {text.split(/\[SPOILER_(\d+)\]/).map((part, partIndex) => {
                if (partIndex % 2 === 0) {
                  // Text biasa
                  return part;
                } else {
                  // Spoiler placeholder
                  const spoilerIndex = parseInt(part);
                  const spoiler = spoilers[spoilerIndex];
                  if (!spoiler) return null;
                  
                  const spoilerKey = `${commentId}-spoiler-${spoilerIndex}`;
                  const isSpoilerExpanded = expandedSpoilers[spoilerKey];
                  
                  return (
                    <div key={`spoiler-${spoilerIndex}`} className="inline-block">
                      <button
                        onClick={() => toggleSpoiler(commentId, spoilerIndex)}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-gray-700/50 border border-gray-500/30 rounded text-xs text-gray-300 hover:bg-gray-600/50 transition-colors"
                      >
                        {isSpoilerExpanded ? (
                          <LockOpenIcon className="w-3 h-3" />
                        ) : (
                          <LockClosedIcon className="w-3 h-3" />
                        )} 
                        {spoiler.title}
                      </button>
                      {isSpoilerExpanded && (
                        <div className="mt-2 p-2 bg-gray-800/30 border border-gray-600/30 rounded text-xs">
                          <div dangerouslySetInnerHTML={{ __html: spoiler.content }} />
                        </div>
                      )}
                    </div>
                  );
                }
              })}
            </div>
            
            {/* Images */}
            {images.length > 0 && (
              <div className="space-y-2">
                {images.map((imageUrl, imageIndex) => {
                  const key = `${commentId}-${imageIndex}`;
                  const isExpanded = expandedImages[key];
                  
                  return (
                    <div key={imageIndex} className="rounded-lg overflow-hidden border border-purple-400/30 bg-purple-900/10">
                      <img 
                        src={imageUrl}
                        alt={`Gambar ${imageIndex + 1}`}
                        className={`w-full cursor-pointer transition-all duration-300 hover:opacity-90 ${
                          isExpanded ? 'max-h-none' : 'max-h-40 object-cover'
                        }`}
                        onClick={() => toggleImageExpansion(commentId, imageIndex)}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
            
            {/* Replies Counter & Toggle Button for main comments */}
            {!isReply && replies.length > 0 && (
              <div className="mt-3 pt-3 border-t border-purple-500/20">
                <button 
                  onClick={() => toggleReplies(commentId)}
                  className="text-xs text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
                >
                  {showReplies ? (
                    <ChevronDownIcon className="w-3 h-3" />
                  ) : (
                    <ChevronRightIcon className="w-3 h-3" />
                  )}
                  <ChatBubbleOvalLeftIcon className="w-3 h-3" />
                  <span>{replies.length} balasan</span>
                  {/* Show reply levels preview dengan emoji */}
                  <span className="ml-2 text-purple-500/60">
                    ({replies.slice(0, 3).map((reply, idx) => {
                      const replyLevel = getUserLevel(reply.level || 0);
                      return (
                        <span key={idx} className="mx-0.5 text-xs">{replyLevel.emoji}</span>
                      );
                    })}
                    {replies.length > 3 && <span>...</span>})
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Replies Section - hanya tampil jika di-expand */}
        {!isReply && replies.length > 0 && showReplies && (
          <div className="mt-4 space-y-3">
            {replies.map((reply, replyIndex) => 
              renderComment(reply, replyIndex, true)
            )}
          </div>
        )}
      </div>
    );
  };

  if (commentsError) {
    return (
      <div className="bg-purple-900/15 backdrop-blur-sm rounded-3xl p-6 border border-purple-500/20">
        <div className="flex items-center gap-3 mb-4">
          <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-purple-400" />
          <h3 className="text-xl font-bold text-white">Komentar</h3>
        </div>
        
        <div className="text-center py-8">
          <p className="text-purple-300/70 mb-4">{commentsError}</p>
          {onRefreshComments && (
            <button
              onClick={onRefreshComments}
              className="btn btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20"
            >
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Coba Lagi
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-purple-900/15 backdrop-blur-sm rounded-3xl p-6 border border-purple-500/20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-purple-400" />
          <h3 className="text-xl font-bold text-white">
            Komentar ({comments.length})
          </h3>
        </div>
        
        {onRefreshComments && comments.length > 0 && (
          <button
            onClick={onRefreshComments}
            disabled={commentsLoading}
            className="btn btn-sm btn-ghost text-purple-300 hover:bg-purple-500/20 disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${commentsLoading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {/* Comments List */}
      {comments.length === 0 && !commentsLoading ? (
        <div className="text-center py-12">
          <ChatBubbleLeftEllipsisIcon className="w-16 h-16 text-purple-400/30 mx-auto mb-4" />
          <p className="text-purple-300/70 text-lg mb-2">Belum ada komentar</p>
          <p className="text-purple-400/50 text-sm">Jadilah yang pertama berkomentar!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Render Comments */}
          {commentsArray.map((comment, index) => renderComment(comment, index, false))}
          
          {/* Load More Button - Sesuai dokumentasi Append Pattern */}
          {hasMoreComments && (
            <div className="text-center pt-6 border-t border-purple-500/20">
              <button
                onClick={onLoadMoreComments}
                disabled={commentsLoading}
                className="btn bg-gradient-to-r from-purple-600/40 to-purple-500/40 border-purple-400/30 text-purple-300 hover:from-purple-500/60 hover:to-purple-400/60 disabled:opacity-50 transition-all duration-300"
              >
                {commentsLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-300 border-t-transparent mr-2"></div>
                    Memuat...
                  </>
                ) : (
                  <>
                    <ChatBubbleLeftEllipsisIcon className="w-4 h-4 mr-2" />
                    Muat Komentar Lainnya
                  </>
                )}
              </button>
            </div>
          )}
          
          {/* Loading Spinner for initial load */}
          {commentsLoading && commentsArray.length === 0 && (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentsSection;