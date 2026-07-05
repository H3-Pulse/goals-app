import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { AgendaItem } from '@/types';
import { colors, contrastText, overlayOn, radius, spacing, typography } from '@/theme';

const SWIPE_THRESHOLD = 110;

// Kartë me sfond solid ngjyra e kategorisë (Foto A). Swipe djathtas = check (confetti nga screen prind),
// swipe majtas = popup me "Fshije fare" / "S'e bëra sot". Butoni rrethor djathtas hap detajet.
export function TaskCard({
  item,
  categoryColor,
  onComplete,
  onDeleteForever,
  onMissed,
  onOpenDetails,
}: {
  item: AgendaItem;
  categoryColor: string;
  onComplete: () => void;
  onDeleteForever: () => void;
  onMissed: () => void;
  onOpenDetails: () => void;
}) {
  const translateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);
  const [popupVisible, setPopupVisible] = useState(false);

  const triggerComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onComplete();
  };

  const openPopup = () => setPopupVisible(true);

  const gesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(500, { duration: 220 }, () => {
          cardOpacity.value = withTiming(0, { duration: 120 });
          runOnJS(triggerComplete)();
        });
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-90);
        runOnJS(openPopup)();
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: 1 }],
    opacity: cardOpacity.value,
  }));

  const closePopupAndReset = () => {
    setPopupVisible(false);
    translateX.value = withSpring(0);
  };

  const textColor = contrastText(categoryColor);
  const isDarkText = textColor === colors.textPrimary;
  const timeColor = isDarkText ? 'rgba(21,22,27,0.6)' : 'rgba(255,255,255,0.85)';
  const overlaySoft = overlayOn(categoryColor, 'soft');
  const overlayStrong = overlayOn(categoryColor, 'strong');

  return (
    <View style={styles.wrapper}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, { backgroundColor: categoryColor }, animatedStyle]}>
          <View style={[styles.leftIcon, { backgroundColor: overlaySoft }]}>
            <Text style={styles.leftIconText}>{sourceEmoji(item.source)}</Text>
          </View>
          <View style={styles.textBlock}>
            <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>{item.title}</Text>
            {!!item.time && <Text style={[styles.time, { color: timeColor }]}>{item.time}</Text>}
          </View>
          <Pressable style={[styles.detailsBtn, { backgroundColor: overlayStrong }]} onPress={onOpenDetails} hitSlop={8}>
            <Text style={[styles.detailsArrow, { color: textColor }]}>↗</Text>
          </Pressable>
        </Animated.View>
      </GestureDetector>

      <Modal transparent visible={popupVisible} animationType="fade" onRequestClose={closePopupAndReset}>
        <Pressable style={styles.modalBackdrop} onPress={closePopupAndReset}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>{item.title}</Text>
            <Pressable
              style={[styles.popupBtn, { backgroundColor: colors.danger }]}
              onPress={() => {
                setPopupVisible(false);
                onDeleteForever();
              }}
            >
              <Text style={styles.popupBtnText}>Fshije fare</Text>
            </Pressable>
            <Pressable
              style={[styles.popupBtn, { backgroundColor: colors.backgroundAlt }]}
              onPress={() => {
                setPopupVisible(false);
                onMissed();
              }}
            >
              <Text style={[styles.popupBtnText, { color: colors.textPrimary }]}>S'e bëra sot</Text>
            </Pressable>
            <Pressable style={styles.popupCancel} onPress={closePopupAndReset}>
              <Text style={styles.popupCancelText}>Anulo</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function sourceEmoji(source: AgendaItem['source']) {
  switch (source) {
    case 'project': return '📁';
    case 'routine': return '🔁';
    default: return '🎯';
  }
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 76,
  },
  leftIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  leftIconText: { fontSize: 18 },
  textBlock: { flex: 1 },
  title: { ...typography.bodyBold },
  time: { ...typography.small, marginTop: 2 },
  detailsBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsArrow: { fontSize: 16, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popup: {
    width: '80%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  popupTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md, textAlign: 'center' },
  popupBtn: {
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  popupBtnText: { ...typography.bodyBold, color: '#fff' },
  popupCancel: { alignItems: 'center', paddingVertical: spacing.sm },
  popupCancelText: { ...typography.body, color: colors.textSecondary },
});
