import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import FadeInAnimation from '../../components/animations/FadeInAnimation';
import { loginUser } from '../../services/auth';
import { validateEmail } from '../../utils/validation';

const LoginScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await loginUser(formData.email, formData.password);
      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        
        <FadeInAnimation delay={200}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.loginTab}>
              <Text style={styles.loginTabText}>LOGIN</Text>
            </TouchableOpacity>
          </View>
        </FadeInAnimation>

        <FadeInAnimation delay={400}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Healthcare</Text>
          </View>
        </FadeInAnimation>

        <FadeInAnimation delay={600}>
          <View style={styles.form}>
            <Input
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Email"
              keyboardType="email-address"
              leftIcon="email"
              error={errors.email}
              autoCapitalize="none"
            />

            <Input
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              placeholder="Password"
              secureTextEntry
              leftIcon="lock"
              error={errors.password}
            />

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Text style={styles.signupText}>
              Don't have an Account{' '}
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.signupLink}>Click here to register</Text>
              </TouchableOpacity>
            </Text>

            <Button
              title="LOGIN"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginButton}
            />
          </View>
        </FadeInAnimation>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'flex-end',
    paddingTop: 20,
    marginBottom: 40,
  },
  loginTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  loginTabText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '600',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    fontSize: 32,
  },
  form: {
    flex: 1,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
  },
  signupText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
  },
  signupLink: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  loginButton: {
    marginBottom: 40,
  },
});

export default LoginScreen;
