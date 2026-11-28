import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '../game/language';
import {
  availableOperations, getLevel, makeQuestion, makeRound, operations, readAnswer,
  roundLength, showGrade, showMessage, type Level,
} from '../game/Play';
import { Action, common, Glass, Screen } from '../ui/glass';
import { useRoundMusic } from '../ui/roundMusic';
import { useTheme, type Palette } from '../ui/theme';
import { Verity } from '../ui/Verity';

const keypad = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['−', '0', '.']];

function newSession(level: Level, selected?: keyof typeof operations) {
  return {
    questions: selected ? [makeQuestion(level, selected)] : makeRound(level),
    index: 0,
    answered: 0,
    correct: 0,
    hintedAnswers: 0,
    feedback: null as null | { correct: boolean; message: string },
  };
}

export default function PlayScreen() {
  const params = useLocalSearchParams<{ level?: string; operation?: string }>();
  const level = getLevel(params.level);
  const selected = availableOperations(level).find((operation) => operation === params.operation);
  const { words, language, rtl } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { muted, toggleMute, startMusic, stopMusic } = useRoundMusic();
  const [session, setSession] = useState(() => newSession(level, selected));
  const [input, setInput] = useState('');
  const [finished, setFinished] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const { questions, index, correct, answered, feedback, hintedAnswers } = session;
  const question = questions[index];
  const flow = rtl && common.reverse;
  const right = rtl && common.right;
  const heading = selected ? words.modes[1] : words.modes[0];
  const numberFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 2, useGrouping: false });
  const allHinted = answered > 0 && hintedAnswers === answered;
  const turn = answered + (feedback ? 0 : 1);
  const grin = !selected && turn === roundLength && (feedback ? allHinted : hintOpen && hintedAnswers === answered);

  useFocusEffect(useCallback(() => stopMusic, [stopMusic]));

  function goHome() {
    router.dismissTo('/');
  }

  function finish() {
    stopMusic();
    setFinished(true);
  }

  function enter(key: string) {
    setInput((value) => {
      if (feedback) return value;
      if (key === 'erase') return value.slice(0, -1);
      if (key === '−') return value.startsWith('-') ? value.slice(1) : '-' + value;
      if (key === '.') return value.includes('.') ? value : (value || '0') + '.';
      if (value.replace(/[^0-9]/g, '').length >= 9 || /\.\d{2}$/.test(value)) return value;
      return value + key;
    });
  }

  function check() {
    const value = readAnswer(input);
    if (feedback || value === null) return;
    const isCorrect = value === question.answer;
    const message = showMessage(isCorrect, words);
    setSession((previous) => {
      if (previous.feedback || previous.questions[previous.index] !== question) return previous;
      return {
        ...previous,
        correct: previous.correct + Number(isCorrect),
        answered: previous.answered + 1,
        hintedAnswers: previous.hintedAnswers + Number(hintOpen),
        feedback: { correct: isCorrect, message },
      };
    });
    void Haptics.notificationAsync(isCorrect ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
  }

  function advance() {
    if (!feedback) return;
    if (!selected && answered === roundLength) {
      finish();
      return;
    }
    const nextQuestion = selected ? makeQuestion(level, selected) : undefined;
    setSession((previous) => {
      if (previous.feedback !== feedback) return previous;
      return {
        ...previous,
        ...(nextQuestion ? { questions: [nextQuestion] } : { index: previous.index + 1 }),
        feedback: null,
      };
    });
    setInput('');
    setHintOpen(false);
  }

  function restart() {
    setSession(newSession(level, selected));
    setInput('');
    setHintOpen(false);
    setFinished(false);
    startMusic();
  }

  if (finished) {
    const grade = showGrade(correct, answered);
    return (
      <Screen key="results" style={styles.resultsPage}>
        <Glass blur style={styles.resultCard}>
          <LinearGradient pointerEvents="none" colors={colors.panel} style={StyleSheet.absoluteFill} />
          <View style={styles.medal}>
            {allHinted ? <Verity size={60} unlocked /> : <Ionicons name={answered ? 'trophy-outline' : 'flag-outline'} size={34} color={colors.teal} />}
          </View>
          <Text accessibilityRole="header" style={styles.resultTitle}>{words.done}</Text>
          {answered > 0 ? (
            <>
              <Text style={styles.scoreLabel}>{words.score}</Text>
              <Text style={styles.score}>{'\u200e' + numberFormat.format(grade.score) + ' / 10'}</Text>
              <Text style={styles.grade}>{words.grades[grade.band]}</Text>
              <View style={[styles.stats, flow]}>
                <View style={styles.stat}><Text style={styles.statNumber}>{correct}</Text><Text style={styles.statLabel}>{words.correctCount}</Text></View>
                <View style={styles.stat}><Text style={styles.statNumber}>{answered}</Text><Text style={styles.statLabel}>{words.total}</Text></View>
              </View>
            </>
          ) : <Text style={styles.empty}>{words.empty}</Text>}
        </Glass>
        <View style={styles.resultActions}>
          <Action label={words.again} icon="refresh" onPress={restart} />
          <Action label={words.home} icon="home-outline" onPress={goHome} secondary />
        </View>
      </Screen>
    );
  }

  const progress = selected ? turn : '\u200e' + turn + ' / ' + roundLength;
  const hint = question.operation in words.hint ? words.hint[question.operation as keyof typeof words.hint] : undefined;
  const border = feedback ? (feedback.correct ? colors.successBorder : colors.warningBorder) : colors.border;

  return (
    <Screen key="questions" style={styles.playPage}>
      <View style={[styles.top, flow]}>
        <Pressable accessibilityRole="button" accessibilityLabel={words.back} onPress={goHome} style={({ pressed }) => [styles.back, pressed && common.pressed]}>
          <Ionicons name={rtl ? 'arrow-forward' : 'arrow-back'} size={22} color={colors.ink} />
        </Pressable>
        <View style={styles.topCopy}>
          <Text accessibilityRole="header" style={[styles.pageTitle, right]}>{heading}</Text>
          <Text style={[styles.subtitle, right]}>{words.levels[level]}</Text>
        </View>
        {selected && (
          <Pressable accessibilityRole="button" onPress={finish} style={({ pressed }) => [styles.finish, pressed && common.pressed]}>
            <Text style={styles.finishText}>{words.finish}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.progressArea}>
        <View style={[styles.progressLabels, flow]}>
          <View style={[styles.progressLabels, flow]}>
            <Text style={styles.meta}>{words.question}</Text><Text style={styles.metaValue}>{progress}</Text>
          </View>
          <View style={[styles.progressLabels, flow]}>
            <Ionicons name="checkmark-circle-outline" size={17} color={colors.teal} />
            <Text style={styles.meta}>{words.correctCount}</Text><Text style={styles.metaValue}>{correct}</Text>
          </View>
        </View>
        {!selected && (
          <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: roundLength, now: answered }} style={[styles.progressTrack, flow]}>
            {Array.from({ length: roundLength }, (_, step) => <View key={step} style={[styles.segment, step < answered && styles.segmentDone, step === answered && styles.segmentCurrent]} />)}
          </View>
        )}
      </View>

      <Glass blur style={[styles.equationCard, { borderColor: border }]}>
        <LinearGradient pointerEvents="none" colors={colors.panel} style={StyleSheet.absoluteFill} />
        <Text style={styles.operation}>{words.operations[question.operation]}</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.equation}>{'\u200e' + question.left + ' ' + operations[question.operation].symbol + ' ' + question.right + ' = ?'}</Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
        <View style={styles.entry}>
          <Text style={styles.entryLabel}>{words.input}</Text>
          <View style={styles.answerSlot}>
            <Text accessibilityLiveRegion="polite" style={styles.answer}>{input ? '\u200e' + input.replace('-', '−') : '—'}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={words.erase} accessibilityState={{ disabled: !input || !!feedback }} disabled={!input || !!feedback} onPress={() => enter('erase')} style={({ pressed }) => [styles.erase, pressed && common.pressed, (!input || feedback) && styles.disabled]}>
              <Ionicons name="backspace-outline" size={23} color={colors.blue} />
            </Pressable>
          </View>
        </View>
      </Glass>

      <View style={styles.hintPanel}>
        <Pressable
          onPress={() => setHintOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={words.showHint}
          accessibilityState={{ expanded: hintOpen, disabled: !!feedback || hintOpen }}
          disabled={!!feedback || hintOpen}
          style={({ pressed }) => [styles.verityButton, flow, pressed && common.pressed]}
        >
          <Verity size={30} unlocked={grin} />
          <Text style={[styles.hintButtonText, right]}>{words.showHint}</Text>
          {!hintOpen && <Ionicons name="bulb-outline" size={18} color={colors.teal} />}
        </Pressable>
        {hintOpen && <Text accessibilityLiveRegion="polite" style={[styles.hintBubble, right]}>{words.hints[question.operation]}</Text>}
      </View>

      {feedback && (
        <View accessibilityLiveRegion="polite" style={[styles.feedback, flow, !feedback.correct && styles.wrong]}>
          <Ionicons name={feedback.correct ? 'checkmark-circle' : 'information-circle'} size={25} color={feedback.correct ? colors.teal : colors.warningInk} />
          <View style={styles.feedbackCopy}>
            <Text style={[styles.feedbackMessage, right]}>{feedback.message}</Text>
            {!feedback.correct && <Text style={[styles.correction, right]}>{words.answer} {'\u2066' + numberFormat.format(question.answer) + '\u2069'}</Text>}
          </View>
        </View>
      )}

      <View style={styles.keypad}>
        {keypad.map((row) => (
          <View key={row[0]} style={styles.keyRow}>
            {row.map((key) => {
              const inactive = (key === '−' && question.operation !== 'sub') || (key === '.' && question.operation !== 'divide');
              const disabled = inactive || !!feedback;
              return (
                <Pressable key={key} accessibilityRole="button" accessibilityLabel={key === '−' ? words.sign : key === '.' ? words.decimal : key} accessibilityState={{ disabled }} importantForAccessibility={inactive ? 'no' : 'auto'} disabled={disabled} onPress={() => enter(key)} style={({ pressed }) => [styles.key, inactive && styles.disabled, pressed && common.pressed]}>
                  <Text style={styles.keyText}>{key}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {feedback ? (
        <Action label={!selected && answered === roundLength ? words.results : words.next} icon={rtl ? 'arrow-back' : 'arrow-forward'} onPress={advance} />
      ) : (
        <Action label={words.check} icon="checkmark" disabled={readAnswer(input) === null} onPress={check} />
      )}
      <Pressable accessibilityRole="button" accessibilityLabel={muted ? words.unmuteMusic : words.muteMusic} onPress={toggleMute} style={({ pressed }) => [styles.musicButton, flow, rtl && styles.musicButtonRtl, pressed && common.pressed]}>
        <Ionicons name={muted ? 'volume-mute-outline' : 'volume-medium-outline'} size={19} color={colors.teal} />
        <Text style={styles.hintButtonText}>{muted ? words.unmuteMusic : words.muteMusic}</Text>
      </Pressable>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  playPage: { gap: 13 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  back: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  topCopy: { flex: 1 },
  pageTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  finish: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  finishText: { color: colors.teal, fontSize: 14, fontWeight: '800' },
  progressArea: { gap: 7 },
  progressLabels: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 6 },
  meta: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  metaValue: { fontSize: 13, color: colors.ink, fontWeight: '900' },
  progressTrack: { flexDirection: 'row', gap: 4 },
  segment: { height: 5, flex: 1, borderRadius: 8, backgroundColor: colors.track },
  segmentCurrent: { backgroundColor: colors.selectionBorder },
  segmentDone: { backgroundColor: colors.teal },
  equationCard: { minHeight: 178, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', gap: 3 },
  operation: { fontSize: 13, color: colors.blue, fontWeight: '800', textAlign: 'center' },
  equation: { fontSize: 38, fontWeight: '900', color: colors.ink, textAlign: 'center', width: '100%', fontVariant: ['tabular-nums'] },
  hint: { color: colors.muted, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  entry: { width: '100%', gap: 3, marginTop: 3 },
  entryLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  answerSlot: { width: '100%', minHeight: 46, borderRadius: 15, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 47, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' },
  answer: { color: colors.ink, fontSize: 25, fontWeight: '800', fontVariant: ['tabular-nums'], textAlign: 'center' },
  erase: { position: 'absolute', right: 1, top: 0, bottom: 0, width: 44, alignItems: 'center', justifyContent: 'center' },
  keypad: { gap: 6 },
  keyRow: { flexDirection: 'row', gap: 7 },
  key: { flex: 1, minHeight: 45, alignItems: 'center', justifyContent: 'center', paddingVertical: 3, borderWidth: 1, borderColor: colors.border, borderRadius: 15, backgroundColor: colors.surface },
  keyText: { color: colors.ink, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  disabled: { opacity: 0.28 },
  feedback: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 6, gap: 8, flexDirection: 'row', alignItems: 'center', borderRadius: 15, borderWidth: 1, borderColor: colors.successBorder, backgroundColor: colors.success },
  wrong: { backgroundColor: colors.warning, borderColor: colors.warningBorder },
  feedbackCopy: { flex: 1 },
  feedbackMessage: { color: colors.ink, fontWeight: '800', fontSize: 14 },
  correction: { color: colors.muted, fontWeight: '700', fontSize: 12 },
  resultsPage: { justifyContent: 'center', paddingVertical: 24 },
  resultCard: { padding: 25, alignItems: 'center', gap: 8 },
  medal: { width: 68, height: 68, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, borderWidth: 1, borderColor: colors.border },
  resultTitle: { fontSize: 25, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  scoreLabel: { fontSize: 13, color: colors.muted, fontWeight: '700', marginTop: 6 },
  score: { fontSize: 40, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  grade: { color: colors.teal, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 8 },
  stat: { flex: 1, alignItems: 'center', padding: 8, borderRadius: 16, backgroundColor: colors.surface },
  statNumber: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  empty: { color: colors.muted, textAlign: 'center', fontSize: 15 },
  resultActions: { gap: 9 },
  hintPanel: { gap: 5 },
  verityButton: { minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  hintButtonText: { flexShrink: 1, color: colors.ink, fontSize: 13, fontWeight: '700' },
  hintBubble: { color: colors.ink, backgroundColor: colors.selection, borderColor: colors.selectionBorder, borderWidth: 1, borderRadius: 15, padding: 10, fontSize: 13, fontWeight: '600' },
  musicButton: { alignSelf: 'flex-end', flexDirection: 'row', minHeight: 44, gap: 7, alignItems: 'center', paddingHorizontal: 11, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  musicButtonRtl: { alignSelf: 'flex-start' },
});
