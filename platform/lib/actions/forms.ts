'use server';
/* AIC Creator Platform: every form, confirm dialog and save button submits through one of these.
   Stage 12 stand-in: each one answers OK and the screen moves to its designed next state, as the static front end
   did. Stage 13 plugs the backend in here (database writes, invites, Amazon Ads), and the screen only moves on
   when the answer is OK. Field names are the ones in the README Forms table. */
import { roleForEmail, HOME, type Role } from '@/lib/auth';

export type Fields = Record<string, string | string[]>;
export type Answer = { ok: true } | { ok: false; error: string };

const OK: Answer = { ok: true };

/* ---- public ---- */
export async function requestAccess(_f: Fields): Promise<Answer> {
  return OK;
}
export async function applyAsCreator(_f: Fields): Promise<Answer> {
  return OK;
}
export async function acceptInvite(_f: Fields): Promise<Answer> {
  return OK;
}

/* ---- access ---- */
export async function signIn(f: Fields): Promise<{ ok: true; role: Role; home: string }> {
  const role = roleForEmail(String(f.email || ''));
  return { ok: true, role, home: HOME[role] };
}
export async function requestPasswordReset(_f: Fields): Promise<Answer> {
  return OK;
}
export async function setNewPassword(_f: Fields): Promise<Answer> {
  return OK;
}

/* ---- onboarding ---- */
export async function createBrandAccount(_f: Fields): Promise<Answer> {
  return OK;
}
export async function connectAmazonAds(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveAdvertiserProfile(_f: Fields): Promise<Answer> {
  return OK;
}
export async function createCreatorAccount(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveCreatorAccounts(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveCreatorPayout(_f: Fields): Promise<Answer> {
  return OK;
}

/* ---- creator ---- */
export async function saveProfile(_f: Fields): Promise<Answer> {
  return OK;
}

/* ---- brand ---- */
export async function addReportRecipient(_f: Fields): Promise<Answer> {
  return OK;
}
export async function disconnectAmazonAds(_f: Fields): Promise<Answer> {
  return OK;
}

/* ---- admin ---- */
export async function addBrand(_f: Fields): Promise<Answer> {
  return OK;
}
export async function createCampaign(_f: Fields): Promise<Answer> {
  return OK;
}
export async function inviteCreators(_f: Fields): Promise<Answer> {
  return OK;
}
export async function inviteUser(_f: Fields): Promise<Answer> {
  return OK;
}
export async function addAdjustment(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveCommissionRule(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveWhiteLabel(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveSubscriptionEndpoint(_f: Fields): Promise<Answer> {
  return OK;
}
export async function saveSyncAlerts(_f: Fields): Promise<Answer> {
  return OK;
}
export async function createApiKey(_f: Fields): Promise<Answer> {
  return OK;
}
export async function revokeApiKey(_f: Fields): Promise<Answer> {
  return OK;
}
