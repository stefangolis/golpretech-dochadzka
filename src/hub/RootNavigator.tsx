import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../core/auth/AuthContext";
import { HubScreen } from "./HubScreen";
import { LoginScreen } from "../core/auth/LoginScreen";
import { colors } from "../core/theme";
import { navigationRef } from "../core/navigation/navigationRef";
import type { RootStackParamList } from "../core/navigation/typy";
import { MODULY } from "./moduly";

const AuthStack = createNativeStackNavigator<Pick<RootStackParamList, "Login">>();
const AppStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { ready, user } = useAuth();

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <NavigationContainer ref={navigationRef} key={user ? "app" : "auth"}>
        {user ? (
          <AppStack.Navigator
            initialRouteName="Hub"
            screenOptions={{ headerShown: false }}
          >
            <AppStack.Screen name="Hub" component={HubScreen} />
            {MODULY.map((m) => (
              <AppStack.Screen key={m.id} name={m.route} component={m.Navigator} />
            ))}
          </AppStack.Navigator>
        ) : (
          <AuthStack.Navigator
            initialRouteName="Login"
            screenOptions={{ headerShown: false }}
          >
            <AuthStack.Screen name="Login" component={LoginScreen} />
          </AuthStack.Navigator>
        )}
      </NavigationContainer>
      {user
        ? MODULY.map(({ id, GlobalnyKomponent }) =>
            GlobalnyKomponent ? <GlobalnyKomponent key={id} /> : null,
          )
        : null}
    </>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
});
