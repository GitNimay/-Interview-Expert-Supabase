
import { supabase } from './supabaseClient';
import { InterviewSession } from '../types';

export const generateCredentials = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const userId = 'USR' + Array.from({ length: 8 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
    const password = Array.from({ length: 12 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
    return { userId, password };
};

export const createSession = async (
    candidateId: string,
    interviewId: string,
    jobTitle: string,
    jobDescription: string
): Promise<InterviewSession | null> => {
    try {
        const { userId, password } = generateCredentials();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours expiry for now

        const { data, error } = await supabase
            .from('interview_sessions')
            .insert({
                candidate_id: candidateId,
                interview_id: interviewId,
                temp_user_id: userId,
                temp_password: password,
                job_title: jobTitle,
                job_description: jobDescription,
                expires_at: expiresAt.toISOString(),
                status: 'active'
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating session:', error);
            throw error;
        }

        return data;
    } catch (error) {
        console.error('Session creation failed:', error);
        return null;
    }
};
