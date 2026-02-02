import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { LoginFormData, LoginFormErrors } from '../types';
import styles from './LoginPage.module.scss';

// Placeholder for logo - replace with actual asset import
// import amarokLogo from '@/assets/images/logos/amarok-logo.png';

/**
 * Validates login form data
 */
function validateForm(data: LoginFormData): LoginFormErrors {
    const errors: LoginFormErrors = {};

    // Username validation
    if (!data.username.trim()) {
        errors.username = 'Enter Username';
    } else if (data.username.length < 4) {
        errors.username = 'Username must be at least 4 characters';
    } else if (data.username.length > 255) {
        errors.username = 'Username must be less than 255 characters';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.username)) {
        errors.username = 'Please enter a valid email address';
    }

    // Password validation
    if (!data.password) {
        errors.password = 'Enter Password';
    } else if (data.password.length < 4) {
        errors.password = 'Password must be at least 4 characters';
    } else if (data.password.length > 50) {
        errors.password = 'Password must be less than 50 characters';
    }

    return errors;
}

/**
 * Login page component
 *
 * Renders the AMAROK User Portal login form with username/password fields,
 * form validation, and links to password reset and registration.
 */
export default function LoginPage() {
    const [formData, setFormData] = useState<LoginFormData>({
        username: '',
        password: '',
    });
    const [errors, setErrors] = useState<LoginFormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    /**
     * Handles input field changes
     */
    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setFormData((prev) => ({ ...prev, [name]: value }));

            // Clear error when user starts typing
            if (errors[name as keyof LoginFormErrors]) {
                setErrors((prev) => ({ ...prev, [name]: undefined }));
            }
        },
        [errors]
    );

    /**
     * Handles form submission
     */
    const handleSubmit = useCallback(
        async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();

            // Validate form
            const validationErrors = validateForm(formData);
            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                return;
            }

            setIsSubmitting(true);

            try {
                // TODO: Replace with actual API call using auth service
                // await authService.login(formData);
                console.log('Login attempt:', formData.username);

                // Simulate API call for now
                await new Promise((resolve) => setTimeout(resolve, 1000));

                // TODO: Navigate to dashboard on success
                // navigate(ROUTES.DASHBOARD);
            } catch (error) {
                console.error('Login failed:', error);
                setErrors({ username: 'Invalid username or password' });
            } finally {
                setIsSubmitting(false);
            }
        },
        [formData]
    );

    /**
     * Handles Enter key press on input fields
     */
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const form = e.currentTarget.form;
                if (form) {
                    form.requestSubmit();
                }
            }
        },
        []
    );

    return (
        <div className={styles.loginPage}>
            {/* Background watermark */}
            <div
                className={styles.backgroundWatermark}
                aria-hidden="true"
            />

            <div className={styles.loginContainer}>
                {/* Logo section */}
                <div className={styles.logoSection}>
                    <img
                        src="https://therok-development.amarok.com/web-resources-1.0.0/amarok/img/logo.png"
                        alt="AMAROK Ultimate Perimeter Security"
                        className={styles.logo}
                    />
                    <h1 className={styles.title}>User Portal</h1>
                </div>

                {/* Login form */}
                <form
                    id="login-form"
                    className={styles.loginForm}
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <div className={styles.formGroup}>
                        <label htmlFor="username" className={styles.label}>
                            Username
                        </label>
                        <input
                            id="username"
                            name="username"
                            type="email"
                            className={`${styles.input} ${errors.username ? styles.hasError : ''}`}
                            placeholder="Enter Email"
                            autoComplete="email"
                            value={formData.username}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            disabled={isSubmitting}
                        />
                        {errors.username && (
                            <span className={styles.errorMessage}>
                                {errors.username}
                            </span>
                        )}
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="password" className={styles.label}>
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            className={`${styles.input} ${errors.password ? styles.hasError : ''}`}
                            placeholder="Enter Password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            disabled={isSubmitting}
                        />
                        {errors.password && (
                            <span className={styles.errorMessage}>
                                {errors.password}
                            </span>
                        )}
                    </div>

                    <button
                        id="login-button"
                        type="submit"
                        className={styles.submitButton}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                {/* Links section */}
                <div className={styles.linksSection}>
                    <Link to="/forgot-password" className={styles.link}>
                        Forgot your password?
                    </Link>
                    <Link to="/register" className={styles.link}>
                        Register
                    </Link>
                </div>
            </div>
        </div>
    );
}
