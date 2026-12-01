import type { Request, Response } from 'express';
import type { WorkspaceRequest } from '../middlewares/workspaceMiddleware';
export declare const listOffers: (req: WorkspaceRequest, res: Response) => Promise<void>;
export declare const createOffer: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateOffer: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const sendOffer: (req: WorkspaceRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getPublicOfferByToken: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const respondToPublicOffer: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
