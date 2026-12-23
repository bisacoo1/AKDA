import { useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  type PressableProps,
} from 'react-native';

const BaseAnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  style,
  ...props
}: PressableProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const [pressed, setPressed] = useState(false);

  function animate(toValue: number) {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: Platform.OS !== 'web',
      speed: 24,
      bounciness: 8,
    }).start();
  }

  return (
    <BaseAnimatedPressable
      {...props}
      onHoverIn={(event) => {
        animate(1.035);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        animate(1);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        animate(0.96);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        animate(1);
        onPressOut?.(event);
      }}
      style={[
        typeof style === 'function'
          ? style({ pressed, hovered: false })
          : style,
        { transform: [{ scale }] },
      ]}
    />
  );
}
