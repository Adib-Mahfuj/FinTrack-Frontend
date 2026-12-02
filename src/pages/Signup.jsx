import {useState} from "react";
import {Link} from "react-router-dom";
import {MailCheck} from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import AvatarUploader from "../components/AvatarUploader.jsx";
import Input from "../components/input.jsx";
import Button from "../components/Button.jsx";
import useObjectUrl from "../hooks/useObjectUrl.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {getErrorMessage} from "../util/errorMessage.js";
import {validateEmail} from "../util/validation.js";
import {canAutoFocus} from "../util/device.js";
import {MAX_IMAGE_SIZE_MB} from "../util/imageFile.js";
import {TERMS_VERSION} from "../util/legalInfo.js";
import uploadProfileImage from "../util/uploadProfileImage.js";

const MIN_PASSWORD_LENGTH = 8;

const LEGAL_LINK = "font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700";

// Returns an { field: message } map for the signup form
const validate = ({fullName, email, password, acceptedTerms}) => {
    const errors = {};

    if (!fullName.trim()) errors.fullName = "Enter your full name";
    if (!validateEmail(email.trim())) errors.email = "Enter a valid email address";
    if (!password) errors.password = "Enter a password";
    else if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    if (!acceptedTerms) errors.terms = "Please agree to the Terms and Privacy Policy to continue";

    return errors;
};

const Signup = () => {
    const [form, setForm] = useState({fullName: "", email: "", password: ""});
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState("");
    const photoPreview = useObjectUrl(profilePhoto);

    const handleChange = (key, value) => {
        setForm((prev) => ({...prev, [key]: value}));
        setFieldErrors((prev) => ({...prev, [key]: undefined}));
        setFormError("");
    };

    const handleTermsChange = (checked) => {
        setAcceptedTerms(checked);
        setFieldErrors((prev) => ({...prev, terms: undefined}));
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const errors = validate({...form, acceptedTerms});
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            // The photo is optional; upload it first so its URL can be stored with the profile
            const profileImageUrl = profilePhoto ? (await uploadProfileImage(profilePhoto)) || "" : "";

            const response = await axiosConfig.post(API_ENDPOINTS.REGISTER, {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                password: form.password,
                profileImageUrl,
                // The server stores when this was agreed and which version of the documents it was
                acceptedTerms: true,
                termsVersion: TERMS_VERSION,
            });

            if (response.status === 201) {
                setRegisteredEmail(form.email.trim());
            }
        } catch (error) {
            console.error("Registration failed", error);
            setFormError(getErrorMessage(error, "Registration failed. Please try again."));
        } finally {
            setLoading(false);
        }
    };

    // The account must be activated through the emailed link before the first login
    if (registeredEmail) {
        return (
            <AuthLayout variant="split" pageTitle="Check your email" title="Check your email">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <MailCheck size={24}/>
                </div>
                <p className="text-sm leading-relaxed text-gray-600">
                    We sent an activation link to{" "}
                    <span className="font-medium text-gray-900">{registeredEmail}</span>. Open it to activate your
                    account, then log in.
                </p>
                <p className="mt-3 text-xs text-gray-500">Can&apos;t find it? Check your spam folder.</p>

                <Button as={Link} to="/login" size="lg" className="mt-6 w-full">
                    Go to login
                </Button>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            variant="split"
            pageTitle="Sign up"
            title="Create your account"
            subtitle="Start tracking your income and expenses today."
            footer={
                <>
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700">
                        Log in
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} noValidate>
                <div className="mb-4">
                    <AvatarUploader
                        imageUrl={photoPreview}
                        onSelect={setProfilePhoto}
                        onRemove={() => setProfilePhoto(null)}
                        size="sm"
                        hint={`Optional · up to ${MAX_IMAGE_SIZE_MB} MB`}
                    />
                </div>

                <Input
                    value={form.fullName}
                    onChange={({target}) => handleChange("fullName", target.value)}
                    label="Full name"
                    placeholder="John Doe"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    autoFocus={canAutoFocus()}
                    error={fieldErrors.fullName}
                />

                <Input
                    value={form.email}
                    onChange={({target}) => handleChange("email", target.value)}
                    label="Email address"
                    placeholder="name@example.com"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    error={fieldErrors.email}
                />

                <Input
                    value={form.password}
                    onChange={({target}) => handleChange("password", target.value)}
                    label="Password"
                    placeholder="Create a password"
                    type="password"
                    autoComplete="new-password"
                    helperText={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    error={fieldErrors.password}
                />

                <div className="mb-4">
                    <label htmlFor="accept-terms" className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-600">
                        <input
                            id="accept-terms"
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={({target}) => handleTermsChange(target.checked)}
                            aria-invalid={fieldErrors.terms ? true : undefined}
                            aria-describedby={fieldErrors.terms ? "accept-terms-error" : undefined}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
                        />
                        <span>
                            I agree to the{" "}
                            <Link to="/terms" target="_blank" rel="noopener noreferrer" className={LEGAL_LINK}>
                                Terms of Service
                            </Link>{" "}
                            and{" "}
                            <Link to="/privacy" target="_blank" rel="noopener noreferrer" className={LEGAL_LINK}>
                                Privacy Policy
                            </Link>
                            .
                        </span>
                    </label>
                    {fieldErrors.terms && (
                        <p id="accept-terms-error" role="alert" className="mt-1.5 text-xs text-red-600">
                            {fieldErrors.terms}
                        </p>
                    )}
                </div>

                {formError && (
                    <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {formError}
                    </p>
                )}

                <Button type="submit" size="lg" className="mt-2 w-full" loading={loading} loadingText="Creating account...">
                    Create account
                </Button>
            </form>
        </AuthLayout>
    );
};

export default Signup;