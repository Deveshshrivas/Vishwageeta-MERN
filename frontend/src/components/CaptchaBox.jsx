import { useState, useEffect, useCallback, useRef } from 'react';
import { FiRefreshCw, FiAlertCircle } from 'react-icons/fi';
import API from '../utils/api';
import './CaptchaBox.scss';

export default function CaptchaBox({ onChange, resetKey }) {
    const [svg, setSvg] = useState(null);
    const [answer, setAnswer] = useState('');
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Keep a stable ref to onChange so fetchCaptcha never needs it as a dep
    const onChangeRef = useRef(onChange);
    useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

    const fetchCaptcha = useCallback(async () => {
        setLoading(true);
        setError('');
        setAnswer('');
        setToken('');
        setSvg(null);
        onChangeRef.current('', '');

        try {
            const res = await API.get('/captcha', {
                withCredentials: true,
                responseType: 'text',
            });
            if (res?.data?.trim()) {
                setSvg(res.data);
                setToken(res.headers?.['x-captcha-token'] || '');
            } else {
                setError('Captcha not available');
            }
        } catch {
            setError('Failed to load captcha');
        } finally {
            setLoading(false);
        }
    }, []); // no deps — stable for the lifetime of the component

    // Fetch on mount; also re-fetch when parent increments resetKey
    useEffect(() => {
        fetchCaptcha();
    }, [fetchCaptcha, resetKey]);

    const handleChange = (e) => {
        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
        setAnswer(val);
        setError('');
        onChangeRef.current(val, token);
    };

    return (
        <div className="captcha">
            <div className="captcha__imageRow">
                {loading ? (
                    <div className="captcha__skeleton" />
                ) : svg ? (
                    <div
                        className="captcha__svg"
                        dangerouslySetInnerHTML={{ __html: svg }}
                    />
                ) : (
                    <div className="captcha__placeholder">
                        {error || 'Captcha unavailable'}
                    </div>
                )}

                <button
                    type="button"
                    className="captcha__reload"
                    onClick={fetchCaptcha}
                    disabled={loading}
                    title="Reload captcha"
                >
                    <FiRefreshCw className={loading ? 'spin' : ''} />
                </button>
            </div>

            <div className="captcha__inputRow">
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit code"
                    value={answer}
                    onChange={handleChange}
                    disabled={!svg}
                    className={`captcha__input${error ? ' is-error' : ''}`}
                />
            </div>

            {error && (
                <div className="captcha__error">
                    <FiAlertCircle size={13} />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}
