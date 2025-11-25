import React from 'react';
import { Authenticator, ThemeProvider } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { theme } from './config/theme';
import { formFields } from './config/formFields';
import AuthenticatorHeader from './components/AuthenticatorHeader';
import CloudStorageApp from './components/CloudStorageApp';

const components = {
  Header: AuthenticatorHeader,
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <div className="min-h-screen flex flex-col bg-white">
        <Authenticator formFields={formFields} components={components} variation="default">
          {({ signOut, user }) => <CloudStorageApp signOut={signOut} user={user} />}
        </Authenticator>
      </div>
    </ThemeProvider>
  );
}

export default App;