import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import type { CSSProperties, Dispatch, SetStateAction } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

interface PasswordCriteria {
  atLeast10Chars: boolean;
  atMost24Chars: boolean;
  noSpaces: boolean;
  hasNumber: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
}

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchAuthToken = async () => {
      try {
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const tokenFromQuery = urlParams.get('token');
          if (tokenFromQuery) {
            setAuthToken(tokenFromQuery);
            return;
          }

          const currentPath = window.location.pathname;
          const pathMatch = currentPath.match(/\/challenge-details\/([^\/\?]+)/);
          if (pathMatch?.[1]) {
            setAuthToken(pathMatch[1]);
            return;
          }
        }

        const response = await fetch('https://api.challenge.hennge.com/challenge-details', {
          redirect: 'follow',
        });
        if (response.ok || response.redirected) {
          const url = response.url || response.headers.get('location') || '';
          const pathMatch = url.match(/\/challenge-details\/([^\/\?]+)/);
          if (pathMatch?.[1]) {
            setAuthToken(pathMatch[1]);
            return;
          }

          try {
            const text = await response.text();
            const tokenMatch = text.match(/\/challenge-details\/([^\/"'\s<>]+)/);
            if (tokenMatch?.[1]) {
              setAuthToken(tokenMatch[1]);
              return;
            }
          } catch {
            // Ignore text parsing errors
          }
        }
      } catch (error) {
        // Token fetching failed, will be handled when submitting
      }
    };
    fetchAuthToken();
  }, []);

  const validatePassword = (pwd: string): PasswordCriteria => {
    return {
      atLeast10Chars: pwd.length >= 10,
      atMost24Chars: pwd.length <= 24,
      noSpaces: !pwd.includes(' '),
      hasNumber: /\d/.test(pwd),
      hasUppercase: /[A-Z]/.test(pwd),
      hasLowercase: /[a-z]/.test(pwd),
    };
  };

  const criteria = validatePassword(password);
  const isPasswordValid = Object.values(criteria).every((valid) => valid);
  const isFormValid = username.trim() !== '' && isPasswordValid;

  const getFailedCriteria = (): string[] => {
    const failed: string[] = [];
    if (!criteria.atLeast10Chars) {
      failed.push('Password must be at least 10 characters long');
    }
    if (!criteria.atMost24Chars) {
      failed.push('Password must be at most 24 characters long');
    }
    if (!criteria.noSpaces) {
      failed.push('Password cannot contain spaces');
    }
    if (!criteria.hasNumber) {
      failed.push('Password must contain at least one number');
    }
    if (!criteria.hasUppercase) {
      failed.push('Password must contain at least one uppercase letter');
    }
    if (!criteria.hasLowercase) {
      failed.push('Password must contain at least one lowercase letter');
    }
    return failed;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);

    if (!isFormValid || !authToken) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        'https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserWasCreated(true);
          return;
        }
      }

      if (response.status === 401 || response.status === 403) {
        setApiError('Not authenticated to access this resource.');
        setIsSubmitting(false);
        return;
      }

      if (response.status === 500) {
        setApiError('Something went wrong, please try again.');
        setIsSubmitting(false);
        return;
      }

      if (response.status === 422) {
        const errorData = await response.json();
        if (errorData.errors?.includes('not_allowed')) {
          setApiError('Sorry, the entered password is not allowed, please try a different one.');
          setIsSubmitting(false);
          return;
        }
      }

      setApiError('Something went wrong, please try again.');
    } catch (error) {
      setApiError('Something went wrong, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const failedCriteria = getFailedCriteria();
  const showPasswordCriteria = password.length > 0 && failedCriteria.length > 0;

  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        <label htmlFor="username" style={formLabel}>
          Username
        </label>
        <input
          id="username"
          type="text"
          style={formInput}
          value={username}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setUsername(e.target.value);
            setApiError(null);
          }}
          aria-label="Username"
          aria-invalid={username.trim() === '' && isSubmitting ? 'true' : 'false'}
        />

        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          type="password"
          style={formInput}
          value={password}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setPassword(e.target.value);
            setApiError(null);
          }}
          aria-label="Password"
          aria-invalid={showPasswordCriteria ? 'true' : 'false'}
        />

        {showPasswordCriteria && (
          <ul style={criteriaList}>
            {failedCriteria.map((criterion) => (
              <li key={criterion} style={criteriaItem}>
                {criterion}
              </li>
            ))}
          </ul>
        )}

        {apiError && (
          <div style={errorMessage} role="alert">
            {apiError}
          </div>
        )}

        <button
          type="submit"
          style={formButton}
          disabled={isSubmitting || !isFormValid || !authToken}
        >
          Create User
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};

const criteriaList: CSSProperties = {
  listStyle: 'disc',
  paddingLeft: '20px',
  margin: '8px 0',
  color: '#d32f2f',
};

const criteriaItem: CSSProperties = {
  margin: '4px 0',
};

const errorMessage: CSSProperties = {
  color: '#d32f2f',
  margin: '8px 0',
  padding: '8px',
  backgroundColor: '#ffebee',
  borderRadius: '4px',
};
