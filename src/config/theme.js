/**
 * Theme configuration for AWS Amplify Authenticator
 */
export const theme = {
  name: 'keepr-theme',
  tokens: {
    colors: {
      primary: {
        10: '#E0F2F1',
        20: '#B2DFDB',
        40: '#4DB6AC',
        60: '#2A9D8F', // Brand Teal
        80: '#268D80',
        90: '#264653', // Brand Dark
        100: '#1D3540',
      },
    },
    components: {
      authenticator: {
        router: {
          backgroundColor: { value: '#ffffff' },
          boxShadow: { value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
        },
        form: {
          padding: { value: '2rem' },
        },
      },
      button: {
        primary: {
          backgroundColor: { value: '#2A9D8F' }, // Brand Teal
          _hover: { backgroundColor: { value: '#268D80' } },
        },
        link: {
          color: { value: '#2A9D8F' },
        }
      },
      tabs: {
        item: {
          _active: {
            color: { value: '#2A9D8F' },
            borderColor: { value: '#2A9D8F' },
          },
        },
      },
    },
  },
};

