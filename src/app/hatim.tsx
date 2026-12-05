import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { type HatimGroup, useAppState } from '@/context/AppStateContext';

const JUZ_NUMBERS = Array.from({ length: 30 }, (_, i) => i + 1);

export default function HatimScreen() {
  const {
    palette,
    settings,
    toggleCompletedJuz,
    createHatimGroup,
    toggleGroupJuz,
    deleteHatimGroup,
  } = useAppState();

  const [tab, setTab] = useState<'personal' | 'group'>('personal');
  const [createOpen, setCreateOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [readerName, setReaderName] = useState('Ben');

  const progressPct = Math.round((settings.completedJuz.length / 30) * 100);

  const shareGroup = (group: HatimGroup) => {
    const takenCount = Object.keys(group.juzAssignments).length;
    const doneCount = Object.values(group.juzAssignments).filter((v) => v.completed).length;
    const lines = [
      `📖 ${group.name} (Ortak Hatim)`,
      `Davet Kodu: ${group.inviteCode}`,
      `Durum: ${doneCount}/30 Cüz Tamamlandı • ${takenCount}/30 Alındı`,
      '',
      'Nur Kur’an uygulamasıyla cüz seçip ortak hatme katılabilirsiniz.',
    ].join('\n');
    Share.share({ message: lines }).catch(() => {});
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.scroll}
    >
      {/* Segmented switch */}
      <View style={[styles.tabs, { backgroundColor: palette.surfaceSoft }]}>
        <Pressable
          onPress={() => setTab('personal')}
          style={[styles.tabBtn, tab === 'personal' && { backgroundColor: palette.surface }]}
        >
          <Text
            style={{
              color: tab === 'personal' ? palette.primary : palette.textSecondary,
              fontWeight: '700',
              fontSize: 13.5,
            }}
          >
            Kişisel Hatim ({settings.completedJuz.length}/30)
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('group')}
          style={[styles.tabBtn, tab === 'group' && { backgroundColor: palette.surface }]}
        >
          <Text
            style={{
              color: tab === 'group' ? palette.primary : palette.textSecondary,
              fontWeight: '700',
              fontSize: 13.5,
            }}
          >
            Ortak Hatim ({settings.hatimGroups.length})
          </Text>
        </Pressable>
      </View>

      {tab === 'personal' ? (
        <>
          <LinearGradient colors={palette.heroGradient} style={styles.heroCard}>
            <Text style={styles.heroKicker}>HATİM İLERLEMESİ</Text>
            <Text style={styles.heroPct}>%{progressPct}</Text>
            <Text style={styles.heroSub}>
              {settings.completedJuz.length} / 30 Cüz tamamlandı • Okuduğun cüzlere dokunarak işaretle
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
          </LinearGradient>

          <View style={styles.juzGrid}>
            {JUZ_NUMBERS.map((j) => {
              const done = settings.completedJuz.includes(j);
              return (
                <Pressable
                  key={j}
                  onPress={() => toggleCompletedJuz(j)}
                  style={[
                    styles.juzCell,
                    {
                      backgroundColor: done ? palette.primary : palette.surface,
                      borderColor: done ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.juzNum,
                      { color: done ? palette.onPrimary : palette.text },
                    ]}
                  >
                    {j}. Cüz
                  </Text>
                  <Ionicons
                    name={done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={16}
                    color={done ? '#E4BE6B' : palette.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <View
            style={[
              styles.groupHeaderCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.groupIntroTitle, { color: palette.text }]}>
              Aile & Arkadaşlarla Ortak Hatim
            </Text>
            <Text style={[styles.groupIntroSub, { color: palette.textSecondary }]}>
              30 cüzü bölüşün, kimin hangi cüzü okuduğunu takip edin ve tek tıkla WhatsApp’tan paylaşın.
            </Text>

            <TextInput
              value={readerName}
              onChangeText={setReaderName}
              placeholder="Cüz alırken görünecek adınız (örn. Ahmet)"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.nameInput,
                { backgroundColor: palette.bg, borderColor: palette.border, color: palette.text },
              ]}
            />

            <Pressable
              onPress={() => setCreateOpen(true)}
              style={[styles.createBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="add-circle-outline" size={18} color={palette.onPrimary} />
              <Text style={{ color: palette.onPrimary, fontWeight: '800', fontSize: 14 }}>
                Yeni Ortak Hatim Grubu Oluştur
              </Text>
            </Pressable>
          </View>

          {settings.hatimGroups.map((group) => {
            const doneCount = Object.values(group.juzAssignments).filter((x) => x.completed).length;
            return (
              <View
                key={group.id}
                style={[
                  styles.groupCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.groupName, { color: palette.text }]}>{group.name}</Text>
                    <Text style={[styles.groupMeta, { color: palette.textSecondary }]}>
                      Kod: {group.inviteCode} • {doneCount}/30 tamamlandı
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <Pressable onPress={() => shareGroup(group)} hitSlop={8}>
                      <Ionicons name="share-outline" size={20} color={palette.primary} />
                    </Pressable>
                    <Pressable onPress={() => deleteHatimGroup(group.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={19} color={palette.danger} />
                    </Pressable>
                  </View>
                </View>

                <Text style={[styles.hintText, { color: palette.textMuted }]}>
                  1. dokunuş: Cüzü al • 2. dokunuş: Tamamlandı • 3. dokunuş: Bırak
                </Text>

                <View style={styles.miniGrid}>
                  {JUZ_NUMBERS.map((j) => {
                    const entry = group.juzAssignments[j];
                    const bg = entry?.completed
                      ? palette.primary
                      : entry
                        ? palette.goldSoft
                        : palette.bg;
                    const fg = entry?.completed
                      ? palette.onPrimary
                      : entry
                        ? palette.primary
                        : palette.textSecondary;
                    return (
                      <Pressable
                        key={j}
                        onPress={() => toggleGroupJuz(group.id, j, readerName)}
                        style={[
                          styles.miniCell,
                          { backgroundColor: bg, borderColor: palette.border },
                        ]}
                      >
                        <Text style={{ color: fg, fontSize: 12, fontWeight: '800' }}>{j}</Text>
                        {entry ? (
                          <Text
                            style={{ color: fg, fontSize: 9, fontWeight: '600' }}
                            numberOfLines={1}
                          >
                            {entry.completed ? '✓' : entry.reader}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </>
      )}

      {/* Create Group Modal */}
      <Modal
        visible={createOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialog, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <Text style={[styles.dialogTitle, { color: palette.text }]}>
              Ortak Hatim Oluştur
            </Text>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Örn: Ailemizle Ramazan Hatmi"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.nameInput,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => setCreateOpen(false)}
                style={[styles.dialogBtn, { backgroundColor: palette.surfaceSoft }]}
              >
                <Text style={{ color: palette.text, fontWeight: '700' }}>İptal</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  createHatimGroup(groupName || 'Ortak Hatim');
                  setGroupName('');
                  setCreateOpen(false);
                }}
                style={[styles.dialogBtn, { backgroundColor: palette.primary }]}
              >
                <Text style={{ color: palette.onPrimary, fontWeight: '700' }}>Oluştur</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 60, gap: 14 },
  tabs: {
    padding: 4,
    borderRadius: 14,
    flexDirection: 'row',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    gap: 8,
  },
  heroKicker: { color: '#E4BE6B', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  heroPct: { color: '#FAF6EE', fontSize: 38, fontWeight: '800' },
  heroSub: { color: '#C7DDD4', fontSize: 12.5 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#E4BE6B',
    borderRadius: 4,
  },
  juzGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  juzCell: {
    width: '31.3%',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  juzNum: { fontSize: 13, fontWeight: '700' },
  groupHeaderCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  groupIntroTitle: { fontSize: 17, fontWeight: '800' },
  groupIntroSub: { fontSize: 13, lineHeight: 19 },
  nameInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  groupCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupName: { fontSize: 16, fontWeight: '800' },
  groupMeta: { fontSize: 12, marginTop: 2 },
  hintText: { fontSize: 11 },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniCell: {
    width: '15%',
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: '800' },
  dialogBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
});
