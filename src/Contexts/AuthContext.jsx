import { createContext, useCallback, useEffect, useState } from 'react';
import { api_config } from '../Config/API';

export const AuthContext = createContext(null);

const safeParseUserData = () => {
  try {
    const savedData = localStorage.getItem('userData');
    return savedData ? JSON.parse(savedData) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(safeParseUserData);
  const [loading, setLoading] = useState(true);

  const base_url = api_config.BASE_URL;
  const customerPath = api_config.ENDPOINTS.PROFILE;

  const getToken = () => {
    const parsedData = safeParseUserData();
    return parsedData?.data?.token ?? null;
  };

  const token = getToken();

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('userData');
      localStorage.removeItem('token');
      localStorage.removeItem('wishlist');
    } catch {
      // تجاهل أخطاء التخزين إن وُجدت
    }
    setUserInfo(null);
  }, []);

  const fetchUserProfile = useCallback(() => {
    const parsedData = safeParseUserData();

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(`${base_url}${customerPath}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          if (res.status === 401) {
            logout();
            throw new Error('Unauthorized');
          }
          return res.json().then((serverError) => {
            const msg =
              serverError?.message ||
              serverError?.error ||
              serverError?.detail ||
              'Something went wrong!';
            throw new Error(msg);
          });
        }
        return res.json();
      })
      .then((data) => {
        if (data?.message === 'success' && data?.data?.user) {
          const updatedData = {
            ...(parsedData || {}),
            data: {
              ...(parsedData?.data || {}),
              ...data.data.user,
            },
          };

          setUserInfo(updatedData);
          try {
            localStorage.setItem('userData', JSON.stringify(updatedData));
          } catch {
            // تجاهل أخطاء التخزين
          }
        }
      })
      .catch((err) => {
        console.error('Auth API Error:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token, base_url, customerPath, logout]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const updateUserData = useCallback((data) => {
    setUserInfo(data);
    try {
      if (data) {
        localStorage.setItem('userData', JSON.stringify(data));
      } else {
        localStorage.removeItem('userData');
      }
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ userInfo, setUserInfo, updateUserData, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
