import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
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
  const { user, projects, loading, addIssue } = useApp();
  const [selected, setSelected] = useState(false);
  const [imageUri, setImageUri] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [pins, setPins] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [expected, setExpected] = useState('');
  const [error, setError] = useState('');

  const project = projects.find(item => item.id === id);
  const isValid =
    selected && imageUri && pins.length > 0 && title.trim() && description.trim() && expected.trim();

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setImageUri(asset.uri);
    setMimeType(asset.mimeType || 'image/jpeg');
    setPins([]);
    setSelected(true);
  }

  async function submit() {
    if (!isValid) return;
    setError('');
    try {
      await addIssue(id, {
        title: title.trim(),
        description: description.trim(),
        expected: expected.trim(),
        severity,
        pins,
        imageUri,
        mimeType,
      });
      router.back();
    } catch (nextError) {
      setError(nextError.message || 'Unable to submit report.');
    }
  }

  if (loading) {
    return (
      <Screen
        header={<Header title="New report" onBack={() => router.back()} />}
      >
        <Empty title="Loading project" description="Loading project data..." />
      </Screen>
    );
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
          Choose a screenshot, then tap the problem areas to place pins.
        </Text>
        {selected ? (
          <>
            <Screenshot
              pins={pins}
              onPins={setPins}
              source={{ uri: imageUri }}
            />
            <View style={s.between}>
              <Text style={s.small}>
                {pins.length
                  ? `${pins.length} pin${pins.length === 1 ? '' : 's'} placed · Tap to add`
                  : 'Tap the image to place a pin'}
              </Text>
              <Pressable
                onPress={() => {
                  setSelected(false);
                  setPins([]);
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
            onPress={pickImage}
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
              Choose screenshot
            </Text>
            <Text style={s.small}>Gallery image · Upload to Supabase</Text>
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
      {!!error && <Text style={s.error}>{error}</Text>}
      <Text style={[s.small, { textAlign: 'center' }]}>
        The screenshot and pins are stored in Supabase.
      </Text>
    </Screen>
  );
}
