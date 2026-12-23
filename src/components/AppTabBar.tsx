import { router, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import {
  BookOpenTextIcon,
  HouseIcon,
  NotebookIcon,
  PlusIcon,
  UserCircleIcon,
} from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedPressable } from './AnimatedPressable';
import { useApp } from '../context/AppProvider';
import { colors, spacing } from '../theme';

const tabs = [
  { route: 'index', label: 'Home', Icon: HouseIcon },
  { route: 'drafts', label: 'Drafts', Icon: NotebookIcon },
  { route: 'learn', label: 'Learn', Icon: BookOpenTextIcon },
  { route: 'profile', label: 'You', Icon: UserCircleIcon },
] as const;

type AppTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function AppTabBar({ state, descriptors, emitter, navigateToTab, insets }: AppTabBarProps) {
  const { createDraft } = useApp();

  function startDraft() {
    const draft = createDraft();
    router.push({ pathname: '/editor', params: { id: draft.id } });
  }

  const tabItems = tabs.map((tab) => {
    const routeIndex = state.routes.findIndex((route) => route.name === tab.route);
    if (routeIndex === -1) return null;
    const route = state.routes[routeIndex];
    const isFocused = state.index === routeIndex;
    const options = descriptors[route.key]?.options;
    const label = typeof options?.tabBarLabel === 'string' ? options.tabBarLabel : tab.label;

    return (
      <AnimatedPressable
        key={route.key}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
        }}
        onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options?.tabBarAccessibilityLabel ?? label}
        testID={options?.tabBarButtonTestID}
        style={[styles.tab, isFocused && styles.selectedTab]}
      >
        <tab.Icon
          size={isFocused ? 25 : 23}
          color={isFocused ? colors.purpleDark : colors.muted}
          weight={isFocused ? 'fill' : 'regular'}
        />
        <Text style={[styles.tabLabel, isFocused && styles.selectedLabel]}>{tab.label}</Text>
      </AnimatedPressable>
    );
  });

  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom + spacing.sm, spacing.md) }]}>
      <View style={styles.bar}>
        {tabItems.slice(0, 2)}
        <AnimatedPressable
          onPress={startDraft}
          accessibilityRole="button"
          accessibilityLabel="Create a new essay"
          style={({ pressed }) => [styles.createButton, pressed && styles.createPressed]}
        >
          <PlusIcon size={27} color={colors.purpleDark} weight="bold" />
        </AnimatedPressable>
        {tabItems.slice(2)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: 'transparent',
  },
  bar: {
    width: '100%',
    maxWidth: 480,
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.sm,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
    backgroundColor: 'rgba(255,255,255,0.94)',
    shadowColor: colors.ink,
    shadowOpacity: 0.14,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 9 },
    elevation: 8,
  },
  tab: {
    flex: 1,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  selectedTab: {
    borderRadius: 18,
    backgroundColor: colors.lilac,
  },
  tabLabel: {
    color: colors.muted,
    fontSize: 9,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  selectedLabel: {
    color: colors.purpleDark,
  },
  createButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
    backgroundImage: colors.heroGradient,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  createPressed: { backgroundColor: colors.lavender, opacity: 0.94 },
});
