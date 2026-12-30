import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { statuses } from '../../data/demo';
import {
  C,
  s,
  Screen,
  Header,
  Button,
  Chip,
  IssueCard,
  Empty,
  Icon,
} from '../../components/UI';

export default function ProjectIssues() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user, projects, issues, loading } = useApp();
  const [filter, setFilter] = useState('All');

  const project = projects.find(item => item.id === id);
  const projectIssues = issues.filter(issue => issue.projectId === id);
  const filteredIssues =
    filter === 'All'
      ? projectIssues
      : projectIssues.filter(issue => issue.status === filter);

  if (loading) {
    return (
      <Screen header={<Header title="Project" onBack={() => router.back()} />}>
        <Empty title="Loading project" description="Loading project data..." />
      </Screen>
    );
  }

  if (!project) {
    return (
      <Screen header={<Header title="Project" onBack={() => router.back()} />}>
        <Empty
          title="Project not found"
          description="Return to your projects."
        />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="Project issues" onBack={() => router.back()} />}
    >
      <View style={s.card}>
        <View style={s.row}>
          <View
            style={[
              s.iconBox,
              { backgroundColor: project.color, width: 50, height: 50 },
            ]}
          >
            <Text style={{ color: 'white', fontSize: 20, fontWeight: '800' }}>
              {project.initials}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>{project.name}</Text>
            <Text style={s.small}>{project.url}</Text>
          </View>
        </View>
        <View style={s.divider} />
        {user?.role === 'Developer' && (
          <View style={s.between}>
            <View style={s.row}>
              <Icon name="key-outline" size={18} />
              <Text style={s.small}>Join code</Text>
              <Text style={{ fontWeight: '800', color: C.dark }}>
                {project.code}
              </Text>
            </View>
          </View>
        )}
      </View>

      <View style={s.row}>
        {statuses.map((status, index) => (
          <View
            key={status}
            style={[s.card, { flex: 1, padding: 11, gap: 5 }]}
          >
            <Text
              style={{
                fontSize: 23,
                fontWeight: '800',
                color: [C.red, C.primary, C.green][index],
              }}
            >
              {
                projectIssues.filter(issue => issue.status === status).length
              }
            </Text>
            <Text style={s.small}>{status}</Text>
          </View>
        ))}
      </View>

      {user?.role === 'Client' && (
        <Button
          title="New report"
          icon="add-circle-outline"
          onPress={() =>
            router.push({
              pathname: '/report/[id]',
              params: { id: project.id },
            })
          }
        />
      )}

      <View style={s.between}>
        <Text style={s.h2}>Issues</Text>
        <Text style={s.small}>{filteredIssues.length} shown</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 7 }}
      >
        {['All', ...statuses].map(status => (
          <Chip
            key={status}
            label={status}
            active={status === filter}
            onPress={() => setFilter(status)}
          />
        ))}
      </ScrollView>

      {filteredIssues.length === 0 ? (
        <Empty
          title="No issues here"
          description="Reports will appear here when available."
          icon="checkmark-circle-outline"
        />
      ) : (
        filteredIssues.map(issue => (
          <IssueCard
            key={issue.id}
            issue={issue}
            onPress={() =>
              router.push({
                pathname: '/issue/[id]',
                params: { id: issue.id },
              })
            }
          />
        ))
      )}
    </Screen>
  );
}
