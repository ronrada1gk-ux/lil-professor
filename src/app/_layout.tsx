import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LanguageProvider } from '../game/language';
import { ThemeProvider, useTheme } from '../ui/theme';
import { RoundMusicProvider } from '../ui/roundMusic';

function ThemedStack() {
  const { mode, colors } = useTheme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.base } }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <RoundMusicProvider>
          <ThemedStack />
        </RoundMusicProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
