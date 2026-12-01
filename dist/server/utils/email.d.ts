export interface SendEmailOptions {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    replyTo?: string;
}
export interface SendEmailResult {
    id: string;
    provider: 'resend' | 'dev-log';
}
export declare function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult>;
export declare function renderEmailLayout(title: string, bodyHtml: string, footerNote?: string): string;
