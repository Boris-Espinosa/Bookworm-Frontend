import styles from '@/assets/styles/signUp.styles'
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { Ionicons } from '@expo/vector-icons';
import COLORS  from "../../constants/COLORS.js"
import { useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore.js';

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false)
  const { register, isLoading } = useAuthStore();

  const router = useRouter()

  const handleSingUp = async () => {
    const result = await register(username, email, password)
    if (!result.success) {
      Alert.alert("Error", result.error)
      return
    }
    Alert.alert("Sign Up", "Sign up was successful!")
    router.navigate("/")
  }
  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{flexGrow: 1}}
      showsVerticalScrollIndicator={false}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
    >
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>BookWorm</Text>
            <Text style={styles.subtitle}>Share your favourite reads</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>
                <View style={styles.inputContainer}>
                  <Ionicons 
                    name='person-outline'
                    size={20}
                    color={COLORS.primary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                  style={styles.input}
                  placeholder='Johndoe'
                  placeholderTextColor={COLORS.placeholderText}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize='none'
                  />
                </View>
              </View>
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
                    placeholder='Johndoe@gmail.com'
                    placeholderTextColor={COLORS.placeholderText}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize='none'
                    />
                  </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputContainer}>
                  <Ionicons
                    name='lock-closed-outline'
                    size={20}
                    color={COLORS.primary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder='********'
                    secureTextEntry={!showPassword}
                    placeholderTextColor={COLORS.placeholderText}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize='none'
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons
                      name= {showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      style={styles.inputIcon}
                      color={COLORS.primary}
                    />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleSingUp}
              >
                  {isLoading ? <ActivityIndicator color={"#fff"}/>
                  : (<Text style={styles.buttonText}>Sign Up</Text>)}
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <TouchableOpacity>
                  <Link href={"/"} asChild>
                    <Text style={styles.link}>Log In</Text>
                  </Link>
                </TouchableOpacity>

                </View>
              </View>
            </View>
          </View>
        </View>
    </KeyboardAwareScrollView>
  )
}