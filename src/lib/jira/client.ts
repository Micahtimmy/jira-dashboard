import axios, { AxiosInstance, AxiosError } from 'axios';

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

function createJiraClient(): AxiosInstance {
  if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
    throw new Error(
      'JIRA configuration missing. Please set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN in .env.local'
    );
  }

  const auth = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

  const client = axios.create({
    baseURL: JIRA_BASE_URL,
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    timeout: 30000,
  });

  client.interceptors.request.use((config) => {
    console.log(`[JIRA API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        throw new Error(
          'JIRA authentication failed. Check JIRA_EMAIL and JIRA_API_TOKEN in .env.local'
        );
      }
      if (error.response?.status === 403) {
        throw new Error(
          'JIRA authorization failed. Check that your API token has access to this project'
        );
      }
      if (error.response?.status === 429) {
        throw new Error(
          'JIRA rate limit reached. Please wait 30 seconds and try again.'
        );
      }
      throw error;
    }
  );

  return client;
}

let jiraClientInstance: AxiosInstance | null = null;

export function getJiraClient(): AxiosInstance {
  if (!jiraClientInstance) {
    jiraClientInstance = createJiraClient();
  }
  return jiraClientInstance;
}

export function isJiraConfigured(): boolean {
  return !!(JIRA_BASE_URL && JIRA_EMAIL && JIRA_API_TOKEN);
}
