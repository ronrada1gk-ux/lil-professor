import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurTargetView, BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, useRef, type ComponentProps, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../game/language';
import { useTheme } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
type BlurTarget = ComponentRef<typeof BlurTargetView>;
const BackdropContext = createContext<RefObject<BlurTarget | null> | null>(null);

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const target = useRef<BlurTarget>(null);
  const { colors } = useTheme();
  return (
    <BackdropContext.Provider value={target}>
      <View style={[styles.root, { backgroundColor: colors.base }]}>
        <BlurTargetView ref={target} style={StyleSheet.absoluteFill} pointerEvents="none">
          <LinearGradient colors={colors.backdrop} locations={[0, 0.51, 1]} style={StyleSheet.absoluteFill} />
          <View style={[styles.orb, styles.blueOrb, { backgroundColor: colors.orbs[0] }]} />
          <View style={[styles.orb, styles.lilacOrb, { backgroundColor: colors.orbs[1] }]} />
          <View style={[styles.orb, styles.mintOrb, { backgroundColor: colors.orbs[2] }]} />
        </BlurTargetView>
        <SafeAreaView style={styles.safe}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={[styles.content, style]}>{children}</View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </BackdropContext.Provider>
  );
}

export function Glass({ children, style, blur = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; blur?: boolean }) {
  const target = useContext(BackdropContext);
  const { mode, colors } = useTheme();
  return (
    <View style={[styles.glass, { backgroundColor: colors.glass, borderColor: colors.border }, style]}>
      {blur && target && (
        <BlurView pointerEvents="none" blurTarget={target} blurMethod="dimezisBlurViewSdk31Plus" tint={mode} intensity={26} style={StyleSheet.absoluteFill} />
      )}
      {children}
    </View>
  );
}

export function Action({ label, onPress, icon, disabled = false, secondary = false }: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const { rtl } = useLanguage();
  const { colors } = useTheme();
  const ink = secondary ? colors.ink : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        rtl && styles.reverse,
        { borderColor: colors.border },
        secondary && { backgroundColor: colors.surface },
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {!secondary && (
        <LinearGradient pointerEvents="none" colors={colors.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      )}
      <Text style={[styles.actionText, { color: ink }]}>{label}</Text>
      {icon && <Ionicons name={icon} size={20} color={ink} />}
    </Pressable>
  );
}

export const common = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  reverse: { flexDirection: 'row-reverse' },
  right: { textAlign: 'right' },
  heading: { fontSize: 19, fontWeight: '800' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    ...(Platform.OS === 'android' ? { direction: 'ltr' } : {}),
    overflow: 'hidden',
  },
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 12, paddingBottom: 20, gap: 20, flexGrow: 1 },
  orb: { position: 'absolute', borderRadius: 999 },
  blueOrb: { width: 250, height: 250, right: -105, top: 60 },
  lilacOrb: { width: 240, height: 240, left: -127, top: 223 },
  mintOrb: { width: 300, height: 300, right: -140, bottom: -110 },
  glass: { borderWidth: 1, borderRadius: 26, overflow: 'hidden' },
  reverse: { flexDirection: 'row-reverse' },
  action: { minHeight: 54, borderRadius: 19, borderWidth: 1, overflow: 'hidden', justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  disabled: { opacity: 0.48 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  actionText: { fontSize: 16, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
});
