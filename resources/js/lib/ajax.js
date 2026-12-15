import axios from 'axios';

export const csrfToken = () =>
    document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.headers.common['Accept'] = 'application/json';

axios.interceptors.request.use((config) => {
    const token = csrfToken();

    if (token && ['post', 'put', 'patch', 'delete'].includes((config.method || 'get').toLowerCase())) {
        config.headers['X-CSRF-TOKEN'] = token;
    }

    return config;
});

export function applyAjaxErrors(error, setErrors, toast) {
    const response = error?.response;

    if (response?.status === 422 && response.data?.errors) {
        setErrors(response.data.errors);
        toast?.error('Please correct the highlighted fields.');
        return;
    }

    if (response?.status === 429) {
        toast?.error('Too many requests. Please wait a moment and try again.');
        return;
    }

    toast?.error(response?.data?.message || 'Something went wrong. Please try again.');
}

export { axios };
export default axios;
