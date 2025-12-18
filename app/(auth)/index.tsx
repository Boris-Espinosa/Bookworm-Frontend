import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import styles from "../../assets/styles/login.styles.js"
import { useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import  COLORS  from "../../constants/COLORS.js"
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import { Link} from 'expo-router';
import { useAuthStore } from '../store/authStore.js';

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false)
  const { isLoading, login, isCheckingAuth } = useAuthStore()


  const handleLogin = async () => {
    const result = await login(email, password)
    if (!result.success) Alert.alert("Error", result.error)
  }

  if (isCheckingAuth) {
    return null
  }

  return (
  <KeyboardAwareScrollView
    contentContainerStyle={{flexGrow: 1}}
    showsVerticalScrollIndicator={false}
    enableOnAndroid={true}
  >
    <View style={styles.container}>
      <View>
        <Image
          source={require('../../assets/images/Login.png')}
          style={styles.illustrationImage}
          contentFit="contain"
          transition={1000}
          />
      </View>

      <View style={styles.card}>
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name='mail-outline'
                size={20}
                color={COLORS.primary}
                style={styles.inputIcon}
                />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.placeholderText}
                value={email}
                onChangeText={setEmail}
                keyboardType='email-address'
                autoCapitalize='none'
                />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.primary}
                style={styles.inputIcon}
                />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.placeholderText}
                value={password}
                onChangeText={setPassword}
                keyboardType='default'
                autoCapitalize='none'
                secureTextEntry={!showPassword}
                />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name = {showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.primary}
                  style={styles.inputIcon}
                />
              </TouchableOpacity>
            </View>
          </View>
            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              disabled={isLoading}
            >
              { isLoading ? (
                <ActivityIndicator color="#fff"/>
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
              </TouchableOpacity>
              
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don&apos;t have an acount?</Text>
              <Link href="/SignUp" asChild>
              <TouchableOpacity>
                <Text style={styles.link}> Sign Up</Text>
              </TouchableOpacity>
              </Link>
            </View>
          </View>
      </View>
    </View>
  </KeyboardAwareScrollView>
  )
}