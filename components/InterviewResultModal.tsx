import React from 'react';
import { X, Trophy, Target, MessageSquare, Brain, CheckCircle, TrendingUp, AlertCircle } from 'lucide-react';
import { Interview } from '../types';

interface ExtendedInterview extends Interview {
    job_title: string;
    company_name: string;
    description: string;
}

interface InterviewResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    interview: ExtendedInterview | null;
}

const InterviewResultModal: React.FC<InterviewResultModalProps> = ({ isOpen, onClose, interview }) => {
    if (!isOpen || !interview) return null;

    // Helper for safe score display
    const getScore = (score?: number) => score || 0;

    // Helper for score color
    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
        if (score >= 60) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
        return 'text-red-500 bg-red-500/10 border-red-500/20';
    };

    const getProgressColor = (score: number) => {
        if (score >= 80) return 'bg-emerald-500';
        if (score >= 60) return 'bg-amber-500';
        return 'bg-red-500';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-dark-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-dark-border shadow-2xl animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-dark-card/95 backdrop-blur-xl border-b border-dark-border">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Interview Results</h2>
                        <p className="text-sm text-gray-400">
                            {interview.job_title} at <span className="text-white font-medium">{interview.company_name}</span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-8">
                    {/* Top Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className={`p-6 rounded-2xl border flex flex-col items-center justify-center text-center ${getScoreColor(getScore(interview.overall_score))}`}>
                            <div className="text-4xl font-bold mb-2">{getScore(interview.overall_score)}%</div>
                            <div className="text-xs font-bold uppercase tracking-wider opacity-80">Overall Score</div>
                        </div>

                        {[
                            { label: 'Technical', icon: <Target size={20} />, score: interview.technical_score },
                            { label: 'Communication', icon: <MessageSquare size={20} />, score: interview.communication_score },
                            { label: 'Behavioral', icon: <Brain size={20} />, score: interview.behavioral_score },
                        ].map((stat, idx) => (
                            <div key={idx} className="bg-dark-surface p-5 rounded-2xl border border-dark-border/50">
                                <div className="flex items-center justify-between mb-4 text-gray-400">
                                    <span className="text-sm font-medium">{stat.label}</span>
                                    {stat.icon}
                                </div>
                                <div className="flex items-end gap-2 mb-2">
                                    <span className={`text-2xl font-bold ${getScore(stat.score) >= 80 ? 'text-emerald-500' :
                                            getScore(stat.score) >= 60 ? 'text-amber-500' : 'text-red-500'
                                        }`}>
                                        {getScore(stat.score)}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full bg-dark-bg rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all ${getProgressColor(getScore(stat.score))}`}
                                        style={{ width: `${getScore(stat.score)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* AI Analysis Summary */}
                    {interview.ai_analysis && (
                        <div className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-blue-500/20 rounded-2xl p-6">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-white mb-4">
                                <Brain className="text-blue-500" size={20} />
                                AI Performance Analysis
                            </h3>
                            <p className="text-gray-300 leading-relaxed">
                                {interview.ai_analysis.summary}
                            </p>
                        </div>
                    )}

                    {/* Strengths & Improvements */}
                    {interview.ai_analysis && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6">
                                <h3 className="flex items-center gap-2 text-lg font-bold text-emerald-500 mb-4">
                                    <Trophy size={20} /> Key Strengths
                                </h3>
                                <ul className="space-y-3">
                                    {interview.ai_analysis.strengths.map((point, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                                            <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
                                <h3 className="flex items-center gap-2 text-lg font-bold text-amber-500 mb-4">
                                    <TrendingUp size={20} /> Areas for Improvement
                                </h3>
                                <ul className="space-y-3">
                                    {interview.ai_analysis.improvements.map((point, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                                            <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Question Breakdown */}
                    {interview.ai_analysis?.question_feedback && (
                        <div>
                            <h3 className="text-lg font-bold text-white mb-4">Question Breakdown</h3>
                            <div className="space-y-4">
                                {interview.ai_analysis.question_feedback.map((q, i) => (
                                    <div key={i} className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-dark-border/80 transition-colors">
                                        <div className="flex justify-between items-start gap-4 mb-3">
                                            <h4 className="font-medium text-gray-200">
                                                <span className="text-blue-500 mr-2">Q{i + 1}.</span>
                                                {q.question}
                                            </h4>
                                            <div className={`shrink-0 px-2 py-1 rounded text-xs font-bold ${q.rating >= 8 ? 'bg-emerald-500/10 text-emerald-500' :
                                                    q.rating >= 6 ? 'bg-amber-500/10 text-amber-500' :
                                                        'bg-red-500/10 text-red-500'
                                                }`}>
                                                {q.rating}/10
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-400 pl-7 border-l-2 border-dark-border/50 ml-1">
                                            {q.feedback}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {(!interview.ai_analysis) && (
                        <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
                            <Brain size={48} className="mx-auto mb-4 text-gray-600" />
                            <p className="text-gray-400">No detailed AI analysis available for this interview.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InterviewResultModal;
