"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleStripeWebhook = exports.createCustomerPortalSession = exports.createCheckoutSession = void 0;
const stripe_1 = __importDefault(require("stripe"));
const db_1 = require("../db");
const audit_1 = require("../utils/audit");
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const stripe = STRIPE_SECRET_KEY ? new stripe_1.default(STRIPE_SECRET_KEY) : null;
const PRICE_IDS = {
    growth: {
        monthly: process.env.STRIPE_PRICE_GROWTH_MONTHLY,
        annually: process.env.STRIPE_PRICE_GROWTH_ANNUAL,
    },
    enterprise: {
        monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY,
        annually: process.env.STRIPE_PRICE_ENTERPRISE_ANNUAL,
    },
};
const createCheckoutSession = async (req, res) => {
    var _a;
    try {
        if (!stripe) {
            return res.status(503).json({
                error: 'Stripe billing is not configured yet (missing STRIPE_SECRET_KEY).',
            });
        }
        const wsId = req.workspace.id;
        const { plan, interval } = req.body;
        if (plan !== 'growth' && plan !== 'enterprise') {
            return res.status(400).json({ error: 'Invalid plan selected' });
        }
        const billingInterval = interval === 'monthly' ? 'monthly' : 'annually';
        const priceId = PRICE_IDS[plan][billingInterval];
        if (!priceId) {
            return res.status(503).json({
                error: `Stripe Price ID for ${plan} (${billingInterval}) is not configured.`,
            });
        }
        const { data: ws } = await db_1.supabaseAdmin
            .from('workspaces')
            .select('stripe_customer_id, name')
            .eq('id', wsId)
            .single();
        let customerId = ws === null || ws === void 0 ? void 0 : ws.stripe_customer_id;
        if (!customerId) {
            const customer = await stripe.customers.create({
                email: (_a = req.user) === null || _a === void 0 ? void 0 : _a.email,
                name: (ws === null || ws === void 0 ? void 0 : ws.name) || req.workspace.name,
                metadata: { workspaceId: wsId },
            });
            customerId = customer.id;
            await db_1.supabaseAdmin
                .from('workspaces')
                .update({ stripe_customer_id: customerId })
                .eq('id', wsId);
        }
        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            mode: 'subscription',
            line_items: [{ price: priceId, quantity: 1 }],
            success_url: `${FRONTEND_URL}/settings?tab=billing&checkout=success`,
            cancel_url: `${FRONTEND_URL}/settings?tab=billing&checkout=cancelled`,
            metadata: { workspaceId: wsId, plan },
            subscription_data: {
                metadata: { workspaceId: wsId, plan },
            },
        });
        res.status(200).json({ url: session.url });
    }
    catch (err) {
        console.error('Error creating Stripe checkout session:', err);
        res.status(500).json({ error: (err === null || err === void 0 ? void 0 : err.message) || 'Failed to start checkout' });
    }
};
exports.createCheckoutSession = createCheckoutSession;
const createCustomerPortalSession = async (req, res) => {
    try {
        if (!stripe) {
            return res.status(503).json({
                error: 'Stripe billing is not configured yet (missing STRIPE_SECRET_KEY).',
            });
        }
        const wsId = req.workspace.id;
        const { data: ws } = await db_1.supabaseAdmin
            .from('workspaces')
            .select('stripe_customer_id')
            .eq('id', wsId)
            .single();
        if (!(ws === null || ws === void 0 ? void 0 : ws.stripe_customer_id)) {
            return res.status(400).json({ error: 'No active Stripe billing profile for this workspace' });
        }
        const portal = await stripe.billingPortal.sessions.create({
            customer: ws.stripe_customer_id,
            return_url: `${FRONTEND_URL}/settings?tab=billing`,
        });
        res.status(200).json({ url: portal.url });
    }
    catch (err) {
        console.error('Error creating customer portal session:', err);
        res.status(500).json({ error: (err === null || err === void 0 ? void 0 : err.message) || 'Failed to open billing portal' });
    }
};
exports.createCustomerPortalSession = createCustomerPortalSession;
const handleStripeWebhook = async (req, res) => {
    var _a, _b, _c, _d;
    if (!stripe || !STRIPE_WEBHOOK_SECRET) {
        return res.status(503).json({ error: 'Stripe webhook not configured' });
    }
    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
        return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
    }
    catch (err) {
        console.error('Stripe webhook signature verification failed:', err.message);
        return res.status(400).json({ error: 'Invalid webhook signature' });
    }
    try {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const workspaceId = (_a = session.metadata) === null || _a === void 0 ? void 0 : _a.workspaceId;
            const plan = ((_b = session.metadata) === null || _b === void 0 ? void 0 : _b.plan) || 'growth';
            if (workspaceId) {
                await db_1.supabaseAdmin
                    .from('workspaces')
                    .update({
                    plan,
                    stripe_subscription_id: typeof session.subscription === 'string' ? session.subscription : null,
                    subscription_status: 'active',
                })
                    .eq('id', workspaceId);
                await (0, audit_1.recordAuditLog)({
                    workspaceId,
                    actorId: 'stripe_webhook',
                    action: 'billing.plan_upgraded',
                    targetType: 'workspace',
                    targetId: workspaceId,
                    metadata: { plan },
                });
            }
        }
        else if (event.type === 'customer.subscription.updated' ||
            event.type === 'customer.subscription.deleted') {
            const sub = event.data.object;
            const workspaceId = (_c = sub.metadata) === null || _c === void 0 ? void 0 : _c.workspaceId;
            if (workspaceId) {
                const isDeleted = event.type === 'customer.subscription.deleted' || sub.status === 'canceled';
                await db_1.supabaseAdmin
                    .from('workspaces')
                    .update({
                    plan: isDeleted ? 'starter' : ((_d = sub.metadata) === null || _d === void 0 ? void 0 : _d.plan) || 'growth',
                    subscription_status: sub.status,
                })
                    .eq('id', workspaceId);
            }
        }
        else if (event.type === 'invoice.payment_failed') {
            const invoice = event.data.object;
            const customerId = typeof invoice.customer === 'string' ? invoice.customer : null;
            if (customerId) {
                await db_1.supabaseAdmin
                    .from('workspaces')
                    .update({ subscription_status: 'past_due' })
                    .eq('stripe_customer_id', customerId);
            }
        }
        res.status(200).json({ received: true });
    }
    catch (err) {
        console.error('Error processing Stripe webhook:', err);
        res.status(500).json({ error: 'Webhook handler failed' });
    }
};
exports.handleStripeWebhook = handleStripeWebhook;
