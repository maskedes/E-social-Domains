/** Maps Firebase Auth error codes to friendly, user-facing messages. */
export const friendlyAuthError = (err: any): string => {
    const code: string = err?.code || '';
    if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request') || code.includes('redirect-cancelled'))
        return 'Sign-in window was closed before finishing.';
    if (code.includes('operation-not-allowed'))
        return 'This sign-in provider is not enabled yet. Enable it in the Firebase console (Authentication → Sign-in method).';
    if (code.includes('unauthorized-domain'))
        return 'This domain is not authorized in the Firebase console (Authentication → Settings → Authorized domains).';
    if (code.includes('account-exists-with-different-credential'))
        return 'An account already exists with the same email but a different sign-in method.';
    if (code.includes('invalid-email'))
        return 'Please enter a valid email address.';
    if (code.includes('weak-password'))
        return 'Password should be at least 6 characters.';
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
        return 'Incorrect email or password.';
    if (code.includes('email-already-in-use'))
        return 'An account with this email already exists. Try signing in instead.';
    if (code.includes('too-many-requests'))
        return 'Too many attempts. Please wait a moment and try again.';
    if (code.includes('network-request-failed'))
        return 'Network error. Check your connection and try again.';
    return err?.message || 'Something went wrong. Please try again.';
};
