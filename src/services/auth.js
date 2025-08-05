import auth from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

export const signupUser = async (email, password, userData = {}) => {
  try {
    const userCredential = await auth().createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Update user profile
    await user.updateProfile({
      displayName: userData.name || '',
    });

    // Store user data
    const userInfo = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      ...userData,
    };

    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userInfo));
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, await user.getIdToken());

    return userInfo;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error.code));
  }
};

export const loginUser = async (email, password) => {
  try {
    const userCredential = await auth().signInWithEmailAndPassword(email, password);
    const user = userCredential.user;

    const userInfo = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    };

    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userInfo));
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, await user.getIdToken());

    return userInfo;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error.code));
  }
};

export const logoutUser = async () => {
  try {
    await auth().signOut();
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, USER_DATA_KEY]);
  } catch (error) {
    throw new Error('Logout failed');
  }
};

export const getCurrentUser = async () => {
  try {
    const userData = await AsyncStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    return null;
  }
};

export const checkAuthState = async () => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    const user = auth().currentUser;
    return !!(token && user);
  } catch (error) {
    return false;
  }
};

const getAuthErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No user found with this email address.';
    case 'auth/wrong-password':
      return 'Incorrect password.';
    case 'auth/email-already-in-use':
      return 'Email address is already in use.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Invalid email address.';
    default:
      return 'Authentication failed. Please try again.';
  }
};
