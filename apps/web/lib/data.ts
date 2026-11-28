export type ChannelType = "whatsapp" | "instagram" | "facebook" | "tiktok" | "email";
export type ConvStatus = "bot" | "needs_human" | "human" | "resolved";

export const channelMeta: Record<ChannelType, { label: string; color: string; bg: string }> = {
  whatsapp: { label: "WhatsApp", color: "#25D366", bg: "rgba(37,211,102,0.14)" },
  instagram: { label: "Instagram", color: "#E1306C", bg: "rgba(225,48,108,0.14)" },
  facebook: { label: "Facebook", color: "#1877F2", bg: "rgba(24,119,242,0.14)" },
  tiktok: { label: "TikTok", color: "#FE2C55", bg: "rgba(254,44,85,0.14)" },
  email: { label: "Email", color: "#F59E0B", bg: "rgba(245,158,11,0.14)" },
};

export const statusMeta: Record<ConvStatus, { label: string; cls: string }> = {
  bot: { label: "AI handling", cls: "bg-brand-soft text-brand ring-brand/25" },
  needs_human: { label: "Needs human", cls: "bg-neg/10 text-neg ring-neg/25" },
  human: { label: "With agent", cls: "bg-warn/10 text-warn ring-warn/25" },
  resolved: { label: "Resolved", cls: "bg-pos/10 text-pos ring-pos/25" },
};

export type Message = {
  from: "customer" | "bot" | "agent";
  text: string;
  time: string;
};

export type Conversation = {
  id: string;
  name: string;
  handle: string;
  channel: ChannelType;
  status: ConvStatus;
  preview: string;
  time: string;
  unread: number;
  sentiment: "positive" | "neutral" | "negative";
  tags: string[];
  messages: Message[];
};

export const conversations: Conversation[] = [
  {
    id: "c1",
    name: "Amara Okafor",
    handle: "+234 803 555 0142",
    channel: "whatsapp",
    status: "needs_human",
    preview: "I was charged twice for my order, please help",
    time: "2m",
    unread: 2,
    sentiment: "negative",
    tags: ["Billing", "Refund"],
    messages: [
      { from: "customer", text: "Hi, I placed an order yesterday (#48213)", time: "10:41" },
      { from: "bot", text: "Hi Amara! Happy to help with order #48213. What's going on?", time: "10:41" },
      { from: "customer", text: "I was charged twice for my order, please help", time: "10:42" },
      { from: "bot", text: "I'm sorry about that. Refunds need a team member to review, so I'm bringing one in now. They'll reply within 15 minutes.", time: "10:42" },
    ],
  },
  {
    id: "c2",
    name: "Daniel Mensah",
    handle: "@danielm.ng",
    channel: "instagram",
    status: "bot",
    preview: "Do you deliver to Abuja and how long does it take?",
    time: "6m",
    unread: 0,
    sentiment: "neutral",
    tags: ["Shipping"],
    messages: [
      { from: "customer", text: "Do you deliver to Abuja and how long does it take?", time: "10:36" },
      { from: "bot", text: "Yes, we deliver to Abuja! Standard delivery takes 2-3 business days and costs ₦2,500. Express (next day) is ₦4,800. Want me to check a specific item?", time: "10:36" },
      { from: "customer", text: "Express please, thanks!", time: "10:37" },
      { from: "bot", text: "Great choice. You can pick Express at checkout. Anything else I can help with?", time: "10:37" },
    ],
  },
  {
    id: "c3",
    name: "Sofia Alvarez",
    handle: "sofia.alvarez@mail.com",
    channel: "email",
    status: "human",
    preview: "Re: Wholesale pricing for 200+ units",
    time: "21m",
    unread: 0,
    sentiment: "positive",
    tags: ["Sales", "Wholesale"],
    messages: [
      { from: "customer", text: "We're a boutique chain interested in wholesale pricing for 200+ units.", time: "09:58" },
      { from: "bot", text: "Thanks for your interest, Sofia! Wholesale deals are handled by our sales team. I've passed your request to them.", time: "09:58" },
      { from: "agent", text: "Hi Sofia, this is Kemi from sales. Sending our wholesale catalogue and tiered pricing now.", time: "10:20" },
    ],
  },
  {
    id: "c4",
    name: "Tunde Bakare",
    handle: "Tunde B.",
    channel: "facebook",
    status: "bot",
    preview: "What time do you open on Saturdays?",
    time: "34m",
    unread: 0,
    sentiment: "neutral",
    tags: ["Hours"],
    messages: [
      { from: "customer", text: "What time do you open on Saturdays?", time: "10:08" },
      { from: "bot", text: "We're open Saturdays from 9:00 AM to 5:00 PM. See you then!", time: "10:08" },
    ],
  },
  {
    id: "c5",
    name: "Lena Fischer",
    handle: "@lena.f",
    channel: "tiktok",
    status: "resolved",
    preview: "Thank you, that fixed it!",
    time: "1h",
    unread: 0,
    sentiment: "positive",
    tags: ["Product"],
    messages: [
      { from: "customer", text: "My discount code SPRING20 isn't working", time: "09:30" },
      { from: "bot", text: "SPRING20 expired on March 31. You can use WELCOME10 for 10% off instead.", time: "09:30" },
      { from: "customer", text: "Thank you, that fixed it!", time: "09:32" },
    ],
  },
  {
    id: "c6",
    name: "Chidi Eze",
    handle: "+234 701 555 0199",
    channel: "whatsapp",
    status: "bot",
    preview: "Is the blue backpack back in stock?",
    time: "1h",
    unread: 0,
    sentiment: "neutral",
    tags: ["Stock"],
    messages: [
      { from: "customer", text: "Is the blue backpack back in stock?", time: "09:12" },
      { from: "bot", text: "The Blue Voyager backpack is restocking on Friday. Want me to notify you when it's available?", time: "09:12" },
    ],
  },
  {
    id: "c7",
    name: "Priya Nair",
    handle: "priya.nair@mail.com",
    channel: "email",
    status: "resolved",
    preview: "Invoice received, thanks",
    time: "3h",
    unread: 0,
    sentiment: "positive",
    tags: ["Billing"],
    messages: [
      { from: "customer", text: "Could you resend my invoice for March?", time: "07:20" },
      { from: "bot", text: "Done! I've emailed your March invoice to priya.nair@mail.com.", time: "07:20" },
      { from: "customer", text: "Invoice received, thanks", time: "07:25" },
    ],
  },
];

export const stats = [
  { label: "Conversations", value: "4,218", delta: "+12.4%", up: true, spark: [12, 18, 14, 22, 19, 27, 31] },
  { label: "AI resolution rate", value: "82.6%", delta: "+4.1%", up: true, spark: [60, 64, 66, 70, 73, 78, 83] },
  { label: "Avg. first response", value: "9s", delta: "-38%", up: true, spark: [40, 32, 28, 22, 18, 12, 9] },
  { label: "Customer satisfaction", value: "4.7", delta: "+0.2", up: true, spark: [4.1, 4.3, 4.3, 4.5, 4.5, 4.6, 4.7] },
];

export const volume = [
  { d: "Mon", ai: 420, human: 64 },
  { d: "Tue", ai: 510, human: 72 },
  { d: "Wed", ai: 480, human: 90 },
  { d: "Thu", ai: 590, human: 81 },
  { d: "Fri", ai: 640, human: 96 },
  { d: "Sat", ai: 380, human: 41 },
  { d: "Sun", ai: 310, human: 33 },
];

export const channelShare = [
  { type: "whatsapp" as ChannelType, value: 46 },
  { type: "instagram" as ChannelType, value: 24 },
  { type: "facebook" as ChannelType, value: 14 },
  { type: "email" as ChannelType, value: 11 },
  { type: "tiktok" as ChannelType, value: 5 },
];

export const topTopics = [
  { topic: "Order status", count: 812 },
  { topic: "Shipping & delivery", count: 604 },
  { topic: "Refunds & returns", count: 377 },
  { topic: "Product questions", count: 351 },
  { topic: "Billing", count: 214 },
];

export const channels = [
  { type: "whatsapp" as ChannelType, name: "WhatsApp", detail: "+234 803 555 0100", status: "connected", messages: "1,940", note: "Connected via QR session" },
  { type: "instagram" as ChannelType, name: "Instagram", detail: "@shopnova.ng", status: "connected", messages: "1,012", note: "DMs and comments" },
  { type: "facebook" as ChannelType, name: "Facebook Messenger", detail: "Shopnova Nigeria", status: "connected", messages: "590", note: "Page inbox" },
  { type: "email" as ChannelType, name: "Email", detail: "support@shopnova.com", status: "connected", messages: "464", note: "IMAP + SMTP" },
  { type: "tiktok" as ChannelType, name: "TikTok", detail: "Not connected", status: "available", messages: "-", note: "Direct messages" },
];

export const docs = [
  { name: "Shipping & delivery policy", type: "PDF", size: "184 KB", updated: "2 days ago", status: "Indexed", chunks: 24 },
  { name: "Returns & refunds FAQ", type: "Markdown", size: "42 KB", updated: "5 days ago", status: "Indexed", chunks: 11 },
  { name: "Product catalogue 2026", type: "CSV", size: "1.2 MB", updated: "1 week ago", status: "Indexed", chunks: 318 },
  { name: "Pricing & promo codes", type: "Doc", size: "36 KB", updated: "Today", status: "Indexing", chunks: 0 },
  { name: "shopnova.com/help", type: "Website", size: "-", updated: "3 days ago", status: "Indexed", chunks: 57 },
];

export const team = [
  { name: "Kemi Adeyemi", role: "Support lead", online: true },
  { name: "Ife Balogun", role: "Agent", online: true },
  { name: "Marcus Webb", role: "Agent", online: false },
];
