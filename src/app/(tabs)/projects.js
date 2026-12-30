import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { C, s, Screen, Icon, Button, Field, Empty } from '../../components/UI';

export default function Projects() {
  const router = useRouter();
  const { user, projects, issues, createProject, joinProject } = useApp();
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const query = search.trim().toLowerCase();
  const visible = projects.filter(project =>
    `${project.name} ${project.url}`.toLowerCase().includes(query),
  );

  const isDeveloper = user?.role === 'Developer';
  const total = issues.filter(issue =>
    projects.some(project => project.id === issue.projectId),
  );

  function openDialog() {
    setName('');
    setUrl('');
    setCode('');
    setError('');
    setDialog(true);
  }

  async function submit() {
    setError('');
    try {
      if (isDeveloper) {
        if (!name.trim() || !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(url.trim())) {
          setError('Enter a project name and a full http(s) website URL.');
          return;
        }
        await createProject(name.trim(), url.trim());
      } else if (!(await joinProject(code))) {
        setError('Code not found.');
        return;
      }
      setSearch('');
      setDialog(false);
    } catch (nextError) {
      setError(nextError.message || 'Unable to continue.');
    }
  }

  return (
    <Screen tab>
      <View style={s.between}>
        <View style={s.row}>
          <View
            style={[
              s.iconBox,
              { backgroundColor: C.primary, width: 36, height: 36, borderRadius: 10 },
            ]}
          >
            <Icon name="scan-outline" color="white" size={22} />
          </View>
          <Text style={{ color: C.dark, fontWeight: '800', fontSize: 19 }}>
            PixelProof
          </Text>
        </View>
        <View style={[s.badge, { backgroundColor: C.soft }]}>
          <Text style={{ fontSize: 11, color: C.primary, fontWeight: '700' }}>
            {user?.role}
          </Text>
        </View>
      </View>

      <View>
        <Text style={s.subtitle}>YOUR WORKSPACE</Text>
        <Text style={s.title}>My projects</Text>
        <Text style={s.subtitle}>Review websites and track feedback.</Text>
      </View>

      <View style={s.hero}>
        <Text style={{ fontSize: 12, color: '#BCB8F8', fontWeight: '700', letterSpacing: 1 }}>
          WORKSPACE OVERVIEW
        </Text>
        <View style={[s.row, { gap: 22 }]}>
          {[
            [projects.length, 'Projects'],
            [total.filter(issue => issue.status !== 'Resolved').length, 'Active'],
            [total.filter(issue => issue.status === 'Resolved').length, 'Resolved'],
          ].map(([count, label]) => (
            <View key={label} style={{ flex: 1 }}>
              <Text style={{ fontSize: 27, fontWeight: '800', color: 'white' }}>
                {count}
              </Text>
              <Text style={{ fontSize: 12, color: '#CACAE2' }}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <Button
        title={isDeveloper ? 'Create project' : 'Join a project'}
        icon={isDeveloper ? 'add-circle-outline' : 'enter-outline'}
        onPress={openDialog}
      />
      <Field
        placeholder="Search projects..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={s.between}>
        <Text style={s.h2}>All projects</Text>
        <Text style={s.small}>{visible.length} projects</Text>
      </View>

      {visible.length === 0 ? (
        <Empty
          title="No projects found"
          description="Try another search or create/join a project."
        />
      ) : (
        visible.map(project => {
          const projectIssues = issues.filter(
            issue => issue.projectId === project.id,
          );
          const resolved = projectIssues.filter(
            issue => issue.status === 'Resolved',
          ).length;
          const progress = projectIssues.length
            ? Math.round((resolved / projectIssues.length) * 100)
            : 0;

          return (
            <Pressable
              key={project.id}
              onPress={() =>
                router.push({
                  pathname: '/project/[id]',
                  params: { id: project.id },
                })
              }
              style={s.card}
            >
              <View style={s.row}>
                <View style={[s.iconBox, { backgroundColor: project.color }]}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: 'white' }}>
                    {project.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: C.dark }}>
                    {project.name}
                  </Text>
                  <Text style={s.small} numberOfLines={1}>
                    {project.url.replace(/^https?:\/\//, '')}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} />
              </View>
              <Text style={s.small}>{project.description}</Text>
              <View style={s.between}>
                <Text style={s.small}>
                  {projectIssues.length} issues · {resolved} resolved
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: C.primary }}>
                  {progress}%
                </Text>
              </View>
              <View
                style={{
                  height: 5,
                  backgroundColor: '#E8EAF1',
                  borderRadius: 5,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: `${progress}%`,
                    height: 5,
                    backgroundColor: C.primary,
                  }}
                />
              </View>
            </Pressable>
          );
        })
      )}

      <Modal
        visible={dialog}
        transparent
        animationType="slide"
        onRequestClose={() => setDialog(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.overlay}>
            <View style={styles.sheet}>
              <View style={s.between}>
                <Text style={s.h2}>
                  {isDeveloper ? 'Create a project' : 'Join a project'}
                </Text>
                <Pressable
                  onPress={() => setDialog(false)}
                  accessibilityLabel="Close dialog"
                >
                  <Icon name="close" size={26} />
                </Pressable>
              </View>
              <Text style={s.subtitle}>
                {isDeveloper
                  ? 'Set up a new website review workspace.'
                  : 'Enter a code shared by your developer.'}
              </Text>
              {isDeveloper ? (
                <>
                  <Field
                    label="Project name"
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Studio North"
                  />
                  <Field
                    label="Website URL"
                    value={url}
                    onChangeText={setUrl}
                    autoCapitalize="none"
                    keyboardType="url"
                    placeholder="https://example.com"
                  />
                </>
              ) : (
                <Field
                  label="Join code"
                  value={code}
                  onChangeText={setCode}
                  autoCapitalize="characters"
                  placeholder="ORBIT24"
                />
              )}
              {!!error && <Text style={s.error}>{error}</Text>}
              <Button
                title={isDeveloper ? 'Create project' : 'Join project'}
                onPress={submit}
              />
              <Button
                secondary
                title="Cancel"
                onPress={() => setDialog(false)}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#17203388',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 16,
  },
});
