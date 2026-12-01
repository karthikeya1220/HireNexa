import type { Response } from 'express';
import type { WorkspaceRequest } from '../middlewares/workspaceMiddleware';
export declare const listInterviews: (req: WorkspaceRequest, res: Response) => Promise<void>;
export declare const createInterview: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateInterview: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const submitInterviewScorecard: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
