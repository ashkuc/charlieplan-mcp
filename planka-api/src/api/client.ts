import Axios, { AxiosRequestConfig, AxiosInstance } from 'axios';

export type {AxiosRequestConfig, AxiosInstance } from 'axios';

export type ApiClient = <T>(config: AxiosRequestConfig) => Promise<T>;

export const createAxiosInstance = (baseURL: string, apiKey: string): AxiosInstance => {
  // Swagger servers.url = "/api", so always resolve against <host>/api.
  // Normalise to avoid double /api if the user already included it.
  const base = baseURL.replace(/\/+$/, '').replace(/\/api$/, '') + '/api';
  return Axios.create({
    baseURL: base,
    headers: {
      'X-API-Key': apiKey,
    },
  });
};

export const createApiClient = (axiosInstance: AxiosInstance): ApiClient => {
  return <T>(config: AxiosRequestConfig): Promise<T> => {
    return axiosInstance(config).then(response => response.data);
  }
};

