import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export const C = {
  primary: '#635BEE',
  dark: '#172033',
  muted: '#677287',
  background: '#F5F6FA',
  surface: '#FFFFFF',
  border: '#E4E7EF',
  soft: '#EEECFF',
  green: '#16856D',
  red: '#C84B54',
};

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  body: { padding: 22, paddingBottom: 34, gap: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    fontSize: 29,
    fontWeight: '800',
    color: C.dark,
    letterSpacing: -0.8,
  },
  subtitle: { fontSize: 14, color: C.muted, lineHeight: 21 },
  h2: {
    fontSize: 19,
    fontWeight: '700',
    color: C.dark,
    letterSpacing: -0.3,
  },
  bodyText: { fontSize: 14, color: C.dark, lineHeight: 21 },
  small: { fontSize: 12, color: C.muted, lineHeight: 18 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: C.dark,
    marginBottom: 7,
  },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  input: {
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: C.dark,
    minHeight: 48,
  },
  button: {
    backgroundColor: C.primary,
    borderRadius: 13,
    minHeight: 49,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: 'white' },
  iconBox: {
    height: 44,
    width: 44,
    borderRadius: 13,
    backgroundColor: C.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: { height: 1, backgroundColor: C.border },
  chip: {
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: C.muted },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  header: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: { fontSize: 17, fontWeight: '700', color: C.dark },
  hero: { backgroundColor: '#222347', padding: 20, borderRadius: 20, gap: 11 },
  error: { fontSize: 13, color: C.red, lineHeight: 19 },
});

export function Icon({ name, size = 20, color = C.muted }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export function Screen({ children, header, tab = false }) {
  const safeAreaEdges = tab
    ? ['top', 'left', 'right']
    : ['top', 'bottom', 'left', 'right'];

  return (
    <SafeAreaView style={s.screen} edges={safeAreaEdges}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {header}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.body}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Header({ title, onBack }) {
  return (
    <View style={s.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBack}
        style={[
          s.iconBox,
          {
            backgroundColor: C.surface,
            borderWidth: 1,
            borderColor: C.border,
          },
        ]}
      >
        <Icon name="arrow-back" color={C.dark} />
      </Pressable>
      <Text style={s.headerText}>{title}</Text>
    </View>
  );
}

export function Brand() {
  return (
    <View style={s.row}>
      <View style={[s.iconBox, { backgroundColor: C.primary }]}>
        <Icon name="scan-outline" color="white" size={25} />
      </View>
      <Text
        style={{
          fontSize: 24,
          fontWeight: '800',
          letterSpacing: -0.8,
          color: C.dark,
        }}
      >
        Pixel<Text style={{ color: C.primary }}>Proof</Text>
      </Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  icon,
  secondary = false,
  disabled = false,
  style,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && {
          backgroundColor: C.surface,
          borderWidth: 1,
          borderColor: C.border,
        },
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.75 },
        style,
      ]}
    >
      {icon && (
        <Icon
          name={icon}
          color={secondary ? C.primary : 'white'}
          size={18}
        />
      )}
      <Text style={[s.btnText, secondary && { color: C.primary }]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, multiline = false, ...props }) {
  return (
    <View>
      {label && <Text style={s.label}>{label}</Text>}
      <TextInput
        placeholderTextColor="#8992A4"
        style={[
          s.input,
          multiline && { minHeight: 96, textAlignVertical: 'top' },
        ]}
        multiline={multiline}
        {...props}
      />
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        s.chip,
        active && { backgroundColor: C.soft, borderColor: '#B9B3FF' },
      ]}
    >
      <Text style={[s.chipText, active && { color: C.primary }]}>{label}</Text>
    </Pressable>
  );
}

const badgeColors = {
  Open: ['#FFF0E6', '#B65C26'],
  'In Progress': ['#EBEEFF', '#5145CB'],
  Resolved: ['#E3F6EE', '#117B56'],
  High: ['#FDEBED', '#B53F4B'],
  Medium: ['#FFF3D9', '#936319'],
  Low: ['#E9EEF5', '#52647D'],
};

export function Badge({ value }) {
  const [backgroundColor, textColor] = badgeColors[value] || [C.soft, C.primary];

  return (
    <View style={[s.badge, { backgroundColor }]}>
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: textColor,
        }}
      />
      <Text style={[s.badgeText, { color: textColor }]}>{value}</Text>
    </View>
  );
}

export function Empty({ title, description, icon = 'folder-open-outline' }) {
  return (
    <View style={[s.card, { alignItems: 'center', padding: 28 }]}>
      <View style={s.iconBox}>
        <Icon name={icon} color={C.primary} />
      </View>
      <Text style={s.h2}>{title}</Text>
      <Text style={[s.subtitle, { textAlign: 'center' }]}>{description}</Text>
    </View>
  );
}

export function IssueCard({ issue, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}
    >
      <View style={s.between}>
        <Text style={s.small}>{issue.id}</Text>
        <Badge value={issue.status} />
      </View>
      <Text style={{ fontSize: 16, fontWeight: '700', color: C.dark }}>
        {issue.title}
      </Text>
      <View style={s.between}>
        <Badge value={issue.severity} />
        <View style={s.row}>
          <Text style={s.small}>{issue.date}</Text>
          <Icon name="chevron-forward" size={17} />
        </View>
      </View>
    </Pressable>
  );
}

export function Screenshot({ pin, pins, onPin, onPins, source }) {
  const activePins = pins || (pin ? [pin] : []);
  return (
    <View
      style={{
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: C.border,
      }}
    >
      <View
        style={{
          backgroundColor: '#E9ECF2',
          padding: 9,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
        }}
      >
        {['#E28484', '#E4B66D', '#70B798'].map(color => (
          <View
            key={color}
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: color,
            }}
          />
        ))}
        <Text style={[s.small, { marginLeft: 8 }]}>
          Sample website screenshot
        </Text>
      </View>
      <ScreenshotImage
        pins={activePins}
        onPin={onPin}
        onPins={onPins}
        source={source}
      />
    </View>
  );
}

function ScreenshotImage({ pins, onPin, onPins, source }) {
  const [size, setSize] = React.useState({ width: 1, height: 1 });

  function placePin(event) {
    let locationX;
    let locationY;
    let width;
    let height;

    if (Platform.OS === 'web') {
      const rect = event.currentTarget.getBoundingClientRect();
      locationX = event.nativeEvent.clientX - rect.left;
      locationY = event.nativeEvent.clientY - rect.top;
      width = rect.width;
      height = rect.height;
    } else {
      ({ locationX, locationY } = event.nativeEvent);
      width = size.width;
      height = size.height;
    }

    if (
      !Number.isFinite(locationX) ||
      !Number.isFinite(locationY) ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      console.error(
        'Cannot place screenshot pin: image bounds or press coordinates are unavailable.',
      );
      return;
    }

    const nextPin = {
      x: Math.max(0, Math.min(1, locationX / width)),
      y: Math.max(0, Math.min(1, locationY / height)),
    };
    if (onPins) {
      onPins([...pins, nextPin]);
    } else if (onPin) {
      onPin(nextPin);
    }
  }

  return (
    <Pressable
      disabled={!onPin && !onPins}
      onLayout={event => setSize(event.nativeEvent.layout)}
      onPress={placePin}
      style={{
        aspectRatio: 1.6,
        position: 'relative',
        backgroundColor: '#EAE7DB',
      }}
    >
      <Image
        pointerEvents="none"
        source={
          source === undefined
            ? require('../../assets/sample.png')
            : source
        }
        style={{ width: '100%', height: '100%' }}
        resizeMode="stretch"
      />
      {pins.map((pin, index) => (
        <View
          key={`${pin.x}-${pin.y}-${index}`}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: `${pin.x * 100}%`,
            top: `${pin.y * 100}%`,
            transform: [{ translateX: -13 }, { translateY: -13 }],
            backgroundColor: '#E64F5C',
            width: 26,
            height: 26,
            borderRadius: 13,
            borderWidth: 2,
            borderColor: 'white',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: '800', fontSize: 12 }}>
            {index + 1}
          </Text>
        </View>
      ))}
    </Pressable>
  );
}
