// The small flag next to community content: report it to the coach, or block the member who posted it.
// Apple and Google require both for apps where members post (App Store guideline 1.2).
import { Ionicons } from '@expo/vector-icons';
import { Alert, Platform, Pressable } from 'react-native';
import { COACH_NAME } from '../config';
import { notice } from '../lib/ask';
import { getProfile, isCoach, useStore } from '../state/AppStore';
import { colors } from '../theme';

type Props = { targetType: 'post' | 'answer' | 'drill_report'; targetId: string; authorId: string; onBlocked?: () => void };

export function ContentActions({ targetType, targetId, authorId, onBlocked }: Props) {
  const { reportContent, blockMember, currentUserId } = useStore();
  // Nothing to report on your own content or the coach's.
  if (authorId === currentUserId || isCoach(authorId)) return null;
  const name = getProfile(authorId)?.name ?? 'this member';
  const what = targetType === 'post' ? 'question' : targetType === 'answer' ? 'answer' : 'check-in';

  const report = () => {
    reportContent(targetType, targetId);
    notice('Thanks for reporting', `${COACH_NAME} will review this ${what} within 24 hours and remove it if it breaks the community rules.`);
  };
  const block = () => {
    blockMember(authorId);
    notice(`${name} is blocked`, "You won't see their questions, answers or check-ins anymore.");
    onBlocked?.();
  };

  const open = () => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Report this ${what} to ${COACH_NAME}?`)) report();
      else if (window.confirm(`Block ${name}? You won't see anything they post.`)) block();
      return;
    }
    Alert.alert(`This ${what}`, undefined, [
      { text: `Report ${what}`, onPress: report },
      { text: `Block ${name}`, style: 'destructive', onPress: block },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <Pressable onPress={open} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Report or block`}>
      <Ionicons name="flag-outline" size={18} color={colors.textMuted} />
    </Pressable>
  );
}
