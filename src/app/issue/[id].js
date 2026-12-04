import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { statuses } from '../../data/demo';
import {
  C,
  s,
  Screen,
  Header,
  Chip,
  Badge,
  Screenshot,
  Empty,
  Icon,
} from '../../components/UI';

export default function IssueDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, projects, issues, updateIssue } = useApp();
  const issue = issues.find(
    item => item.id === id && projects.some(project => project.id === item.projectId),
  );
  const isAdmin = user?.role === 'Admin' || user?.role === 'Developer';

  if (!issue) {
    return (
      <Screen
        header={
          <Header title="Issue details" onBack={() => router.back()} />
        }
      >
        <Empty
          title="Issue not found"
          description="Return to the project."
        />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="Issue details" onBack={() => router.back()} />}
    >
      <View style={{ gap: 9 }}>
        <Text style={{ color: C.primary, fontWeight: '700', fontSize: 13 }}>
          {issue.id}
        </Text>
        <Text style={s.title}>{issue.title}</Text>
        <View style={s.row}>
          <Badge value={issue.status} />
          <Badge value={issue.severity} />
        </View>
      </View>

      <View style={s.card}>
        <View style={s.between}>
          <Text style={s.h2}>Screenshot</Text>
          <Icon name="location-outline" color={C.primary} />
        </View>
        <Screenshot pin={issue.pin} />
        <Text style={s.small}>Pin 1 · Reported problem area</Text>
      </View>

      <View style={s.card}>
        <Text style={s.h2}>Description</Text>
        <Text style={s.bodyText}>{issue.description}</Text>
        <View style={s.divider} />
        <Text style={s.h2}>Expected result</Text>
        <Text style={s.bodyText}>{issue.expected}</Text>
      </View>

      <View style={s.card}>
        <Text style={s.h2}>Issue information</Text>
        {[
          ['Reported by', issue.reporter],
          ['Date', issue.date],
          ['Assigned to', issue.assignee],
        ].map(([label, value]) => (
          <View key={label} style={s.between}>
            <Text style={s.subtitle}>{label}</Text>
            <Text
              style={[
                s.bodyText,
                {
                  fontWeight: '600',
                  textTransform: label === 'Reported by' ? 'capitalize' : 'none',
                },
              ]}
            >
              {value}
            </Text>
          </View>
        ))}
      </View>

      {isAdmin ? (
        <View style={s.card}>
          <Text style={s.h2}>Manage issue</Text>
          <Text style={s.label}>Change status</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {statuses.map(status => (
              <Chip
                key={status}
                label={status}
                active={issue.status === status}
                onPress={() => updateIssue(issue.id, { status })}
              />
            ))}
          </View>
          <Text style={s.label}>Assign developer</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {['Unassigned', 'Jordan Lee'].map(assignee => (
              <Chip
                key={assignee}
                label={assignee}
                active={issue.assignee === assignee}
                onPress={() => updateIssue(issue.id, { assignee })}
              />
            ))}
          </View>
          <Text style={s.small}>
            Changes update the local project list immediately.
          </Text>
        </View>
      ) : (
        <View style={[s.card, s.row]}>
          <Icon name="lock-closed-outline" color={C.primary} />
          <Text style={[s.small, { flex: 1 }]}>
            Only developers can change the status or assignment.
          </Text>
        </View>
      )}
    </Screen>
  );
}
