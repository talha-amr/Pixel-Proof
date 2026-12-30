import React, { useEffect, useState } from 'react';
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
  Button,
  Screenshot,
  Empty,
  Icon,
} from '../../components/UI';

export default function IssueDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const {
    user,
    projects,
    issues,
    loading,
    updateIssue,
    getSignedImageUrl,
  } = useApp();
  const [imageUrl, setImageUrl] = useState('');
  const [imageError, setImageError] = useState('');
  const [updateError, setUpdateError] = useState('');
  const issue = issues.find(
    item => item.id === id && projects.some(project => project.id === item.projectId),
  );
  const isDeveloper = user?.role === 'Developer';

  async function changeStatus(status) {
    setUpdateError('');
    try {
      await updateIssue(issue.id, { status });
    } catch (nextError) {
      setUpdateError(nextError.message || 'Unable to update issue.');
    }
  }

  useEffect(() => {
    if (!issue?.image_path) return;
    setImageError('');
    getSignedImageUrl(issue.image_path)
      .then(setImageUrl)
      .catch(nextError => {
        setImageUrl('');
        setImageError(nextError.message || 'Unable to load screenshot.');
      });
  }, [issue?.image_path]);

  if (loading) {
    return (
      <Screen
        header={
          <Header title="Issue details" onBack={() => router.back()} />
        }
      >
        <Empty title="Loading issue" description="Loading project data..." />
      </Screen>
    );
  }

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
        <Screenshot
          pins={issue.pins || []}
          source={imageUrl ? { uri: imageUrl } : null}
        />
        <Text style={s.small}>
          {issue.pins?.length || 0} pin
          {issue.pins?.length === 1 ? '' : 's'} · Reported problem areas
        </Text>
        {!!imageError && <Text style={s.error}>{imageError}</Text>}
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
          [
            'Reported by',
            issue.reporter === user?.id ? user.name : 'Project client',
          ],
          ['Date', issue.date],
          ['Assigned to', 'Project developer'],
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

      {isDeveloper ? (
        <View style={s.card}>
          <Text style={s.h2}>Manage issue</Text>
          <Text style={s.label}>Change status</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {statuses.map(status => (
              <Chip
                key={status}
                label={status}
                active={issue.status === status}
                onPress={() => changeStatus(status)}
              />
            ))}
          </View>
          {issue.status === 'Resolved' && (
            <Button
              secondary
              title="Reopen issue"
              icon="refresh-outline"
              onPress={() => changeStatus('Open')}
            />
          )}
          <Text style={s.label}>Assignment</Text>
          <Text style={s.bodyText}>Automatically assigned to the project developer.</Text>
          <Text style={s.small}>
            Status changes update automatically for connected members.
          </Text>
          {!!updateError && <Text style={s.error}>{updateError}</Text>}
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
