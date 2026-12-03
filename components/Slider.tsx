import { useMemo, useRef, useState } from 'react';
import {
  AccessibilityActionEvent,
  PanResponder,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

interface Props {
  style?: StyleProp<ViewStyle>;
  minimumValue: number;
  maximumValue: number;
  value: number;
  onValueChange?: (value: number) => void;
  minimumTrackTintColor?: string;
  maximumTrackTintColor?: string;
  thumbTintColor?: string;
  step?: number;
}

/**
 * Pure-JavaScript slider (track + thumb, drag and tap-to-seek).
 *
 * This replaces the community slider library, which the app dropped in
 * Dec 2026: the native slider registers a Fabric component whose pod
 * declares iOS/visionOS only, so the pod is skipped on tvOS — but React
 * Native's codegen still emits it into the third-party components
 * provider, where the class lookup returns nil and the app dies at
 * launch with "attempt to insert nil object from objects[0]". A JS-only
 * slider has no native component to register, so the tvOS build (and
 * every other platform) is immune.
 *
 * Same prop surface as the community slider for the call sites we had:
 * minimumValue / maximumValue / value / onValueChange / track + thumb
 * tint colors. Continuous values by default; `step` snaps when given.
 */
export default function Slider({
  style,
  minimumValue,
  maximumValue,
  value,
  onValueChange,
  minimumTrackTintColor = '#888',
  maximumTrackTintColor = '#ccc',
  thumbTintColor = '#fff',
  step,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const valueRef = useRef(value);
  valueRef.current = value;

  const toValue = (x: number) => {
    if (trackWidth <= 0) return valueRef.current;
    const ratio = Math.min(1, Math.max(0, x / trackWidth));
    let next = minimumValue + ratio * (maximumValue - minimumValue);
    if (step && step > 0) {
      next = Math.round(next / step) * step;
    }
    return Math.min(maximumValue, Math.max(minimumValue, next));
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          onValueChange?.(toValue(evt.nativeEvent.locationX));
        },
        onPanResponderMove: (evt) => {
          onValueChange?.(toValue(evt.nativeEvent.locationX));
        },
      }),
    // toValue closes over trackWidth, which changes only on layout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trackWidth, minimumValue, maximumValue, step, onValueChange]
  );

  const ratio =
    maximumValue === minimumValue
      ? 0
      : (value - minimumValue) / (maximumValue - minimumValue);
  const thumbSize = 28;

  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    const delta = (maximumValue - minimumValue) * 0.05;
    if (e.nativeEvent.actionName === 'increment') {
      onValueChange?.(Math.min(maximumValue, value + (step ?? delta)));
    } else if (e.nativeEvent.actionName === 'decrement') {
      onValueChange?.(Math.max(minimumValue, value - (step ?? delta)));
    }
  };

  return (
    <View
      style={[styles.container, style]}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="adjustable"
      accessibilityValue={{ min: minimumValue, max: maximumValue, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAccessibilityAction}
      {...panResponder.panHandlers}
    >
      <View style={[styles.track, { backgroundColor: maximumTrackTintColor }]} />
      <View
        style={[
          styles.fill,
          { width: `${ratio * 100}%`, backgroundColor: minimumTrackTintColor },
        ]}
      />
      <View
        style={[
          styles.thumb,
          {
            width: thumbSize,
            height: thumbSize,
            borderRadius: thumbSize / 2,
            backgroundColor: thumbTintColor,
            left: Math.max(
              0,
              Math.min(trackWidth - thumbSize, ratio * trackWidth - thumbSize / 2)
            ),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: 2,
  },
  fill: {
    position: 'absolute',
    height: 4,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    // Shadow so the thumb reads on light and dark tracks.
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
});
