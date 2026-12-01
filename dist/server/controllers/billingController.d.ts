import type { Request, Response } from 'express';
import type { WorkspaceRequest } from '../middlewares/workspaceMiddleware';
export declare const createCheckoutSession: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createCustomerPortalSession: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const handleStripeWebhook: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
