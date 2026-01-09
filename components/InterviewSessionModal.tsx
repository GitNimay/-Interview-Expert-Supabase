
import React from 'react';
import { X, Copy, ExternalLink, CheckCircle2, User, Key } from 'lucide-react';

interface InterviewSessionModalProps {
    isOpen: boolean;
    onClose: () => void;
    sessionData: {
        userId: string;
        password?: string;
        visitLink?: string;
    } | null;
    loading: boolean;
}

const InterviewSessionModal: React.FC<InterviewSessionModalProps> = ({ isOpen, onClose, sessionData, loading }) => {
    if (!isOpen) return null;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        // You could add a toast notification here
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div
                className="relative w-full max-w-md bg-[#1E1E2E] rounded-2xl border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
                    <h3 className="text-xl font-bold text-white">Interview Session</h3>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-gray-400">Genering secure credentials...</p>
                        </div>
                    ) : sessionData ? (
                        <>
                            <div className="space-y-4">
                                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                    <p className="text-sm text-blue-200 mb-2">
                                        These credentials are valid for this session only. Please use them to log in to the interview portal.
                                    </p>
                                </div>

                                {/* User ID */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Temporary User ID</label>
                                    <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-3 group hover:border-blue-500/50 transition-colors">
                                        <User size={18} className="text-blue-500" />
                                        <span className="flex-1 font-mono text-white text-lg tracking-wide">{sessionData.userId}</span>
                                        <button
                                            onClick={() => handleCopy(sessionData.userId)}
                                            className="p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                            title="Copy User ID"
                                        >
                                            <Copy size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Temporary Password</label>
                                    <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-3 group hover:border-blue-500/50 transition-colors">
                                        <Key size={18} className="text-blue-500" />
                                        <span className="flex-1 font-mono text-white text-lg tracking-wide">{sessionData.password}</span>
                                        <button
                                            onClick={() => handleCopy(sessionData.password || '')}
                                            className="p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                            title="Copy Password"
                                        >
                                            <Copy size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Visit Link Button */}
                                <div className="pt-4">
                                    <button
                                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 group"
                                        onClick={() => window.open(sessionData.visitLink || '#', '_blank')}
                                        disabled={!sessionData.visitLink}
                                    >
                                        <span>Visit Interview Portal</span>
                                        <ExternalLink size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                    <p className="text-center text-xs text-gray-500 mt-3">
                                        Link will open in a new tab
                                    </p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-8 text-red-400">
                            <p>Failed to generate session. Please try again.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InterviewSessionModal;
