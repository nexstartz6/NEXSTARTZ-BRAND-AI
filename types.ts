export enum Tool {
  NAME_GENERATOR = 'name-generator',
  SLOGAN_GENERATOR = 'slogan-generator',
  TRADEMARK_CHECK = 'trademark-check',
  DOMAIN_REGISTER = 'domain-register',
  COMPETITOR_CHECK = 'competitor-check',
  VOICE_CHAT = 'voice-chat',
  REGISTRATION_GUIDE = 'registration-guide',
}

export interface BrandName {
    name: string;
    description: string;
}

export interface DomainInfo {
    domain: string;
    status: 'LIKELY_AVAILABLE' | 'LIKELY_TAKEN' | 'UNKNOWN';
    reason: string;
    registrars?: {
        name: string;
        link: string;
    }[];
}

export interface Competitor {
    name: string;
    summary: string;
    strengths: string[];
    weaknesses: string[];
}

export interface Source {
    uri: string;
    title: string;
}

export interface Transcript {
    speaker: 'user' | 'ai';
    text: string;
}

export interface RegistrationStep {
    step: string;
    details: string;
}

export interface RegistrationGuide {
    businessRegistration: RegistrationStep[];
    trademarkApplication: RegistrationStep[];
    onlinePresence: RegistrationStep[];
}