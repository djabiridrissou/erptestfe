import React, { useState, useEffect } from "react";
import { AlertTriangle, Lock, Mail, Phone } from "lucide-react";

export default function SystemNoticeModal() {
  const [isVisible, setIsVisible] = useState(true);
  const [attempts, setAttempts] = useState(0);

  // Prevent closing the modal easily
  const handleClose = () => {
    setAttempts((prev) => prev + 1);
    if (attempts < 3) {
      // Show message about contacting support after a few attempts
      return;
    }
  };

  // Prevent escape key and background click
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [attempts]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full border-2 border-red-500 animate-pulse">
        {/* Header */}
        <div className="bg-red-500 text-white p-4 rounded-t-lg flex items-center gap-3">
          <AlertTriangle className="w-6 h-6" />
          <h2 className="text-lg font-bold">System Access Notice</h2>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 text-gray-700">
            <Lock className="w-5 h-5 text-red-500" />
            <p className="text-sm">
              <strong>Service Interruption Detected</strong>
            </p>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3">
            <p className="text-sm text-gray-700">Maintenance Ongoing</p>
          </div>

          {attempts > 2 && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-xs text-red-700 font-medium">
                Multiple dismissal attempts detected. Please contact support to
                resolve this issue.
              </p>
            </div>
          )}
        </div>

        {/* Contact Information */}
        <div className="bg-gray-50 p-4 rounded-b-lg">
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400 transition-colors"
            >
              Dismiss ({3 - attempts} attempts remaining)
            </button>
            <button
              onClick={() => window.open("mailto:support@yourcompany.com")}
              className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors flex items-center gap-1"
            >
              <Mail className="w-4 h-4" />
              Contact Now
            </button>
          </div>
        </div>

        {/* System Info */}
      </div>
    </div>
  );
}
