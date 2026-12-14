import { TauntAnnouncementLanguage } from "../../taunts/announcement";

/**
 * pending   waiting for a stream that qualifies
 * sending   claimed by the sender; never picked up again
 * posted    reached chat
 * skipped   not needed: a viewer threw first, or the reward or Taunt is gone
 * cancelled the streamer cancelled it
 * expired   no qualifying stream before `expiresAt`
 * failed    Twitch refused the message, or the send result is unknown
 */
export type ChatAnnouncementStatus =
    | "pending"
    | "sending"
    | "posted"
    | "skipped"
    | "cancelled"
    | "expired"
    | "failed";

/** One-time chat announcement for a new reward. One document per reward, ever. */
export interface ChatAnnouncementDocument {
    /** `${broadcasterId}:${rewardId}` */
    _id: string;
    broadcasterId: string;
    rewardId: string;
    kind: "tauntLaunch";
    language: TauntAnnouncementLanguage;
    /** "now": post as soon as the channel is live with the overlay on. "nextStream": wait for viewers. */
    when: "now" | "nextStream";
    status: ChatAnnouncementStatus;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date;
    /** Live streams seen while pending. The viewer bar drops once this passes the limit. */
    streamsTried: number;
    currentStreamId?: string;
    claimedAt?: Date;
    postedAt?: Date;
    method?: "announcement" | "message";
    /** The exact text that was sent. */
    message?: string;
    viewerCountAtPost?: number;
    streamIdAtPost?: string;
    /** Why it was skipped or failed. */
    reason?: string;
    cancelledAt?: Date;
}

export default ChatAnnouncementDocument;
