import { useRouter } from 'expo-router'
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { useMarkAllNoticesRead, useMarkNoticeRead, useNotices } from '../../api/queries'
import type { Notice } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { HeroHeader } from '../../components/HeroHeader'
import { Card, Empty, ErrorState, Icon, Loading, T, useStyles } from '../../components/ui'
import { useT } from '../../i18n'
import { formatTime } from '../../lib/format'
import { groupNotices, noticeIcon, noticeTone } from '../../lib/notices'
import { makeStyles, useColors } from '../../lib/theme'
import { font, radius, space } from '../../theme'

/** The in-app inbox: what happened to the customer's bookings, grouped by day, unread first in weight and a dot. */
export default function NoticesScreen() {
  const { t, locale } = useT()
  const styles = useStyles()
  const c = useColors()
  const router = useRouter()
  const { timezone } = useSession()
  const notices = useNotices()
  const markRead = useMarkNoticeRead()
  const markAll = useMarkAllNoticesRead()
  const unread = notices.data?.meta.unread ?? 0

  function open(notice: Notice) {
    if (!notice.read_at) markRead.mutate(notice.id)
    if (notice.booking_id) router.push(`/bookings/${notice.booking_id}`)
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: space.xxl, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={notices.isRefetching}
            onRefresh={() => void notices.refetch()}
            tintColor={c.white}
            progressBackgroundColor={c.primary}
          />
        }
      >
        <HeroHeader
          eyebrow={unread > 0 ? t('notices.unreadCount', { count: unread }) : t('notices.allRead')}
          title={t('notices.title')}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('notices.settings')}
              onPress={() => router.push('/settings')}
              hitSlop={6}
              style={heroButton.button}
            >
              <Icon name="sliders" size={20} color={c.white} />
            </Pressable>
          }
        />

        <View style={{ paddingHorizontal: space.xl, flex: 1 }}>
          {notices.isPending ? (
            <Loading />
          ) : notices.isError ? (
            <ErrorState error={notices.error} onRetry={() => void notices.refetch()} />
          ) : notices.data.data.length === 0 ? (
            <Empty icon="bell" message={t('notices.empty')} />
          ) : (
            <>
              {unread > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => markAll.mutate()}
                  disabled={markAll.isPending}
                  hitSlop={8}
                  style={{ alignSelf: 'flex-end', marginTop: space.lg, minHeight: 32, justifyContent: 'center' }}
                >
                  <T variant="label" style={{ color: c.primary }}>
                    {t('notices.readAll')}
                  </T>
                </Pressable>
              ) : null}
              {groupNotices(notices.data.data, timezone, locale).map((group) => (
                <View key={group.day} style={{ marginTop: space.lg }}>
                  <T variant="overline" style={{ color: c.muted, marginBottom: space.sm }}>
                    {group.label === 'today' ? t('notices.today') : group.label === 'yesterday' ? t('notices.yesterday') : group.label}
                  </T>
                  <Card style={{ paddingVertical: space.xs }}>
                    {group.items.map((notice, index) => (
                      <NoticeRow key={notice.id} notice={notice} timezone={timezone} divider={index > 0} onPress={() => open(notice)} />
                    ))}
                  </Card>
                </View>
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const heroButton = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})

function NoticeRow({ notice, timezone, divider, onPress }: { notice: Notice; timezone: string; divider: boolean; onPress: () => void }) {
  const { t } = useT()
  const c = useColors()
  const local = useLocal()
  const tone = noticeTone(notice.kind)
  const unread = !notice.read_at
  const [bg, fg] = tone === 'danger' ? [c.dangerSoft, c.danger] : tone === 'accent' ? [c.accentSoft, c.accentText] : [c.primarySoft, c.primary]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? `${t('notices.unread')}. ` : ''}${notice.title}. ${notice.body}`}
      onPress={onPress}
      style={({ pressed }) => [local.row, divider && local.divider, pressed && { opacity: 0.7 }]}
    >
      <View style={[local.icon, { backgroundColor: bg }]}>
        <Icon name={noticeIcon[notice.kind]} size={18} color={fg} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <T variant="label" style={[{ flex: 1 }, unread && { fontFamily: font.bold }]} numberOfLines={1}>
            {notice.title}
          </T>
          <T variant="small" style={{ fontSize: 12 }}>
            {formatTime(notice.created_at, timezone)}
          </T>
        </View>
        <T variant="small" style={{ marginTop: 2, color: unread ? c.ink : c.muted }} numberOfLines={3}>
          {notice.body}
        </T>
      </View>
      {unread ? <View style={local.dot} accessibilityElementsHidden /> : <View style={{ width: 8 }} />}
    </Pressable>
  )
}

const useLocal = makeStyles((c) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.md, minHeight: 64 },
    divider: { borderTopWidth: 1, borderTopColor: c.border },
    icon: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent, marginTop: 6 },
  }),
)
