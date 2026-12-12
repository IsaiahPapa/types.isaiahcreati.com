import { Feature } from "../../rewards/Feature";
import { RewardSettings } from "../../rewards/RewardSettings";

export interface FeaturesDocument {
    uuid4: string;
    features: { [uuid: string]: Feature[] };
    /** Settings for the reward itself, keyed by reward id. */
    rewardSettings?: { [rewardId: string]: RewardSettings };
}

export default FeaturesDocument;
