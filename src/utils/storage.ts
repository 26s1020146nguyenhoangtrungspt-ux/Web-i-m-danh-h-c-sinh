import {INITIAL_RESOURCES, STUDENTS} from '../data/initialData';
import {
  AttendanceStatus,
  AttendanceStorageMap,
  DayAttendanceRecord,
  LearningResource,
} from '../types/classroom';

const ATTENDANCE_STORAGE_KEY = 'ai_class_attendance_v1';
const RESOURCES_STORAGE_KEY = 'ai_class_resources_v1';

export const STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: 'Có mặt',
  late: 'Đi muộn',
  excused: 'Vắng có phép',
  unexcused: 'Vắng không phép',
  unmarked: 'Chưa điểm danh',
};

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatVietnameseDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function normalizeVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function loadAllAttendance(): AttendanceStorageMap {
  try {
    const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as AttendanceStorageMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveAllAttendance(data: AttendanceStorageMap): void {
  try {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getDayAttendance(
  allAttendance: AttendanceStorageMap,
  dateStr: string
): DayAttendanceRecord {
  const existing = allAttendance[dateStr] || {};
  const result: DayAttendanceRecord = {};
  for (const student of STUDENTS) {
    result[student.studentId] = existing[student.studentId] || {
      status: 'unmarked',
      note: '',
    };
  }
  return result;
}

export function loadResources(): LearningResource[] {
  try {
    const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
    if (!raw) return INITIAL_RESOURCES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as LearningResource[];
    }
    return INITIAL_RESOURCES;
  } catch {
    return INITIAL_RESOURCES;
  }
}

export function saveResources(resources: LearningResource[]): void {
  try {
    localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function sanitizeExternalUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportAttendanceCsv(
  dateStr: string,
  dayRecord: DayAttendanceRecord
): void {
  const headers = ['STT', 'Mã SV', 'Họ và tên', 'Trạng thái', 'Ghi chú', 'Ngày học'];
  const rows = STUDENTS.map((student) => {
    const entry = dayRecord[student.studentId] || {status: 'unmarked', note: ''};
    return [
      String(student.stt),
      student.studentId,
      student.fullName,
      STATUS_LABELS[entry.status],
      entry.note || '',
      formatVietnameseDate(dateStr),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `diem-danh-${dateStr}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildClipboardReport(
  dateStr: string,
  dayRecord: DayAttendanceRecord
): string {
  const formattedDate = formatVietnameseDate(dateStr);
  let presentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;
  let unexcusedCount = 0;
  let unmarkedCount = 0;

  const lines = STUDENTS.map((student) => {
    const entry = dayRecord[student.studentId] || {status: 'unmarked', note: ''};
    if (entry.status === 'present') presentCount++;
    else if (entry.status === 'late') lateCount++;
    else if (entry.status === 'excused') excusedCount++;
    else if (entry.status === 'unexcused') unexcusedCount++;
    else unmarkedCount++;

    const noteSuffix = entry.note?.trim() ? ` (${entry.note.trim()})` : '';
    return `${student.stt}. ${student.studentId} - ${student.fullName}: ${STATUS_LABELS[entry.status]}${noteSuffix}`;
  });

  const summary = [
    `BÁO CÁO ĐIỂM DANH LỚP HỌC — Ngày ${formattedDate}`,
    `Môn: Nhập môn Công nghệ số, trí tuệ nhân tạo`,
    `Tổng sĩ số: ${STUDENTS.length} | Có mặt: ${presentCount} | Đi muộn: ${lateCount} | Vắng có phép: ${excusedCount} | Vắng không phép: ${unexcusedCount}${unmarkedCount > 0 ? ` | Chưa điểm danh: ${unmarkedCount}` : ''}`,
    `---`,
    ...lines,
  ];

  return summary.join('\n');
}

export function downloadResourceSummary(resource: LearningResource): void {
  const textContent = [
    `MÔN HỌC: Nhập môn Công nghệ số, trí tuệ nhân tạo`,
    `TÀI LIỆU: ${resource.title}`,
    `CHỦ ĐỀ: ${resource.topic}`,
    `LOẠI: ${resource.type}`,
    `CẬP NHẬT: ${formatVietnameseDate(resource.updatedAt)}`,
    resource.url ? `LIÊN KẾT: ${resource.url}` : '',
    '',
    `TÓM TẮT:`,
    resource.summary,
    '',
    `NỘI DUNG CHI TIẾT:`,
    resource.content,
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  const blob = new Blob([textContent], {type: 'text/plain;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const slug = normalizeVietnamese(resource.title)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  link.download = `${slug || 'tai-lieu'}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
