import { Capacitor, registerPlugin } from '@capacitor/core';
import { PLAN_TYPES, PlanType } from '../types';
import { isNative } from './platform';

// What Siri asked for. Siri is for input only: ios/App/App/SiriIntents.swift (App Intents) and
// SiriListsHandler.swift (SiriKit Lists, no Shortcuts app needed) both build save. siri.md lists the phrases
export type VoiceCommand = { action: 'save'; title: string; categoryId?: string; type?: PlanType };

// Local native plugin: ios/App/App/SiriInboxPlugin.swift (iOS only; there's no Android side).
// Commands wait natively until getPending takes them; voiceCommand only says that one has arrived.
export type SiriStatus = 'authorized' | 'denied' | 'restricted' | 'notDetermined';

interface SiriInboxPlugin {
  getPending(): Promise<{ items: Record<string, unknown>[] }>;
  siriStatus(): Promise<{ status: SiriStatus }>;
  requestSiri(): Promise<{ status: SiriStatus }>;
  addListener(event: 'voiceCommand', cb: () => void): Promise<{ remove: () => Promise<void> }>;
}

const SiriInbox = registerPlugin<SiriInboxPlugin>('SiriInbox');

export const isSiriAvailable = () => isNative && Capacitor.getPlatform() === 'ios';

const str = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

// Keep only well-formed commands; a missing or unknown type is dropped so the plan takes its verb's default kind
function toCommand(raw: Record<string, unknown>): VoiceCommand | null {
  const action = raw.action;
  if (action === 'save') {
    const title = str(raw.title);
    const type = PLAN_TYPES.find((p) => p === raw.type);
    return title ? { action, title, categoryId: str(raw.categoryId), type } : null;
  }
  return null;
}

// Call back for every command waiting now and for each one that arrives later. iOS only; returns a cleanup.
export function onVoiceCommand(cb: (command: VoiceCommand) => void): () => void {
  if (!isSiriAvailable()) return () => {};
  // getPending removes the commands natively, so always deliver what it returns, even after cleanup
  const drain = () =>
    SiriInbox.getPending()
      .then(({ items }) =>
        items.forEach((raw) => {
          const command = toCommand(raw);
          if (command) cb(command);
        })
      )
      .catch((err) => console.error('Could not read Siri commands:', err));

  const handle = SiriInbox.addListener('voiceCommand', drain);
  drain();
  return () => {
    handle.then((h) => h.remove()).catch(() => {});
  };
}

// Whether SiriKit ("Add buy milk to Wishy") may run; null off iOS
export async function getSiriStatus(): Promise<SiriStatus | null> {
  if (!isSiriAvailable()) return null;
  try {
    return (await SiriInbox.siriStatus()).status;
  } catch {
    return null;
  }
}

// Shows iOS's Siri permission prompt (once; afterwards it only reports the answer)
export async function requestSiri(): Promise<SiriStatus | null> {
  if (!isSiriAvailable()) return null;
  try {
    return (await SiriInbox.requestSiri()).status;
  } catch {
    return null;
  }
}
