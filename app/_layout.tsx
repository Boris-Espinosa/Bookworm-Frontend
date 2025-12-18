import { SplashScreen, Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SafeScreen from "./components/SafeScreen";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "./store/authStore";
import { useEffect, useState } from "react";
import { useFonts } from "expo-font";

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const router = useRouter()
  const segments = useSegments()
  const [isNavigationReady, setIsNavigationReady] = useState(false)

  const {checkAuth, user, token} = useAuthStore()

  const [fontsLoaded] = useFonts({
    "JetBrainsMono-Medium": require("../assets/fonts/JetBrainsMono-Medium.ttf"),
  })
  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync()
    }
  }, [fontsLoaded])

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsNavigationReady(true)
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isNavigationReady) return

    const isInAuthScreen = segments[0] === "(auth)"
    const isLoggedIn = user && token

    setTimeout(() => {
      if (!isInAuthScreen && !isLoggedIn) {
        router.replace("/(auth)")
      } else if (isLoggedIn && isInAuthScreen) {
        router.replace("/(tabs)" as any)
      }
    }, 0)

  }, [user, token, segments, router, isNavigationReady])



  return (
    <SafeAreaProvider>
      <SafeScreen>
        {isNavigationReady ? (
          <Stack screenOptions={{headerShown: false}}>
            <Stack.Screen name="(tabs)"/>
            <Stack.Screen name="(auth)"/>
          </Stack>
        ) : null}
      </SafeScreen>
      <StatusBar style="dark"/>
    </SafeAreaProvider>
  )
}

