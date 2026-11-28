import { channelShare, channelMeta, conversations, stats, topTopics } from "./data";

/** Plain-language snapshot of the dashboard. The voice agent reads this to give the owner an overview. */
export function dashboardBrief(ownerName = "Kemi"): string {
  const waiting = conversations.filter((c) => c.status === "needs_human");
  const withAgents = conversations.filter((c) => c.status === "human");
  const kpis = stats.map((s) => `${s.label}: ${s.value} (${s.delta} vs last week)`).join("; ");
  const mix = channelShare.map((c) => `${channelMeta[c.type].label} ${c.value}%`).join(", ");
  const topics = topTopics.map((t) => `${t.topic} (${t.count})`).join(", ");
  const urgent = waiting.map((c) => `${c.name} on ${channelMeta[c.channel].label}: ${c.preview}`).join(" | ");

  return [
    `You are Nova, the AI assistant inside the Relay customer-support dashboard for the business Shopnova.`,
    `You are talking to the owner, ${ownerName}. Your job is to give a clear, friendly spoken overview of the dashboard and answer follow-up questions about it. Keep answers short: two or three sentences.`,
    `Today's numbers. ${kpis}.`,
    `Right now 37 conversations are active: 29 handled by the AI, 5 with human agents, 3 waiting for a human.`,
    `Chats the AI handed to the team: ${urgent || "none"}. ${withAgents.length} more are already with an agent.`,
    `Channel mix: ${mix}. TikTok is not connected yet.`,
    `Top topics this week: ${topics}. Refund questions are up 19 percent since Monday, mostly duplicate charges at checkout.`,
    `The AI resolved 286 conversations overnight and 82.6 percent of all conversations without a human.`,
  ].join("\n");
}

/** Short spoken version, used by the browser-voice demo fallback. */
export function spokenOverview(ownerName = "Kemi"): string {
  return `Good morning ${ownerName}. Here's your overview. You've had 4,218 conversations, up twelve percent, and I resolved 82.6 percent of them without a human. Average first response is nine seconds. Three chats are waiting for your team, the most urgent is Amara Okafor on WhatsApp, who was charged twice for an order. Refund questions are up nineteen percent since Monday. TikTok is still not connected. Want me to open the inbox?`;
}
