import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { severities } from '../../data/demo';
import {
  C,
  s,
  Screen,
  Header,
  Button,
  Field,
  Chip,
  Screenshot,
  Icon,
  Empty,
} from '../../components/UI';

export default function NewReport() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, projects, addIssue } = useApp();
  const [selected, setSelected] = useState(false);
  const [pin, setPin] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [expected, setExpected] = useState('');

  const project = projects.find(item => item.id === id);
  const isValid =
    selected && pin && title.trim() && description.trim() && expected.trim();

  function submit() {
    if (!isValid) return;

    addIssue(id, {
      title: title.trim(),
      description: description.trim(),
      expected: expected.trim(),
      severity,
      pin,
    });
    router.back();
  }

  if (!project || user?.role !== 'Client') {
    return (
      <Screen
        header={<Header title="New report" onBack={() => router.back()} />}
      >
        <Empty
          title="Not available"
          description="Only clients can submit reports."
        />
      </Screen>
    );
  }

  return (
    <Screen header={<Header title="New report" onBack={() => router.back()} />}>
      <View>
        <Text style={s.title}>Report an issue</Text>
        <Text style={s.subtitle}>
          {project.name} · Pinpoint what needs fixing.
        </Text>
      </View>

      <View style={s.card}>
        <View style={s.between}>
          <Text style={s.h2}>01 / Screenshot</Text>
          <Icon name="image-outline" color={C.primary} />
        </View>
        <Text style={s.subtitle}>
          Choose the bundled demo image, then tap once on the problem area to
          place a pin.
        </Text>
        {selected ? (
          <>
            <Screenshot pin={pin} onPin={setPin} />
            <View style={s.between}>
              <Text style={s.small}>
                {pin ? 'Pin placed · Tap to move' : 'Tap the image to place a pin'}
              </Text>
              <Pressable
                onPress={() => {
                  setSelected(false);
                  setPin(null);
                }}
              >
                <Text
                  style={{ color: C.red, fontWeight: '600', fontSize: 12 }}
                >
                  Remove
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <Pressable
            onPress={() => setSelected(true)}
            style={{
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: '#B9B3FF',
              backgroundColor: C.soft,
              borderRadius: 12,
              padding: 24,
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Icon name="cloud-upload-outline" color={C.primary} size={30} />
            <Text style={{ fontWeight: '700', color: C.primary }}>
              Use sample screenshot
            </Text>
            <Text style={s.small}>Local image · No upload required</Text>
          </Pressable>
        )}
      </View>

      <View style={s.card}>
        <Text style={s.h2}>02 / Issue information</Text>
        <Field
          label="Issue title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Button is misaligned"
        />
        <Field
          label="Description"
          multiline
          value={description}
          onChangeText={setDescription}
          placeholder="What went wrong?"
        />
        <View>
          <Text style={s.label}>Severity</Text>
          <View style={s.row}>
            {severities.map(value => (
              <Chip
                key={value}
                label={value}
                active={severity === value}
                onPress={() => setSeverity(value)}
              />
            ))}
          </View>
        </View>
        <Field
          label="Expected result"
          multiline
          value={expected}
          onChangeText={setExpected}
          placeholder="What should happen instead?"
        />
      </View>

      <Button
        title="Submit report"
        icon="send-outline"
        disabled={!isValid}
        onPress={submit}
      />
      <Text style={[s.small, { textAlign: 'center' }]}>
        Demo only. The report is stored in memory until the app reloads.
      </Text>
    </Screen>
  );
}
