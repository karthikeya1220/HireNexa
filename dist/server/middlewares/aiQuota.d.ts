import type { Response, NextFunction } from 'express';
import type { WorkspaceRequest } from './workspaceMiddleware';
export declare const aiDailyQuota: (req: WorkspaceRequest, res: Response, next: NextFunction) => Promise<void | Response<any, Record<string, any>>>;
