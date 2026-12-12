/** Viewer roles that can be allowed to redeem a reward. */
export type RedeemRole = "subscriber" | "vip" | "moderator";

export const REDEEM_ROLES: readonly RedeemRole[] = ["subscriber", "vip", "moderator"];

/**
 * Per-reward settings that apply to the reward itself rather than to one of its
 * features. Stored at `rewardSettings.<rewardId>` in the features document.
 */
export interface RewardSettings {
    /**
     * Roles allowed to redeem. Omitted or empty means everyone can redeem.
     * The broadcaster and moderators can always redeem.
     */
    allowedRoles?: RedeemRole[];
    /** What happens to a redemption from a viewer without an allowed role. */
    onDenied?: "refund";
    /**
     * Mark allowed redemptions as fulfilled. Set when the request queue was
     * turned on only so denied redemptions can be refunded.
     */
    autoFulfill?: boolean;
}

export const isRedeemRole = (value: unknown): value is RedeemRole =>
    typeof value === "string" && (REDEEM_ROLES as readonly string[]).indexOf(value) !== -1;

/** Valid, de-duplicated allowed roles. An empty list means everyone can redeem. */
export const getAllowedRedeemRoles = (settings: RewardSettings | null | undefined): RedeemRole[] => {
    const roles = Array.isArray(settings?.allowedRoles) ? settings!.allowedRoles : [];
    return REDEEM_ROLES.filter((role) => roles.indexOf(role) !== -1);
};

export const isRewardSettings = (value: unknown): value is RewardSettings => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const settings = value as RewardSettings;
    if (settings.allowedRoles !== undefined) {
        if (!Array.isArray(settings.allowedRoles)) return false;
        if (!settings.allowedRoles.every(isRedeemRole)) return false;
    }
    if (settings.onDenied !== undefined && settings.onDenied !== "refund") return false;
    if (settings.autoFulfill !== undefined && typeof settings.autoFulfill !== "boolean") return false;
    return true;
};
