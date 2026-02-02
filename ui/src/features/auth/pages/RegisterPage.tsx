import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './RegisterPage.module.scss';

interface RegisterFormData {
    firstName: string;
    lastName: string;
    email: string;
    confirmEmail: string;
    title: string;
    phone: string;
    businessName: string;
    country: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    zip: string;
    alarmSystem: string;
    reasonForRequest: string;
}

type TouchedFields = Partial<Record<keyof RegisterFormData, boolean>>;

const US_STATES = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
    'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
    'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
    'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
    'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
    'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
    'Wisconsin', 'Wyoming'
];

const CANADA_PROVINCES = [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador',
    'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan'
];

// Validation messages for each field
const validationMessages: Partial<Record<keyof RegisterFormData, string>> = {
    firstName: 'Enter First and Last Name.',
    lastName: 'Enter First and Last Name.',
    email: 'Enter an email',
    confirmEmail: 'This field is required.',
    phone: 'Please enter your phone number',
    businessName: 'Please enter the name of the business',
    addressLine1: 'Please enter address',
    city: 'Please enter the city',
    state: 'Please select a state',
    zip: 'Please enter zip code',
    reasonForRequest: 'Please enter the reason for request',
};

export default function RegisterPage() {
    const [formData, setFormData] = useState<RegisterFormData>({
        firstName: '',
        lastName: '',
        email: '',
        confirmEmail: '',
        title: '',
        phone: '',
        businessName: '',
        country: 'United States',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zip: '',
        alarmSystem: '',
        reasonForRequest: '',
    });

    const [touched, setTouched] = useState<TouchedFields>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleBlur = (
        e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name } = e.target;
        setTouched((prev) => ({
            ...prev,
            [name]: true,
        }));
    };

    // Check if a field has an error (touched and empty for required fields)
    const hasError = (field: keyof RegisterFormData): boolean => {
        if (!touched[field]) return false;
        return formData[field].trim() === '';
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Mark all required fields as touched on submit
        setTouched({
            firstName: true,
            lastName: true,
            email: true,
            confirmEmail: true,
            phone: true,
            businessName: true,
            addressLine1: true,
            city: true,
            state: true,
            zip: true,
            reasonForRequest: true,
        });

        // Check if form is valid
        const requiredFields: (keyof RegisterFormData)[] = [
            'firstName', 'lastName', 'email', 'confirmEmail', 'phone',
            'businessName', 'addressLine1', 'city', 'state', 'zip', 'reasonForRequest'
        ];

        const isValid = requiredFields.every(field => formData[field].trim() !== '');

        if (!isValid) {
            return; // Don't submit if form is invalid
        }

        setIsSubmitting(true);

        // TODO: Implement registration API call
        console.log('Registration form submitted:', formData);

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsSubmitting(false);
    };

    const stateOptions = formData.country === 'United States' ? US_STATES : CANADA_PROVINCES;

    return (
        <div className={styles.registerPage}>
            {/* Background watermark */}
            <div className={styles.backgroundWatermark} />

            {/* Registration container */}
            <div className={styles.registerContainer}>
                {/* Logo section */}
                <div className={styles.logoSection}>
                    <img
                        src="https://therok-development.amarok.com/web-resources-1.0.0/amarok/img/logo.png"
                        alt="AMAROK - Ultimate Perimeter Security"
                        className={styles.logo}
                    />
                    <h1 className={styles.title}>Create Your Account</h1>
                </div>

                {/* Info message - plain text */}
                <p className={styles.infoMessage}>
                    Portal Accounts must be validated before use. Please check your email after
                    submission for additional details.
                </p>

                {/* Accounting notice */}
                <div className={styles.accountingNotice}>
                    <p>
                        To register for Accounting features, email{' '}
                        <a href="mailto:accounting@amarok.com">accounting@amarok.com</a>.
                    </p>
                    <p className={styles.disclaimer}>* The ROK does not have accounting tools.</p>
                </div>

                {/* Registration form */}
                <form className={styles.registerForm} onSubmit={handleSubmit}>
                    {/* Personal Information */}
                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="firstName" className={styles.label}>
                                First Name
                            </label>
                            <input
                                id="firstName"
                                name="firstName"
                                type="text"
                                className={`${styles.input} ${hasError('firstName') ? styles.inputError : ''}`}
                                placeholder="First Name"
                                value={formData.firstName}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {hasError('firstName') && (
                                <span className={styles.validationMessage}>{validationMessages.firstName}</span>
                            )}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="lastName" className={styles.label}>
                                Last Name
                            </label>
                            <input
                                id="lastName"
                                name="lastName"
                                type="text"
                                className={`${styles.input} ${hasError('lastName') ? styles.inputError : ''}`}
                                placeholder="Last Name"
                                value={formData.lastName}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {hasError('lastName') && (
                                <span className={styles.validationMessage}>{validationMessages.lastName}</span>
                            )}
                        </div>
                    </div>

                    {/* Email Address - full width */}
                    <div className={styles.formGroup}>
                        <label htmlFor="email" className={styles.label}>
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            className={`${styles.input} ${hasError('email') ? styles.inputError : ''}`}
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            required
                        />
                        {hasError('email') && (
                            <span className={styles.validationMessage}>{validationMessages.email}</span>
                        )}
                    </div>

                    {/* Confirm Email Address - full width */}
                    <div className={styles.formGroup}>
                        <label htmlFor="confirmEmail" className={styles.label}>
                            Confirm Email Address
                        </label>
                        <input
                            id="confirmEmail"
                            name="confirmEmail"
                            type="email"
                            className={`${styles.input} ${hasError('confirmEmail') ? styles.inputError : ''}`}
                            placeholder="Confirm Email Address"
                            value={formData.confirmEmail}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            required
                        />
                        {hasError('confirmEmail') && (
                            <span className={styles.validationMessage}>{validationMessages.confirmEmail}</span>
                        )}
                    </div>

                    {/* Title - full width */}
                    <div className={styles.formGroup}>
                        <label htmlFor="title" className={styles.label}>
                            Title
                        </label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            className={styles.input}
                            placeholder="Title"
                            value={formData.title}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Phone - with helper text */}
                    <div className={styles.formGroup}>
                        <label htmlFor="phone" className={styles.label}>
                            Phone
                        </label>
                        <div className={styles.phoneRow}>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                className={`${styles.phoneInput} ${hasError('phone') ? styles.inputError : ''}`}
                                placeholder="(123) 456-7890"
                                value={formData.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            <span className={styles.phoneHelper}>EX: (123) 456-7890</span>
                        </div>
                        {hasError('phone') && (
                            <span className={styles.validationMessage}>{validationMessages.phone}</span>
                        )}
                    </div>

                    {/* Business Name - full width */}
                    <div className={styles.formGroup}>
                        <label htmlFor="businessName" className={styles.label}>
                            Business Name
                        </label>
                        <input
                            id="businessName"
                            name="businessName"
                            type="text"
                            className={`${styles.input} ${hasError('businessName') ? styles.inputError : ''}`}
                            placeholder="Business Name"
                            value={formData.businessName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            required
                        />
                        {hasError('businessName') && (
                            <span className={styles.validationMessage}>{validationMessages.businessName}</span>
                        )}
                    </div>

                    {/* Primary AMAROK Site Section */}
                    <div className={styles.sectionHeader}>
                        <h2>Primary AMAROK Site</h2>
                        <p>Identify your primary site that contains AMAROK services.</p>
                    </div>

                    {/* Country - Radio buttons */}
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Country</label>
                        <div className={styles.radioGroup}>
                            <label className={styles.radioLabel}>
                                <input
                                    type="radio"
                                    name="country"
                                    value="United States"
                                    checked={formData.country === 'United States'}
                                    onChange={handleChange}
                                    className={styles.radioInput}
                                />
                                <span>United States</span>
                            </label>
                            <label className={styles.radioLabel}>
                                <input
                                    type="radio"
                                    name="country"
                                    value="Canada"
                                    checked={formData.country === 'Canada'}
                                    onChange={handleChange}
                                    className={styles.radioInput}
                                />
                                <span>Canada</span>
                            </label>
                        </div>
                    </div>

                    {/* Address Line 1 */}
                    <div className={styles.formGroup}>
                        <label htmlFor="addressLine1" className={styles.label}>
                            Address (Line 1)
                        </label>
                        <input
                            id="addressLine1"
                            name="addressLine1"
                            type="text"
                            className={`${styles.input} ${hasError('addressLine1') ? styles.inputError : ''}`}
                            placeholder="Address line 1"
                            value={formData.addressLine1}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            required
                        />
                        {hasError('addressLine1') && (
                            <span className={styles.validationMessage}>{validationMessages.addressLine1}</span>
                        )}
                    </div>

                    {/* Address Line 2 */}
                    <div className={styles.formGroup}>
                        <label htmlFor="addressLine2" className={styles.label}>
                            Address (Line 2) <span className={styles.optional}>(Optional)</span>
                        </label>
                        <input
                            id="addressLine2"
                            name="addressLine2"
                            type="text"
                            className={styles.input}
                            placeholder="Address line 2 (Optional)"
                            value={formData.addressLine2}
                            onChange={handleChange}
                        />
                    </div>

                    {/* City / State / Zip row */}
                    <div className={styles.formRowThree}>
                        <div className={styles.formGroupCity}>
                            <label htmlFor="city" className={styles.label}>
                                City
                            </label>
                            <input
                                id="city"
                                name="city"
                                type="text"
                                className={`${styles.input} ${hasError('city') ? styles.inputError : ''}`}
                                placeholder="City"
                                value={formData.city}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {hasError('city') && (
                                <span className={styles.validationMessage}>{validationMessages.city}</span>
                            )}
                        </div>
                        <div className={styles.formGroupState}>
                            <label htmlFor="state" className={styles.label}>
                                {formData.country === 'Canada' ? 'Province' : 'State'}
                            </label>
                            <select
                                id="state"
                                name="state"
                                className={`${styles.select} ${hasError('state') ? styles.inputError : ''}`}
                                value={formData.state}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            >
                                <option value=""></option>
                                {stateOptions.map((state) => (
                                    <option key={state} value={state}>
                                        {state}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.formGroupZip}>
                            <label htmlFor="zip" className={styles.label}>
                                Zip
                            </label>
                            <input
                                id="zip"
                                name="zip"
                                type="text"
                                className={`${styles.input} ${hasError('zip') ? styles.inputError : ''}`}
                                placeholder="Zip"
                                value={formData.zip}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {hasError('zip') && (
                                <span className={styles.validationMessage}>{validationMessages.zip}</span>
                            )}
                        </div>
                    </div>

                    {/* Alarm System */}
                    <div className={styles.formGroup}>
                        <label htmlFor="alarmSystem" className={styles.label}>
                            Alarm System <span className={styles.optional}>(Optional)</span>
                        </label>
                        <input
                            id="alarmSystem"
                            name="alarmSystem"
                            type="text"
                            className={styles.input}
                            placeholder="Alarm System (Optional)"
                            value={formData.alarmSystem}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Reason For Request */}
                    <div className={styles.formGroup}>
                        <label htmlFor="reasonForRequest" className={styles.label}>
                            Reason For Request
                        </label>
                        <textarea
                            id="reasonForRequest"
                            name="reasonForRequest"
                            className={`${styles.textarea} ${hasError('reasonForRequest') ? styles.inputError : ''}`}
                            placeholder="Reason for Request"
                            value={formData.reasonForRequest}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={4}
                            required
                        />
                        {hasError('reasonForRequest') && (
                            <span className={styles.validationMessage}>{validationMessages.reasonForRequest}</span>
                        )}
                    </div>

                    {/* Submit button */}
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit'}
                    </button>
                </form>

                {/* Back to login link */}
                <div className={styles.backToLogin}>
                    <Link to="/login" className={styles.link}>
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
