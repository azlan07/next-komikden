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
import DOMPurify from 'isomorphic-dompurify';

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
      <div key={commentId} className={`${isReply ? 'ml-4 sm:ml-8 mt-4 border-l-4 border-brutal-dark pl-4' : 'border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)]'} bg-brutal-bg p-4 transition-all duration-200`}>
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {comment.avatar ? (
              <img 
                src={comment.avatar} 
                alt={comment.nick || 'User'}
                className="w-10 h-10 border-2 border-brutal-dark object-cover"
              />
            ) : (
              <div className="w-10 h-10 border-2 border-brutal-dark bg-brutal-gray flex items-center justify-center">
                <UserCircleIcon className="w-6 h-6 text-brutal-dark" />
              </div>
            )}
          </div>
          
          {/* Comment Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-brutal-dark font-black text-sm uppercase">
                {comment.nick || comment.author || 'ANONYMOUS'}
              </span>
              
              {/* Level Badge - selalu tampil */}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-brutal-lime border-2 border-brutal-dark text-brutal-dark font-black text-xs uppercase shadow-[2px_2px_0_rgba(0,0,0,1)]">
                <span>{userLevel.emoji}</span>
                <span>{userLevel.role}</span>
              </span>
              
              {/* Like Count */}
              {likeCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-brutal-pink border-2 border-brutal-dark text-white font-black text-xs uppercase shadow-[2px_2px_0_rgba(0,0,0,1)]">
                  <HeartIcon className="w-3 h-3 stroke-2 text-white" />
                  <span>{likeCount}</span>
                </span>
              )}
            </div>
            
            {/* Reply indicator */}
            {isReply && comment.reply_user && (
              <div className="text-brutal-dark/70 font-mono font-bold text-xs mb-2">
                → @{comment.reply_user.nick?.toUpperCase()}
              </div>
            )}
            
            {/* Text Content */}
            <div className="text-brutal-dark font-bold font-mono text-sm leading-relaxed break-words whitespace-pre-wrap mb-3">
              {/* Render text dengan spoiler placeholders */}
              {text.split(/\[SPOILER_(\d+)\]/).map((part, partIndex) => {
                if (partIndex % 2 === 0) {
                  return part;
                } else {
                  const spoilerIndex = parseInt(part);
                  const spoiler = spoilers[spoilerIndex];
                  if (!spoiler) return null;
                  
                  const spoilerKey = `${commentId}-spoiler-${spoilerIndex}`;
                  const isSpoilerExpanded = expandedSpoilers[spoilerKey];
                  
                  return (
                    <div key={`spoiler-${spoilerIndex}`} className="inline-block my-1">
                      <button
                        onClick={() => toggleSpoiler(commentId, spoilerIndex)}
                        className="inline-flex items-center gap-2 px-3 py-1 bg-brutal-cyan border-2 border-brutal-dark text-xs text-brutal-dark font-black uppercase shadow-[2px_2px_0_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all"
                      >
                        {isSpoilerExpanded ? (
                          <LockOpenIcon className="w-3 h-3 stroke-2" />
                        ) : (
                          <LockClosedIcon className="w-3 h-3 stroke-2" />
                        )} 
                        {spoiler.title?.toUpperCase()}
                      </button>
                      {isSpoilerExpanded && (
                        <div className="mt-2 p-3 bg-white border-2 border-brutal-dark text-xs font-mono">
                          <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(spoiler.content) }} />
                        </div>
                      )}
                    </div>
                  );
                }
              })}
            </div>
            
            {/* Images */}
            {images.length > 0 && (
              <div className="space-y-2 mt-2">
                {images.map((imageUrl, imageIndex) => {
                  const key = `${commentId}-${imageIndex}`;
                  const isExpanded = expandedImages[key];
                  
                  return (
                    <div key={imageIndex} className="border-4 border-brutal-dark bg-brutal-gray overflow-hidden max-w-md shadow-[4px_4px_0_rgba(0,0,0,1)]">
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
            
            {/* Replies Counter */}
            {!isReply && replies.length > 0 && (
              <div className="mt-3 pt-3 border-t-2 border-brutal-dark">
                <button 
                  onClick={() => toggleReplies(commentId)}
                  className="text-xs text-brutal-dark hover:text-brutal-pink transition-colors flex items-center gap-1 font-black uppercase"
                >
                  {showReplies ? (
                    <ChevronDownIcon className="w-4 h-4 stroke-2" />
                  ) : (
                    <ChevronRightIcon className="w-4 h-4 stroke-2" />
                  )}
                  <ChatBubbleOvalLeftIcon className="w-4 h-4 stroke-2" />
                  <span>{replies.length} BALASAN</span>
                  <span className="ml-2">
                    ({replies.slice(0, 3).map((reply, idx) => {
                      const replyLevel = getUserLevel(reply.level || 0);
                      return (
                        <span key={idx} className="mx-0.5">{replyLevel.emoji}</span>
                      );
                    })}
                    {replies.length > 3 && <span>...</span>})
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Replies Section */}
        {!isReply && replies.length > 0 && showReplies && (
          <div className="mt-2 space-y-4">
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
      <div className="bg-white border-8 border-brutal-dark p-6 sm:p-8 shadow-[8px_8px_0_rgba(0,0,0,1)] text-brutal-dark">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b-4 border-brutal-dark">
          <div className="bg-brutal-pink border-4 border-brutal-dark p-2 shadow-[2px_2px_0_rgba(0,0,0,1)]">
            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white stroke-2" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">KOMENTAR</h3>
        </div>
        
        <div className="text-center py-12 border-4 border-brutal-dark bg-brutal-pink text-white font-black uppercase shadow-[4px_4px_0_rgba(0,0,0,1)] p-6">
          <p className="text-lg mb-6">{commentsError}</p>
          {onRefreshComments && (
            <button
              onClick={onRefreshComments}
              className="px-6 py-3 bg-white border-4 border-brutal-dark text-brutal-dark font-black uppercase hover:bg-brutal-lime hover:translate-y-1 hover:translate-x-1 hover:shadow-none shadow-[4px_4px_0_rgba(0,0,0,1)] transition-all"
            >
              <ArrowPathIcon className="w-5 h-5 mr-2 stroke-2 inline-block animate-pulse" />
              COBA LAGI
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-8 border-brutal-dark p-6 sm:p-8 shadow-[8px_8px_0_rgba(0,0,0,1)] text-brutal-dark">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b-4 border-brutal-dark">
        <div className="flex items-center gap-3">
          <div className="bg-brutal-pink border-4 border-brutal-dark p-2 shadow-[2px_2px_0_rgba(0,0,0,1)]">
            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white stroke-2" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-brutal-dark uppercase tracking-tight">
            KOMENTAR ({comments.length})
          </h3>
        </div>
        
        {onRefreshComments && comments.length > 0 && (
          <button
            onClick={onRefreshComments}
            disabled={commentsLoading}
            className="p-2 border-4 border-brutal-dark bg-brutal-cyan hover:bg-brutal-pink text-brutal-dark hover:text-white shadow-[4px_4px_0_rgba(0,0,0,1)] active:translate-y-1 active:translate-x-1 active:shadow-none transition-all disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-5 h-5 stroke-2 ${commentsLoading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {/* Comments List */}
      {comments.length === 0 && !commentsLoading ? (
        <div className="text-center py-12 border-4 border-brutal-dark bg-brutal-cyan p-8 shadow-[4px_4px_0_rgba(0,0,0,1)]">
          <ChatBubbleLeftEllipsisIcon className="w-16 h-16 text-brutal-dark mx-auto mb-4 stroke-2" />
          <p className="text-brutal-dark font-black text-xl mb-2 uppercase">BELUM ADA KOMENTAR</p>
          <p className="text-brutal-dark font-mono font-bold text-sm uppercase">JADILAH YANG PERTAMA BERKOMENTAR!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Render Comments */}
          {commentsArray.map((comment, index) => renderComment(comment, index, false))}
          
          {/* Load More Button - Sesuai dokumentasi Append Pattern */}
          {hasMoreComments && (
            <div className="text-center pt-6 border-t-4 border-brutal-dark">
              <button
                onClick={onLoadMoreComments}
                disabled={commentsLoading}
                className="px-8 py-4 bg-brutal-lime hover:bg-brutal-pink border-4 border-brutal-dark text-brutal-dark hover:text-white font-black uppercase text-lg shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none active:translate-y-2 active:translate-x-2 active:shadow-none transition-all duration-200"
              >
                {commentsLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-brutal-dark border-t-transparent mr-2 inline-block"></div>
                    MEMUAT...
                  </>
                ) : (
                  <>
                    <ChatBubbleLeftEllipsisIcon className="w-5 h-5 mr-2 stroke-2 inline-block" />
                    MUAT KOMENTAR LAINNYA
                  </>
                )}
              </button>
            </div>
          )}
          
          {/* Loading Spinner for initial load */}
          {commentsLoading && commentsArray.length === 0 && (
            <div className="flex justify-center py-8">
              <div className="w-12 h-12 border-8 border-brutal-dark border-t-brutal-lime rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentsSection;