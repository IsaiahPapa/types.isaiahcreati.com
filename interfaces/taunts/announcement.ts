import { throwables } from "./catalog";
import { allowedThrowItems, ThrowItemSettings } from "./index";

/**
 * The one-time chat message that tells a channel about a new Taunt reward.
 * The dashboard renders it as a preview and the alerts service renders it again
 * at post time with the reward's live title and cost, so both must share this.
 */

export const TAUNT_ANNOUNCEMENT_LANGUAGES = ["en", "es", "pt", "de", "fr", "ru"] as const;
export type TauntAnnouncementLanguage = (typeof TAUNT_ANNOUNCEMENT_LANGUAGES)[number];

export const TAUNT_ANNOUNCEMENT_LANGUAGE_NAMES: Record<TauntAnnouncementLanguage, string> = {
    en: "English",
    es: "Español",
    pt: "Português",
    de: "Deutsch",
    fr: "Français",
    ru: "Русский",
};

export const isTauntAnnouncementLanguage = (value: unknown): value is TauntAnnouncementLanguage =>
    typeof value === "string" && (TAUNT_ANNOUNCEMENT_LANGUAGES as readonly string[]).indexOf(value) !== -1;

/** Maps a Twitch `broadcaster_language` ("en", "pt-br", "other", ...) to a supported language. */
export const toTauntAnnouncementLanguage = (value: unknown): TauntAnnouncementLanguage => {
    const base = typeof value === "string" ? value.trim().toLowerCase().split(/[-_]/)[0] : "";
    return isTauntAnnouncementLanguage(base) ? base : "en";
};

export interface TauntAnnouncementInput {
    language: TauntAnnouncementLanguage;
    /** The reward's current title, exactly as viewers see it in the points menu. */
    title: string;
    /** The reward's current cost in channel points. */
    cost: number;
    /** The broadcaster's display name. */
    name: string;
    /** English item names for text-mode rewards; omitted for fixed and random rewards. */
    examples?: string[];
}

const LOCALES: Record<TauntAnnouncementLanguage, string> = {
    en: "en-US",
    es: "es-ES",
    pt: "pt-BR",
    de: "de-DE",
    fr: "fr-FR",
    ru: "ru-RU",
};

const formatCost = (language: TauntAnnouncementLanguage, cost: number): string => {
    try {
        return new Intl.NumberFormat(LOCALES[language]).format(cost);
    } catch {
        return String(cost);
    }
};

/** Russian needs the plural form that matches the number. */
const russianPoints = (cost: number): string => {
    const n = Math.abs(Math.trunc(cost));
    if (n % 10 === 1 && n % 100 !== 11) return "балл";
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return "балла";
    return "баллов";
};

const orWord: Record<TauntAnnouncementLanguage, string> = {
    en: "or",
    es: "o",
    pt: "ou",
    de: "oder",
    fr: "ou",
    ru: "или",
};

const headline = (
    language: TauntAnnouncementLanguage,
    title: string,
    cost: string,
    rawCost: number,
    name: string,
): string => {
    switch (language) {
        case "es":
            return `¡Nueva recompensa de puntos del canal: «${title}» (${cost} puntos)! Canjéala para lanzarle algo a la pantalla de ${name}.`;
        case "pt":
            return `Nova recompensa de pontos do canal: “${title}” (${cost} pontos)! Resgate para jogar alguma coisa na tela de ${name}.`;
        case "de":
            return `Neue Kanalpunkte-Belohnung: „${title}“ (${cost} Punkte)! Löse sie ein, um etwas auf den Bildschirm von ${name} zu werfen.`;
        case "fr":
            return `Nouvelle récompense de points de chaîne : « ${title} » (${cost} points) ! Échange-la pour lancer un truc sur l'écran de ${name}.`;
        case "ru":
            return `Новая награда за баллы канала: «${title}» (${cost} ${russianPoints(rawCost)})! Активируй её, чтобы бросить что-нибудь в экран ${name}.`;
        default:
            return `New channel point reward: “${title}” (${cost} points). Redeem it to throw something at ${name}'s screen!`;
    }
};

/** Text mode only matches English item names, so other languages say so. */
const textHint = (language: TauntAnnouncementLanguage, examples: string): string => {
    switch (language) {
        case "es":
            return `Escribe en inglés qué lanzar, como ${examples}.`;
        case "pt":
            return `Escreva em inglês o que jogar, como ${examples}.`;
        case "de":
            return `Schreib auf Englisch, was geworfen werden soll, z. B. ${examples}.`;
        case "fr":
            return `Écris en anglais quoi lancer, comme ${examples}.`;
        case "ru":
            return `Напиши по-английски, что бросить, например ${examples}.`;
        default:
            return `Type what to throw, like ${examples}.`;
    }
};

export const renderTauntAnnouncement = ({ language, title, cost, name, examples }: TauntAnnouncementInput): string => {
    const lang = isTauntAnnouncementLanguage(language) ? language : "en";
    const message = headline(lang, title.trim(), formatCost(lang, cost), cost, name.trim());
    const picked = (examples || []).map((item) => item.trim()).filter(Boolean).slice(0, 2);
    if (picked.length === 0) return message;
    const list = picked.length === 2 ? `${picked[0]} ${orWord[lang]} ${picked[1]}` : picked[0];
    return `${message} ${textHint(lang, list)}`;
};

/** Two English item names a viewer can type, for text-mode rewards only. */
export const tauntAnnouncementExamples = (settings: ThrowItemSettings): string[] | undefined => {
    if (settings.itemSelection.type !== "text") return undefined;
    return allowedThrowItems(settings.availableItems)
        .slice(0, 2)
        .map((id) => throwables.find((item) => item.id === id)?.name.toLowerCase())
        .filter((name): name is string => !!name);
};
