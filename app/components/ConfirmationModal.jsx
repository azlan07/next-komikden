'use client';

import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

/**
 * Standard confirmation modal using DaisyUI.
 * @param {boolean} isOpen - Control visibility
 * @param {string} title - Modal title
 * @param {string} message - Description message
 * @param {Function} onConfirm - Success handler
 * @param {Function} onCancel - Closure handler
 * @param {string} confirmText - Label for confirm button
 * @param {string} cancelText - Label for cancel button
 * @param {boolean} isLoading - Loading state for confirm button
 */
export default function ConfirmationModal({
  isOpen,
  title = 'Konfirmasi',
  message = 'Apakah Anda yakin ingin melanjutkan?',
  onConfirm,
  onCancel,
  confirmText = 'Hapus',
  cancelText = 'Batal',
  isLoading = false
}) {
  if (!isOpen) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box bg-gray-950 border border-purple-500/30 rounded-2xl shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-500/10 rounded-full flex-shrink-0">
            <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-white mb-2">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="modal-action gap-2">
          <button 
            className="btn btn-ghost text-gray-300 hover:bg-gray-800 rounded-xl"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button 
            className={`btn bg-red-600 hover:bg-red-500 text-white border-none rounded-xl px-6 ${isLoading ? 'loading' : ''}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {!isLoading && confirmText}
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/60 backdrop-blur-sm" onClick={onCancel}></div>
    </div>
  );
}
