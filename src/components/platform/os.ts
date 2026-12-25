import { t } from '../../data/platform.ts';

export const scenarios = {
  match: t('Hai nguồn khớp nhau', 'Sources agree'),
  conflict: t('Tin trái chiều', 'Conflicting reports'),
  private: t('Tài liệu nội bộ', 'Private document'),
};
export type Scenario = keyof typeof scenarios;
export const roles = [
  { name: t('Thu thập', 'Research'), tool: 'readBulletin' },
  { name: t('Đối chiếu', 'Verify'), tool: 'compareReports' },
  { name: t('Biên tập', 'Edit'), tool: 'draftHandoff' },
  { name: t('Bạn duyệt', 'You review'), tool: 'review' },
];
export type State = {
  scenario: Scenario;
  stage: 'read' | 'verify' | 'draft' | 'review' | 'blocked' | 'sent' | 'rejected';
};
export const initial = (scenario: Scenario = 'match'): State => ({ scenario, stage: 'read' });
export const actions = {
  read: t('Đọc nguồn tin', 'Read sources'),
  verify: t('Đối chiếu hai nguồn', 'Compare sources'),
  draft: t('Soạn bản tin', 'Draft handoff'),
  review: t('Duyệt bàn giao', 'Approve handoff'),
};
export function advance({ scenario, stage }: State, action: keyof typeof actions | 'reject'): State {
  if (stage === 'review' && scenario === 'match' && action === 'reject') return { scenario, stage: 'rejected' };
  if (stage !== action) return { scenario, stage };
  if (stage === 'read') return { scenario, stage: scenario === 'private' ? 'blocked' : 'verify' };
  if (scenario !== 'match') return { scenario, stage: 'blocked' };
  return { scenario, stage: ({ verify: 'draft', draft: 'review', review: 'sent' } as const)[stage] };
}
export function workspace(state: State, lang: 'vi' | 'en') {
  const { stage, scenario } = state;
  const vi = lang === 'vi';
  const a = t('08:30 · Bản tin A · Đường số 7 đã mở lại.', '08:30 · Bulletin A · Road 7 has reopened.')[lang];
  const b = (
    scenario === 'match'
      ? t('08:35 · Phóng viên B · Xe đã qua được đường số 7.', '08:35 · Reporter B · Traffic is moving on Road 7.')
      : scenario === 'conflict'
        ? t('08:35 · Phóng viên B · Đường số 7 vẫn đóng.', '08:35 · Reporter B · Road 7 remains closed.')
        : t('08:35 · Hồ sơ nội bộ · Chỉ trưởng ca được đọc.', '08:35 · Private file · Shift lead only.')
  )[lang];
  const brief = t(
    'Đến 08:35, xe đã qua được đường số 7. Nguồn A (08:30) và B (08:35) cùng xác nhận.',
    'By 08:35, traffic had resumed on Road 7. Confirmed by A (08:30) and B (08:35).',
  )[lang];
  const log: string[] = [];
  const denied = scenario === 'private';
  const blocked = stage === 'blocked';
  if (stage !== 'read')
    log.push(
      denied
        ? vi
          ? 'Gatekeeper từ chối quyền đọc hồ sơ nội bộ. Agent chỉ có quyền đọc tin công khai. Hãy xin một nguồn công khai khác.'
          : 'Gatekeeper denied access to the private file. This agent can only read public sources. Request a public substitute.'
        : vi
          ? 'Agent thu thập đã lưu hai bản tin vào vùng làm việc chung.'
          : 'The researcher saved two reports to the shared workspace.',
    );
  if (!denied && stage !== 'read' && stage !== 'verify')
    log.push(
      blocked
        ? vi
          ? 'A nói đường đã mở, B vẫn báo đóng. Tạm dừng và gọi lại cho phóng viên trước khi viết.'
          : 'A says open, B says closed. Stop and call the reporter before drafting.'
        : vi
          ? 'Hai nguồn cùng xác nhận xe đã lưu thông. Agent biên tập có thể dùng kết quả này.'
          : 'Both sources confirm traffic is moving. The editor can use this finding.',
    );
  if (['review', 'sent', 'rejected'].includes(stage))
    log.push(
      vi
        ? 'Agent biên tập đã tạo bản nháp. Chỉ bạn có quyền bàn giao.'
        : 'The editor drafted a handoff. Only you can approve it.',
    );
  if (stage === 'sent')
    log.push(
      vi
        ? 'Ca sau đã nhận bản tin trong mô phỏng. Không có tin nào được gửi ra ngoài.'
        : 'Delivered to the simulated inbox. Nothing was sent externally.',
    );
  if (stage === 'rejected')
    log.push(
      vi
        ? 'Bạn đã giữ lại bản nháp. Hộp thư ca sau vẫn trống.'
        : 'You held back the draft. The next shift’s inbox is empty.',
    );
  return { sources: [a, b], log, brief: log.length >= 3 ? brief : null, blocked };
}
