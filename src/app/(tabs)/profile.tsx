import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Artwork, Avatar, Button, Chip, ListRow, Screen, SectionHeader, Segmented, StatusPill, TopBar, styles } from '../../components/ui';
import { OneOnOne } from '../../components/OneOnOne';
import { COACH_NAME, PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '../../config';
import * as WebBrowser from 'expo-web-browser';
import { confirmAction, notice } from '../../lib/ask';
import { isLive } from '../../lib/supabase';
import { drills } from '../../data/drills';
import { MISSES } from '../../data/questionnaire';
import { useIsDesktop } from '../../hooks/useLayout';
import { openBillingPortal } from '../../lib/billing';
import { isLive } from '../../lib/supabase';
import { dayKey, isCoach, useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

const alertMsg = (m: string) => (Platform.OS === 'web' ? window.alert(m) : Alert.alert(m));

const misses = MISSES;

const DAY_LETTERS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** The last 7 days, oldest first, ending today. */
function lastWeek() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
}

/** Days in a row you practised, counting back from today (or yesterday if not yet today). */
function streak(days: Set<string>) {
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

function Stat({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  const desktop = useIsDesktop();
  return (
    <View style={[styles.card, { flexGrow: 1, flexBasis: desktop ? '22%' : '45%', gap: space(2) }]}>
      <Ionicons name={icon} size={18} color={colors.accent} />
      <Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: 30 }}>{value}</Text>
      <Text style={styles.metaText}>{label}</Text>
    </View>
  );
}

/** My Game: your practice streak and numbers. Settings holds the profile details. */
export default function MyGameScreen() {
  const [view, setView] = useState<'game' | 'settings'>('game');
  const { me, tier } = useStore();
  const desktop = useIsDesktop();
  return (
    <Screen maxWidth={900} tabBar>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      <View style={[styles.row, { gap: space(4), marginBottom: space(5) }]}>
        <Avatar profile={me} size={56} />
        <View style={{ gap: 6, flex: 1 }}>
          <Text style={[styles.title, { fontSize: 28 }]}>{me.name === 'You' ? 'My Game' : me.name}</Text>
          <StatusPill label={tier === 'member' ? 'Member' : 'Free plan'} tone={tier === 'member' ? 'accent' : 'muted'} />
        </View>
      </View>
      <Segmented
        options={[{ id: 'game', label: 'My Game' }, { id: 'settings', label: 'Settings' }]}
        value={view}
        onChange={setView}
        style={{ marginBottom: space(6), ...(desktop ? { maxWidth: 360 } : null) }}
      />
      {view === 'game' ? <GameView /> : <SettingsView />}
    </Screen>
  );
}

function GameView() {
  const { me, practiceDays, completedDrillIds, watchedLessonIds, posts, currentUserId } = useStore();
  const week = lastWeek();
  const today = dayKey(new Date());
  const inARow = streak(practiceDays);
  const thisWeek = week.filter((d) => practiceDays.has(dayKey(d))).length;
  const asked = posts.filter((p) => p.authorId === currentUserId).length;
  const practisedToday = practiceDays.has(today);

  return (
    <View>
      <View style={styles.card}>
        <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space(4) }]}>
          <Text style={styles.label}>Practice streak</Text>
          <Text style={[styles.metaText, { color: colors.accent }]}>{thisWeek} of 7 days</Text>
        </View>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          {week.map((d) => {
            const key = dayKey(d);
            const did = practiceDays.has(key);
            const isToday = key === today;
            return (
              <View key={key} style={{ alignItems: 'center', gap: space(2) }}>
                <Text style={{ fontSize: 10, letterSpacing: 1, fontFamily: fonts.medium, color: isToday ? colors.text : colors.textMuted }}>{DAY_LETTERS[d.getDay()]}</Text>
                <View style={{
                  width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: did ? colors.accent : 'transparent',
                  borderWidth: did ? 0 : isToday ? 2 : 1, borderColor: isToday ? colors.accent : '#3A3630',
                }}>
                  {did ? <Ionicons name="checkmark" size={18} color={colors.bg} /> : <Text style={{ color: colors.textMuted, fontSize: 12, fontFamily: fonts.medium }}>{d.getDate()}</Text>}
                </View>
              </View>
            );
          })}
        </View>
        <Text style={[styles.muted, { marginTop: space(4) }]}>
          {inARow > 0 ? <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>{inARow} day streak. </Text> : null}
          {practisedToday ? 'Nice work today.' : 'Do one drill today to keep it going.'}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3), marginTop: space(4) }}>
        <Stat label="Handicap" value={me.handicap?.toString() ?? '–'} icon="flag-outline" />
        <Stat label="Day streak" value={String(inARow)} icon="flame-outline" />
        <Stat label={`Drills done of ${drills.length}`} value={String(completedDrillIds.size)} icon="checkmark-done-outline" />
        <Stat label="Lessons watched" value={String(watchedLessonIds.size)} icon="play-circle-outline" />
      </View>

      <Pressable onPress={() => router.navigate({ pathname: '/library', params: { view: 'practice' } })} style={{ marginTop: space(4) }}>
        <Artwork style={{ borderRadius: radius.lg, padding: space(5), alignItems: 'stretch', justifyContent: 'flex-start' }}>
          <Text style={{ color: colors.accent, fontSize: 11, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase' }}>Practice today</Text>
          <Text style={{ color: colors.text, fontSize: 24, lineHeight: 30, fontFamily: fonts.display, marginTop: space(2) }}>Your plan to fix your {me.typicalMiss.toLowerCase()}</Text>
          <Text style={[styles.muted, { marginTop: space(2) }]}>Drills for the range or at home, picked for your typical miss.</Text>
          <Button label="Open my plan" icon="arrow-forward" onPress={() => router.navigate({ pathname: '/library', params: { view: 'practice' } })} style={{ marginTop: space(4), alignSelf: 'flex-start' }} />
        </Artwork>
      </Pressable>

      <SectionHeader title="Your activity" />
      <ListRow left={<Ionicons name="help-circle-outline" size={24} color={colors.accent} />} right={<Text style={styles.metaText}>{asked}</Text>} onPress={() => router.navigate('/community')}>
        <Text style={styles.rowTitle}>Questions asked</Text>
      </ListRow>
      <ListRow left={<Ionicons name="golf-outline" size={24} color={colors.accent} />} right={<Text style={styles.metaText}>{me.typicalMiss}</Text>}>
        <Text style={styles.rowTitle}>Typical miss</Text>
      </ListRow>
      <OneOnOne />
    </View>
  );
}

function SettingsView() {
  const { me, updateMe, tier, setTier, coachMode, setCoachMode, posts, answers, watchedLessonIds, signedInEmail, signOut, retakeQuestionnaire, deleteAccount, currentUserId } = useStore();
  const unanswered = posts.filter((p) => !answers.some((a) => a.postId === p.id && isCoach(a.authorId))).length;
  const n = watchedLessonIds.size;

  return (
    <View>
      <Text style={styles.label}>Handicap</Text>
      <TextInput
        keyboardType="numeric"
        value={me.handicap?.toString() ?? ''}
        onChangeText={(t) => updateMe({ handicap: t === '' ? null : Number(t.replace(/[^0-9.]/g, '')) })}
        style={styles.input}
        placeholder="e.g. 14"
        placeholderTextColor={colors.textMuted}
      />
      <Text style={styles.label}>Typical miss</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginBottom: space(2) }}>
        {misses.map((m) => <Chip key={m} label={m} active={me.typicalMiss === m} onPress={() => updateMe({ typicalMiss: m })} />)}
      </View>

      <ListRow left={<Ionicons name="clipboard-outline" size={24} color={colors.accent} />} onPress={retakeQuestionnaire}>
        <Text style={styles.rowTitle}>Retake the questionnaire</Text>
        <Text style={styles.rowSub}>Update your answers and get a new starting plan</Text>
      </ListRow>

      <SectionHeader title="Account" />
      <ListRow left={<Ionicons name="play-circle-outline" size={24} color={colors.accent} />} right={<Text style={styles.metaText}>{n}</Text>}>
        <Text style={styles.rowTitle}>Lesson{n === 1 ? '' : 's'} watched</Text>
      </ListRow>
      {tier === 'free' ? (
        <ListRow left={<Ionicons name="star-outline" size={24} color={colors.gold} />} onPress={() => router.push('/paywall')}>
          <Text style={styles.rowTitle}>Become a member</Text>
          <Text style={styles.rowSub}>Unlock every course</Text>
        </ListRow>
      ) : (
        <ListRow left={<Ionicons name="star" size={24} color={colors.gold} />} onPress={() => (isLive ? openBillingPortal().catch((e) => alertMsg(e.message)) : setTier('free'))}>
          <Text style={styles.rowTitle}>Membership</Text>
          <Text style={styles.rowSub}>{isLive ? 'Manage payment or cancel' : 'Tap to switch back to free (demo)'}</Text>
        </ListRow>
      )}
      {signedInEmail ? (
        <ListRow left={<Ionicons name="log-out-outline" size={24} color={colors.textMuted} />} onPress={signOut}>
          <Text style={styles.rowTitle}>Sign out</Text>
          <Text style={styles.rowSub}>{signedInEmail}</Text>
        </ListRow>
      ) : null}

      <SectionHeader title="Help and legal" />
      {[
        { icon: 'help-buoy-outline' as const, label: 'Help and support', url: SUPPORT_URL },
        { icon: 'shield-checkmark-outline' as const, label: 'Privacy policy', url: PRIVACY_URL },
        { icon: 'document-text-outline' as const, label: 'Terms of service', url: TERMS_URL },
      ].map((l) => (
        <ListRow key={l.url} left={<Ionicons name={l.icon} size={24} color={colors.textMuted} />} onPress={() => WebBrowser.openBrowserAsync(l.url).catch(() => {})}>
          <Text style={styles.rowTitle}>{l.label}</Text>
        </ListRow>
      ))}
      {signedInEmail ? (
        <ListRow
          left={<Ionicons name="trash-outline" size={24} color={colors.error} />}
          onPress={() =>
            confirmAction(
              'Delete your account?',
              'This permanently deletes your account, progress, questionnaire answers, questions and answers. It cannot be undone. If you pay for a membership on the website, cancel it there first.',
              'Delete account',
              async () => {
                const error = await deleteAccount();
                notice(error ? 'Something went wrong' : 'Your account is deleted', error ?? 'Thanks for being part of the Society.');
              },
            )
          }
        >
          <Text style={[styles.rowTitle, { color: colors.error }]}>Delete account</Text>
          <Text style={styles.rowSub}>Remove your account and everything saved with it</Text>
        </ListRow>
      ) : null}

      {/* Coach tools: in the live app only Rati's coach account sees these. */}
      {!isLive || isCoach(currentUserId) ? (
        <>
          <SectionHeader title={isLive ? 'Coach tools' : 'Coach tools (demo)'} />
          <ListRow left={<Ionicons name="ribbon-outline" size={24} color={colors.gold} />} right={<Switch value={coachMode} onValueChange={setCoachMode} trackColor={{ true: colors.gold, false: colors.surfaceAlt }} />}>
            <Text style={styles.rowTitle}>Coach mode</Text>
            <Text style={styles.rowSub}>Answer as {COACH_NAME} with the gold badge</Text>
          </ListRow>
          {coachMode ? (
            <ListRow left={<Ionicons name="mail-unread-outline" size={24} color={colors.gold} />} onPress={() => router.push('/coach-inbox')}>
              <Text style={styles.rowTitle}>Coach inbox</Text>
              <View style={{ marginTop: 4 }}><StatusPill label={`${unanswered} waiting`} tone="alert" /></View>
            </ListRow>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
