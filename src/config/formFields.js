/**
 * Form fields configuration for AWS Amplify Authenticator sign-up form
 */
export const formFields = {
  signUp: {
    given_name: {
      order: 1,
      label: 'First Name',
      placeholder: 'Enter your first name',
      isRequired: true,
    },
    family_name: {
      order: 2,
      label: 'Last Name',
      placeholder: 'Enter your last name',
      isRequired: true,
    },
    preferred_username: {
      order: 3,
      label: 'Preferred Username',
      placeholder: 'Enter your preferred username',
      isRequired: true,
    },
    email: {
      order: 4,
      label: 'Email',
      placeholder: 'Enter your email',
      isRequired: true,
    },
    password: {
      order: 5,
      label: 'Password',
      placeholder: 'Enter your password',
      isRequired: true,
    },
    confirm_password: {
      order: 6,
      label: 'Confirm Password',
      placeholder: 'Please confirm your password',
      isRequired: true,
    },
  },
};

