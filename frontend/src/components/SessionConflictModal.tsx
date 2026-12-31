import { useState } from "react";
import { Monitor, AlertCircle, ArrowRight, X } from "lucide-react";
import { confirmLogin } from "../api/auth";
import { useAuth } from "../auth/context";

interface SessionConflictModalProps {
  confirmationToken: string;
  activeSession?: {
    deviceInfo?: string;
    ipAddress?: string;
    createdAt?: string;
    lastUsedAt?: string;
  };
  onCancel: () => void;
  onSuccess: () => void;
}

export default function SessionConflictModal({
  confirmationToken,
  activeSession,
  onCancel,
  onSuccess,
}: SessionConflictModalProps) {
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await confirmLogin(confirmationToken);
      const ok = await signIn(response.token, response.user);
      if (ok) {
        onSuccess();
      } else {
        setError("Signed in, but could not load profile. Please try again.");
      }
    } catch {
      setError("Failed to transfer session. The confirmation request may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#191034]/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#d5cfef] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 text-[#d97706]">
            <Monitor className="h-6 w-6 shrink-0" />
            <h2 className="font-display text-xl font-medium text-[#191034]">Active Session Detected</h2>
          </div>
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-1.5 text-[#686082] hover:text-[#191034] hover:bg-[#f4f3fb] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="font-sans text-sm text-[#686082] leading-relaxed mb-4">
          You are already signed in on another device. Confluo allows one active session at a time to protect your work and collaboration state.
        </p>

        {activeSession && (
          <div className="rounded-xl border border-[#d5cfef] bg-[#f4f3fb] p-3.5 mb-4 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between text-[#686082]">
              <span>Device:</span>
              <span className="text-[#191034] font-medium">{activeSession.deviceInfo ?? "Web Browser"}</span>
            </div>
            {activeSession.ipAddress && (
              <div className="flex justify-between text-[#686082]">
                <span>IP Address:</span>
                <span className="text-[#191034]">{activeSession.ipAddress}</span>
              </div>
            )}
            {activeSession.lastUsedAt && (
              <div className="flex justify-between text-[#686082]">
                <span>Last Active:</span>
                <span className="text-[#191034]">{new Date(activeSession.lastUsedAt).toLocaleTimeString()}</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-2.5 font-sans text-xs font-medium text-[#dc2626]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-[#d5cfef] bg-white px-4 py-2 font-sans text-sm font-medium text-[#191034] hover:bg-[#f4f3fb] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-[#7c3aed] px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-[#6d28d9] transition-colors disabled:opacity-50"
          >
            <span>{loading ? "Switching session…" : "Continue here"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

