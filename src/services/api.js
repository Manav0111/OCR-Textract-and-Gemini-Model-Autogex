import axios from 'axios';
import { emails } from '../data/emails';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const USE_MOCK = !BASE_URL;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function fetchEmails() {
  if (USE_MOCK) {
    await delay(600);
    return { data: emails };
  }
  return axios.get(`${BASE_URL}/api/autogex/emails`);
}

// emailId is the unique composite id (e.g. "autogex_gmail_xxx_file.jpg")
export async function fetchEmailById(emailId) {
  if (USE_MOCK) {
    await delay(300);
    const email = emails.find((e) => e.id === emailId);
    if (!email) throw new Error('Email not found');
    return { data: email };
  }
  return axios.get(`${BASE_URL}/api/autogex/emails/${emailId}`);
}

// emailId = unique composite id (for exact mock lookup)
// messageId = email's messageId (for real API endpoint)
export async function runOcr(emailId, messageId) {
  if (USE_MOCK) {
    await delay(2200);
    const email = emails.find((e) => e.id === emailId);
    return { data: email?.ocrResult ?? { status: 'extracted', emailId } };
  }
  return axios.post(`${BASE_URL}/api/autogex/ocr/${messageId}`);
}
