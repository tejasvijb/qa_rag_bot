import axios, { AxiosInstance, Cancel } from "axios";
import {
    ApiRequestConfig,
    WithAbortFn,
    ApiExecutor,
    ApiExecutorArgs,
    ApiError,
} from "./api.types"; // Default config for the axios instance

// Set different base URL based on the environment

const axiosParams = {
    baseURL: process.env.NEXT_PUBLIC_BASE_URL,
    withCredentials: true,
};

// Create axios instance with default params
const axiosInstance = axios.create(axiosParams);

// Add request interceptor to log requests
axiosInstance.interceptors.request.use((config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
        headers: config.headers,
        withCredentials: config.withCredentials,
        config,
    });
    return config;
});

// Add response interceptor to handle 401 errors
axiosInstance.interceptors.response.use(
    (response) => {
        console.log(
            `[API Response] ${response.status} ${response.config.url}`,
            response.data,
        );
        return response;
    },
    (error) => {
        console.error(
            `[API Error] ${error.response?.status} ${error.config?.url}`,
            error.response?.data,
        );
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            // Only redirect if not already on sign-in page
            if (
                typeof window !== "undefined" &&
                !window.location.pathname.includes("/sign-in")
            ) {
                window.location.href = "/sign-in";
            }
        }
        return Promise.reject(error);
    },
);

export const didAbort = (
    error: unknown,
): error is Cancel & { aborted: boolean } => axios.isCancel(error);

const getCancelSource = () => axios.CancelToken.source();

export const isApiError = (error: unknown): error is ApiError => {
    return axios.isAxiosError(error);
};

const withAbort = <T>(fn: WithAbortFn) => {
    const executor: ApiExecutor<T> = async (...args: ApiExecutorArgs) => {
        const originalConfig = args[args.length - 1] as ApiRequestConfig;

        // Extract abort property from the config
        const { abort, ...config } = originalConfig;

        // Create cancel token and abort method only if abort
        // function was passed

        if (typeof abort === "function") {
            const { cancel, token } = getCancelSource();
            config.cancelToken = token;
            abort(cancel);
        }

        try {
            if (args.length > 2) {
                const [url, body] = args;
                return await fn<T>(url, body, config);
            } else {
                const [url] = args;
                return await fn<T>(url, config);
            }
        } catch (error) {
            // Add "aborted" property to the error if the request was cancelled
            if (didAbort(error)) {
                error.aborted = true;
            }

            throw error;
        }
    };

    return executor;
};

//Main apifunction
const api = (axios: AxiosInstance) => {
    return {
        get: <T>(url: string, config: ApiRequestConfig = {}) =>
            withAbort<T>(axios.get)(url, config),
        delete: <T>(url: string, config: ApiRequestConfig = {}) =>
            withAbort<T>(axios.delete)(url, config),
        post: <T>(url: string, body: unknown, config: ApiRequestConfig = {}) =>
            withAbort<T>(axios.post)(url, body, config),
        patch: <T>(url: string, body: unknown, config: ApiRequestConfig = {}) =>
            withAbort<T>(axios.patch)(url, body, config),
        put: <T>(url: string, body: unknown, config: ApiRequestConfig = {}) =>
            withAbort<T>(axios.put)(url, body, config),
    };
};

export default api(axiosInstance);
