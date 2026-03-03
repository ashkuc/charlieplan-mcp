import { createApiClient, createAxiosInstance } from 'planka-api';

import { config } from '../config';

export const getApiClient = (apiKey: string) => createApiClient(createAxiosInstance(config.plankaUrl, apiKey));
