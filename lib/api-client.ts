import { supabase } from "@/lib/supabase";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Add request tracking to prevent duplicate simultaneous requests
const pendingRequests = new Map();

// Helper function to get authentication token (Supabase session access token)
const getAuthToken = async (forceRefresh = false): Promise<string | null> => {
  try {
    if (forceRefresh) {
      const { data, error } = await supabase.auth.refreshSession();
      if (!error && data.session) return data.session.access_token;
    }
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) return null;
    return data.session.access_token;
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
};

// Workspace context header helper (persisted in localStorage for fast reloads)
const WORKSPACE_STORAGE_KEY = 'hirenexa_workspace_id';
let activeWorkspaceIdCache: string | null = null;

export const setActiveWorkspaceId = (id: string | null) => {
  activeWorkspaceIdCache = id;
  if (typeof window !== 'undefined') {
    if (id) window.localStorage.setItem(WORKSPACE_STORAGE_KEY, id);
    else window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
  }
};

export const getActiveWorkspaceId = (): string | null => {
  if (activeWorkspaceIdCache) return activeWorkspaceIdCache;
  if (typeof window !== 'undefined') {
    activeWorkspaceIdCache = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
  }
  return activeWorkspaceIdCache;
};

// Create headers with authorization token
const createHeaders = async (additionalHeaders: Record<string, string> = {}, skipAuth = false): Promise<Record<string, string>> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...additionalHeaders,
  };
  
  if (!skipAuth) {
    const token = await getAuthToken(false);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const workspaceId = getActiveWorkspaceId();
    if (workspaceId) {
      headers['X-Workspace-Id'] = workspaceId;
    }
  }
  
  return headers;
};

// Define suitable types to replace 'any'
interface ApiError extends Error {
  status?: number;
  statusText?: string;
  data?: unknown;
}

interface ResumeAnalysis {
  skills?: string[];
  experience?: Record<string, unknown>;
  education?: Record<string, unknown>;
  // Add other analysis fields as needed
}

// Generate a request key for deduplication
const getRequestKey = (url: string, method: string, body: unknown): string => {
  return `${method}:${url}:${JSON.stringify(body || {})}`;
};

// Define types for the API client
interface FetchParams {
  url: string;
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
}

interface UserData {
  uid: string;
  email: string;
  name?: string;
  role?: string;
  profile_complete?: boolean;
}

interface ResumeData {
  _id?: string;
  user_id: string;
  filename: string;
  filelink: string;
  fileHash: string;
  analysis: ResumeAnalysis;
  vendor_id?: string;
  vendor_name?: string;
  uploaded_at?: Date;
  updated_at?: Date;
}

interface VendorData {
  _id?: string;
  name: string;
  address?: string;
  contact_person?: string;
  country?: string;
  email?: string;
  phone?: string;
  state?: string;
  status?: string;
}

interface JobData {
  _id?: string;
  title: string;
  company: string;
  location: string;
  description: string;
  employment_type: string;
  experience_required: string;
  salary_range: string;
  status: string;
  requirements: string[];
  benefits: string[];
  skills_required: string[];
  nice_to_have_skills?: string[];
  working_hours?: string;
  mode_of_work?: string;
  deadline?: string;
  key_responsibilities?: string[];
  about_company?: string;
  created_at: Date;
  updated_at?: Date;
  total_applications?: number;
  shortlisted?: number;
  rejected?: number;
  in_progress?: number;
  metadata?: {
    created_by?: string;
    created_by_id?: string;
    last_modified_by?: string;
  };
  assigned_recruiters?: string[];
}

// Generic fetch function with authentication and deduplication
export const fetcher = async ({ 
  url, 
  method = 'GET', 
  body = null, 
  headers = {},
  skipAuth = false
}: FetchParams): Promise<unknown> => {
  // Normalize the URL to avoid duplicate slashes
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  const apiUrl = `${API_BASE_URL}${normalizedUrl}`;
  const requestKey = getRequestKey(apiUrl, method, body);
  
  // Log only for GET requests to reduce console noise
  if (method === 'GET') {
    console.log(`API Request: ${method} ${apiUrl}`);
  }
  
  // Check if there's an identical request in progress
  if (pendingRequests.has(requestKey)) {
    console.log(`Reusing pending request for: ${method} ${normalizedUrl}`);
    return pendingRequests.get(requestKey);
  }
  
  try {
    // Create a promise for this request
    const requestPromise = (async () => {
      const finalHeaders = await createHeaders(headers, skipAuth);
      
      try {
        const response = await fetch(apiUrl, {
          method,
          headers: finalHeaders,
          credentials: 'include',
          body: body ? JSON.stringify(body) : null,
          mode: 'cors'
        });

        if (!response.ok) {
          const errorText = await response.text();
          let errorData;
          
          try {
            errorData = JSON.parse(errorText);
          } catch {
            errorData = { message: errorText };
            console.log("Failed to parse error response as JSON:", errorText);
          }
          
          const error = new Error(`HTTP error! status: ${response.status}`) as ApiError;
          error.status = response.status;
          error.statusText = response.statusText;
          error.data = errorData;
          
          console.error(`API Error (${response.status}):`, errorData);
          throw error;
        }

        return await response.json();
      } catch (error) {
        console.error(`API Request failed: ${method} ${normalizedUrl}`, error);
        throw error;
      } finally {
        // Remove this request from pending requests when done
        pendingRequests.delete(requestKey);
      }
    })();
    
    // Store the pending request
    pendingRequests.set(requestKey, requestPromise);
    
    return await requestPromise;
  } catch (error) {
    // Remove from pending requests on error
    pendingRequests.delete(requestKey);
    throw error;
  }
};

// API client with methods for different endpoints
const apiClient = {
  // Auth API
  auth: {
    // 404 is left for AuthProvider to handle (it creates the user row via
    // createFromAuth when the server's auto-provision missed).
    getCurrentUser: async () => {
      return await fetcher({ url: '/auth/me' });
    },
    updateUser: (data: Partial<UserData>) => 
      fetcher({ url: '/auth/me', method: 'PUT', body: data }),
    getAllUsers: async () => {
      try {
        const response = await fetcher({ url: '/auth/users' });
        return response;
      } catch (error) {
        console.error('Error fetching users:', error);
        return []; // Return empty array instead of throwing
      }
    },
    updateUserRole: (data: { uid: string; role: string }) => 
      fetcher({ url: '/auth/users/role', method: 'PUT', body: data }),
    createFromAuth: async (data: {uid: string, email: string, name?: string}) => {
      try {
        // Server derives uid/email from the verified Firebase ID token,
        // so the body is only used for the optional display name.
        const response = await fetcher({ 
          url: '/auth/create-from-auth', 
          method: 'POST', 
          body: data 
        });
        return response;
      } catch (error) {
        console.error('Error creating user from auth:', error);
        throw error;
      }
    },
  },
  
  // Resume API
  resumes: {
    // Full AI analysis + S3 upload + save — runs server-side so the AWS
    // secret key and Gemini API key never reach the browser.
    analyze: (payload: {
      file: { name: string; type: string; data: string };
      vendor_id?: string;
      vendor_name?: string;
    }) => fetcher({ url: '/resumes/analyze', method: 'POST', body: payload }),
    checkDuplicate: (fileHash: string, userId: string) => fetcher({ 
      url: '/resumes/check-duplicate', 
      method: 'POST', 
      body: { fileHash, userId } 
    }),
    saveResume: (resumeData: Omit<ResumeData, '_id'>) => fetcher({ 
      url: '/resumes', 
      method: 'POST', 
      body: resumeData 
    }),
    getAllResumes: async () => {
      try {
        // Try to fetch all resumes (admin only)
        const data = await fetcher({
          url: '/resumes/admin/all',
          method: 'GET'
        });
        return data;
      } catch (error) {
        // If access is denied due to not being admin, log it clearly
        if ((error as ApiError).status === 403) {
          console.log('Access to all resumes denied: Admin privileges required');
          return []; // Return empty array instead of throwing
        }
        // For other errors, rethrow
        throw error;
      }
    },
    getUserResumes: (id: string) => {
      console.log('Getting resumes for user:', id);
      return fetcher({ 
        url: `/resumes?userId=${id}`,
        method: 'GET' 
      });
    },
    // Company feedback (was Firestore users/{uid}/resumes/feedback)
    getFeedback: (filename: string) =>
      fetcher({ url: `/resumes/feedback?filename=${encodeURIComponent(filename)}` }),
    addFeedback: (data: {
      filename: string;
      filelink?: string;
      company_name: string;
      feedback: string;
    }) => fetcher({ url: '/resumes/feedback', method: 'POST', body: data }),
    getResume: (id: string) => fetcher({ url: `/resumes/${id}` }),
    deleteResume: (id: string) => fetcher({ url: `/resumes/${id}`, method: 'DELETE' }),
    getAllForMatching: () => fetcher({ url: '/jobs/resumes/all' }),
    
    // Add new methods for getting resume content with proper auth
    getResumeContent: async (id: string) => {
      const token = await getAuthToken();
      
      if (!token) {
        throw new Error("Authentication required to view resume");
      }
      
      // Use a direct fetch with arraybuffer response type
      const response = await fetch(`${API_BASE_URL}/resumes/${id}/content`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get resume content: ${errorText}`);
      }
      
      const data = await response.arrayBuffer();
      return { data };
    },
    
    downloadResume: async (id: string) => {
      const token = await getAuthToken();
      
      if (!token) {
        throw new Error("Authentication required to download resume");
      }
      
      // Use a direct fetch with blob response type
      const response = await fetch(`${API_BASE_URL}/resumes/${id}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to download resume: ${errorText}`);
      }
      
      const data = await response.arrayBuffer();
      return { data };
    }
  },
  
  // Vendor API
  vendors: {
    getAll: () => fetcher({ url: '/vendors' }),
    getById: (id: string) => fetcher({ url: `/vendors/${id}` }),
    create: (data: Omit<VendorData, '_id'>) => fetcher({ url: '/vendors', method: 'POST', body: data }),
    update: (id: string, data: Partial<VendorData>) => fetcher({ url: `/vendors/${id}`, method: 'PUT', body: data }),
    delete: (id: string) => fetcher({ url: `/vendors/${id}`, method: 'DELETE' }),
  },

  // Job API
  jobs: {
    getAll: () => fetcher({ url: '/jobs' }),
    getById: (id: string) => fetcher({ url: `/jobs/${id}` }),
    create: (data: Omit<JobData, '_id'>) => fetcher({ 
      url: '/jobs', 
      method: 'POST', 
      body: data 
    }),
    update: (id: string, data: Partial<JobData>) => fetcher({ 
      url: `/jobs/${id}`, 
      method: 'PUT', 
      body: data 
    }),
    delete: (id: string) => fetcher({ 
      url: `/jobs/${id}`, 
      method: 'DELETE' 
    }),
    getCandidates: (jobId: string) => fetcher({
      url: `/jobs/${jobId}/candidates`
    }),
    
    // Save candidates for a job
    saveCandidates: (jobId: string, candidates: Record<string, unknown>[]) => fetcher({
      url: `/jobs/${jobId}/candidates`,
      method: 'PUT',
      body: { candidates }
    }),
    
    // Update candidate status
    updateCandidateStatus: (jobId: string, candidateId: string, status: string, additionalData = {}) => fetcher({
      url: `/jobs/${jobId}/candidates/${candidateId}/status`,
      method: 'PUT',
      body: { 
        status, 
        ...additionalData 
      }
    }),
    
    // Assign recruiters to a job
    assignRecruiters: (jobId: string, recruiterIds: string[]) => fetcher({
      url: `/jobs/${jobId}/recruiters`,
      method: 'POST',
      body: { recruiterIds }
    }),
    
    // Check for new resumes for a job
    checkForNewResumes: (jobId: string) => fetcher({
      url: `/jobs/${jobId}/check-new-resumes`
    }),

    // Run AI match analysis server-side (Gemini key stays on the server)
    analyzeMatches: (job: unknown, resumes: unknown[]) => fetcher({
      url: '/jobs/match-analysis',
      method: 'POST',
      body: { job, resumes }
    }),

    // Download a candidate's resume file (arraybuffer response)
    downloadCandidateFile: async (jobId: string, filename: string) => {
      const token = await getAuthToken();
      if (!token) {
        throw new Error("Authentication required to download resume");
      }
      const response = await fetch(
        `${API_BASE_URL}/jobs/${jobId}/candidates/${encodeURIComponent(filename)}/file`,
        {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to download resume: ${errorText}`);
      }
      return { data: await response.arrayBuffer() };
    },
  },

  workspaces: {
    list: () => fetcher({ url: '/workspaces' }),
    create: (data: { name: string; slug?: string; domain?: string; company_size?: string }) =>
      fetcher({ url: '/workspaces', method: 'POST', body: data }),
    switch: (workspaceId: string) =>
      fetcher({ url: '/workspaces/switch', method: 'POST', body: { workspaceId } }),
    getCurrent: () => fetcher({ url: '/workspaces/current' }),
    updateCurrent: (data: { name?: string; slug?: string; domain?: string; company_size?: string }) =>
      fetcher({ url: '/workspaces/current', method: 'PATCH', body: data }),
    getMembers: () => fetcher({ url: '/workspaces/current/members' }),
    inviteMember: (data: { email: string; name?: string; role: string; department?: string }) =>
      fetcher({ url: '/workspaces/current/invites', method: 'POST', body: data }),
    acceptInvite: (token: string) =>
      fetcher({ url: `/workspaces/invites/${encodeURIComponent(token)}/accept`, method: 'POST' }),
    removeMember: (memberId: string) =>
      fetcher({ url: `/workspaces/current/members/${memberId}`, method: 'DELETE' }),
    seedDemo: () => fetcher({ url: '/workspaces/current/seed-demo', method: 'POST' }),
    getAuditLogs: () => fetcher({ url: '/workspaces/current/audit-logs' }),
  },

  portal: {
    getCareers: (slug: string) => fetcher({ url: `/portal/careers/${encodeURIComponent(slug)}`, skipAuth: true }),
  },

  interviews: {
    list: (params?: { status?: string; today?: boolean }) => {
      const qs = new URLSearchParams();
      if (params?.status) qs.set('status', params.status);
      if (params?.today) qs.set('today', 'true');
      const query = qs.toString();
      return fetcher({ url: `/interviews${query ? `?${query}` : ''}` });
    },
    create: (data: Record<string, unknown>) =>
      fetcher({ url: '/interviews', method: 'POST', body: data }),
    update: (id: string, data: Record<string, unknown>) =>
      fetcher({ url: `/interviews/${id}`, method: 'PATCH', body: data }),
    submitScorecard: (id: string, data: { scores: Record<string, number>; notes?: string }) =>
      fetcher({ url: `/interviews/${id}/scorecard`, method: 'POST', body: data }),
  },

  offers: {
    list: (status?: string) =>
      fetcher({ url: `/offers${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}` }),
    create: (data: Record<string, unknown>) =>
      fetcher({ url: '/offers', method: 'POST', body: data }),
    update: (id: string, data: Record<string, unknown>) =>
      fetcher({ url: `/offers/${id}`, method: 'PATCH', body: data }),
    send: (id: string) =>
      fetcher({ url: `/offers/${id}/send`, method: 'POST' }),
    getPublicOffer: (token: string) =>
      fetcher({ url: `/portal/offer/${encodeURIComponent(token)}`, skipAuth: true }),
    respondPublicOffer: (token: string, data: { action: 'sign' | 'decline'; signatureName?: string }) =>
      fetcher({ url: `/portal/offer/${encodeURIComponent(token)}/respond`, method: 'POST', body: data, skipAuth: true }),
  },

  billing: {
    createCheckout: (plan: 'growth' | 'enterprise', interval: 'monthly' | 'annually') =>
      fetcher({ url: '/billing/checkout', method: 'POST', body: { plan, interval } }),
    createPortal: () =>
      fetcher({ url: '/billing/portal', method: 'POST' }),
  },
};

export default apiClient;
