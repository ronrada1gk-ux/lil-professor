import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { languageNames, languages, useLanguage } from '../game/language';
import { availableOperations, operations, type Level, type Operation } from '../game/Play';
import { Action, common, Glass, Screen, type IconName } from '../ui/glass';
import { themeModes, useTheme, type Palette } from '../ui/theme';
import { Verity } from '../ui/Verity';
import { useRoundMusic } from '../ui/roundMusic';

const levels: Level[] = [0, 1, 2];
const modeIcons: IconName[] = ['flash-outline', 'options-outline'];

export default function Home() {
  const { language, setLanguage, rtl, words } = useLanguage();
  const { mode: theme, setMode: setTheme, colors } = useTheme();
  const { startMusic } = useRoundMusic();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const levelTones = [colors.teal, colors.blue, colors.lilac];
  const [level, setLevel] = useState<Level>(0);
  const [free, setFree] = useState(false);
  const [operation, setOperation] = useState<Operation>('add');
  const [menu, setMenu] = useState<'language' | 'settings'>();
  const choices = availableOperations(level);
  const chosen = choices.includes(operation) ? operation : choices[0];
  const flow = rtl && common.reverse;
  const right = rtl && common.right;

  return (
    <Screen style={styles.screen}>
      <View style={[styles.header, flow]}>
        <View style={[styles.brand, flow]}>
          <View style={styles.brandIcon}>
            <Ionicons name="school-outline" size={22} color={colors.teal} />
          </View>
          <Text style={[styles.brandText, right]}>{words.app}</Text>
        </View>
        <View style={[styles.headerActions, flow]}>
          <Pressable onPress={() => setMenu(menu === 'language' ? undefined : 'language')} accessibilityRole="button" accessibilityLabel={words.language} accessibilityState={{ expanded: menu === 'language' }} style={({ pressed }) => [styles.languageButton, flow, pressed && common.pressed]}>
            <Ionicons name="globe-outline" size={18} color={colors.blue} />
            <Text style={styles.languageText}>{languageNames[language]}</Text>
          </Pressable>
          <Pressable onPress={() => setMenu(menu === 'settings' ? undefined : 'settings')} accessibilityRole="button" accessibilityLabel={words.settings} accessibilityState={{ expanded: menu === 'settings' }} style={({ pressed }) => [styles.settingsButton, pressed && common.pressed]}>
            <Ionicons name="settings-outline" size={20} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      {menu === 'language' && (
        <Glass style={[styles.languageMenu, flow]}>
          {languages.map((item) => (
            <Pressable key={item} onPress={() => { setLanguage(item); setMenu(undefined); }} accessibilityRole="button" accessibilityState={{ selected: item === language }} style={[styles.languageChoice, item === language && styles.selected]}>
              <Text style={styles.languageText}>{languageNames[item]}</Text>
            </Pressable>
          ))}
        </Glass>
      )}

      {menu === 'settings' && (
        <Glass style={styles.themeMenu}>
          <Text accessibilityRole="header" style={[common.heading, styles.heading, right]}>{words.theme}</Text>
          <View style={[styles.levels, flow]}>
            {themeModes.map((item) => (
              <Pressable key={item} onPress={() => setTheme(item)} accessibilityRole="radio" accessibilityLabel={words.themeModes[item]} accessibilityState={{ checked: item === theme }} style={({ pressed }) => [styles.themeChoice, flow, item === theme && styles.selected, pressed && common.pressed]}>
                <Ionicons name={item === 'light' ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.teal} />
                <Text style={styles.languageText}>{words.themeModes[item]}</Text>
              </Pressable>
            ))}
          </View>
        </Glass>
      )}

      <Glass blur style={styles.hero}>
        <LinearGradient pointerEvents="none" colors={colors.panel} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <View style={[styles.heroRow, flow]}>
          <View style={styles.bubble}>
            <View pointerEvents="none" style={[styles.bubbleTail, rtl && styles.bubbleTailRtl]} />
            <Text style={[styles.greeting, right]}>{words.greeting}</Text>
          </View>
          <Verity size={66} />
        </View>
      </Glass>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[common.heading, styles.heading, right]}>{words.difficulty}</Text>
        <View style={[styles.levels, flow]}>
          {levels.map((item) => (
            <Pressable key={item} onPress={() => setLevel(item)} accessibilityRole="button" accessibilityState={{ selected: item === level }} style={({ pressed }) => [styles.level, item === level && styles.selected, pressed && common.pressed]}>
              <View importantForAccessibility="no-hide-descendants" style={styles.bars}>
                {levels.map((bar) => <View key={bar} style={[styles.bar, { height: 7 + bar * 4, backgroundColor: bar <= item ? levelTones[item] : colors.track }]} />)}
              </View>
              <Text style={[styles.levelText, item === level && { color: levelTones[item] }]}>{words.levels[item]}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        {words.modes.map((mode, index) => {
          const selected = free === (index === 1);
          return (
            <Pressable key={mode} onPress={() => setFree(index === 1)} accessibilityRole="button" accessibilityLabel={mode} accessibilityHint={words.modeDetails[index]} accessibilityState={{ selected }} style={({ pressed }) => [styles.mode, flow, selected && styles.selected, pressed && common.pressed]}>
              <View style={[styles.modeIcon, index === 1 && styles.practiceIcon]}>
                <Ionicons name={modeIcons[index]} size={22} color={index === 0 ? colors.teal : colors.lilac} />
              </View>
              <View style={styles.modeCopy}>
                <Text style={[styles.modeTitle, right]}>{mode}</Text>
                <Text style={[styles.modeDetail, right]}>{words.modeDetails[index]}</Text>
              </View>
              <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={21} color={selected ? colors.teal : colors.subdued} />
            </Pressable>
          );
        })}
      </View>

      {free && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[common.heading, styles.heading, right]}>{words.operation}</Text>
          <View style={[styles.operationList, flow]}>
            {choices.map((item) => (
              <Pressable key={item} onPress={() => setOperation(item)} accessibilityRole="button" accessibilityLabel={words.operations[item]} accessibilityState={{ selected: chosen === item }} style={({ pressed }) => [styles.operation, flow, chosen === item && styles.selected, pressed && common.pressed]}>
                <Text style={styles.symbol}>{operations[item].symbol}</Text>
                <Text style={styles.operationName}>{words.operations[item]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Action
          label={words.start}
          icon={rtl ? 'arrow-back' : 'arrow-forward'}
          onPress={() => {
            startMusic();
            router.push({ pathname: '/play', params: { level: String(level), operation: free ? chosen : 'mixed' } });
          }}
        />
      </View>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  screen: { gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  brandIcon: { width: 42, height: 42, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.mint, justifyContent: 'center', alignItems: 'center' },
  brandText: { color: colors.ink, fontSize: 16, fontWeight: '800', flexShrink: 1 },
  headerActions: { flexDirection: 'row', gap: 6, alignItems: 'center', flexShrink: 1 },
  languageButton: { flexDirection: 'row', minHeight: 44, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 9, borderRadius: 22, flexShrink: 1 },
  settingsButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  languageText: { color: colors.ink, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  languageMenu: { flexDirection: 'row', padding: 5, gap: 5, borderRadius: 18 },
  languageChoice: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderColor: 'transparent' },
  hero: { borderRadius: 31 },
  heroRow: { flexDirection: 'row', alignItems: 'center', minHeight: 128, padding: 15, gap: 14 },
  bubble: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.surface, padding: 12 },
  bubbleTail: { position: 'absolute', right: -6, top: '50%', width: 11, height: 11, transform: [{ rotate: '45deg' }], borderRightWidth: 1, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  bubbleTailRtl: { right: undefined, left: -6, transform: [{ rotate: '225deg' }] },
  greeting: { color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: '700' },
  themeMenu: { padding: 12, gap: 8, borderRadius: 18 },
  themeChoice: { flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 7, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  heading: { color: colors.ink },
  section: { gap: 8 },
  levels: { flexDirection: 'row', gap: 8 },
  level: { flex: 1, minHeight: 66, justifyContent: 'center', alignItems: 'center', gap: 5, padding: 5, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18 },
  levelText: { color: colors.ink, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  bars: { flexDirection: 'row', gap: 3, height: 15, alignItems: 'flex-end' },
  bar: { width: 4, borderRadius: 4 },
  selected: { borderColor: colors.selectionBorder, backgroundColor: colors.selection },
  mode: { flexDirection: 'row', gap: 11, alignItems: 'center', minHeight: 63, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 11, paddingVertical: 8 },
  modeIcon: { width: 38, height: 38, borderRadius: 13, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.mint },
  practiceIcon: { backgroundColor: colors.purple },
  modeCopy: { flex: 1, gap: 1 },
  modeTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  modeDetail: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  operationList: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  operation: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, borderRadius: 15, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  symbol: { color: colors.teal, fontSize: 18, fontWeight: '800' },
  operationName: { color: colors.ink, fontSize: 13, fontWeight: '700', flexShrink: 1 },
  footer: { marginTop: 'auto' },
});
