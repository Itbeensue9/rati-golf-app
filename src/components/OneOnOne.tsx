// Points members who want hands-on coaching to Rati's 1-on-1 coaching on Skillest.
// The app itself stays self-serve: courses, practice and the community.
import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, Text, View } from 'react-native';
import { COACH_NAME, SKILLEST_BOOKING_URL, SKILLEST_INTRO_CALL_URL } from '../config';
import { colors, fonts, radius, space } from '../theme';
import { styles } from './ui';

export function OneOnOne({ title = 'Want 1-on-1 coaching?', text }: { title?: string; text?: string }) {
  const open = (url: string) => Linking.openURL(url).catch(() => {});
  return (
    <View style={{ borderWidth: 1, borderColor: colors.hairline, borderRadius: radius.lg, padding: space(5), backgroundColor: colors.surface, marginTop: space(6) }}>
      <View style={[styles.row, { gap: space(3) }]}>
        <Ionicons name="person-outline" size={22} color={colors.accent} />
        <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 17, flex: 1 }}>{title}</Text>
      </View>
      <Text style={[styles.muted, { marginTop: space(2) }]}>
        {text ?? `${COACH_NAME} coaches privately on Skillest: live video lessons, swing reviews and in-person sessions. Start with a free 15-minute call.`}
      </Text>
      <View style={[styles.row, { gap: space(4), marginTop: space(4), flexWrap: 'wrap' }]}>
        <Pressable onPress={() => open(SKILLEST_INTRO_CALL_URL)} style={({ pressed }) => [styles.button, styles.buttonPrimary, { paddingHorizontal: space(5) }, pressed && { opacity: 0.8 }]}>
          <Text style={[styles.buttonText, { color: colors.bg }]}>Book a free call</Text>
        </Pressable>
        <Pressable onPress={() => open(SKILLEST_BOOKING_URL)} hitSlop={8}>
          <Text style={styles.link}>See coaching options</Text>
        </Pressable>
      </View>
    </View>
  );
}
