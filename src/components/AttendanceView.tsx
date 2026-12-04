import React, {useMemo, useState} from 'react';
import {
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Download,
  FileCheck2,
  RotateCcw,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {COURSE_NAME, STUDENTS} from '../data/initialData';
import {
  AttendanceStatus,
  AttendanceStorageMap,
  DayAttendanceRecord,
} from '../types/classroom';
import {
  buildClipboardReport,
  exportAttendanceCsv,
  formatVietnameseDate,
  getDayAttendance,
  normalizeVietnamese,
} from '../utils/storage';

interface AttendanceViewProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  allAttendance: AttendanceStorageMap;
  onUpdateDayAttendance: (date: string, record: DayAttendanceRecord) => void;
  onNotify: (message: string) => void;
}

type StatusFilter = 'all' | 'present' | 'late' | 'absent' | 'unmarked';

const STATUS_OPTIONS: {
  value: Exclude<AttendanceStatus, 'unmarked'>;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{className?: string}>;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    value: 'present',
    label: 'Có mặt',
    shortLabel: 'Có mặt',
    icon: Check,
    activeClass:
      'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    idleClass:
      'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800',
  },
  {
    value: 'late',
    label: 'Đi muộn',
    shortLabel: 'Đi muộn',
    icon: Clock,
    activeClass:
      'bg-amber-600 text-white border-amber-600 shadow-xs',
    idleClass:
      'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50/60 hover:text-amber-800',
  },
  {
    value: 'excused',
    label: 'Vắng có phép',
    shortLabel: 'Có phép',
    icon: FileCheck2,
    activeClass:
      'bg-sky-700 text-white border-sky-700 shadow-xs',
    idleClass:
      'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/60 hover:text-sky-800',
  },
  {
    value: 'unexcused',
    label: 'Vắng không phép',
    shortLabel: 'Không phép',
    icon: XCircle,
    activeClass:
      'bg-rose-600 text-white border-rose-600 shadow-xs',
    idleClass:
      'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50/60 hover:text-rose-800',
  },
];

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  selectedDate,
  onChangeDate,
  allAttendance,
  onUpdateDayAttendance,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const dayRecord = useMemo(
    () => getDayAttendance(allAttendance, selectedDate),
    [allAttendance, selectedDate]
  );

  const savedDates = useMemo(() => {
    return Object.keys(allAttendance)
      .filter((dateKey) => {
        const record = allAttendance[dateKey];
        return (
          record &&
          Object.values(record).some(
            (item) => item.status !== 'unmarked' || item.note.trim() !== ''
          )
        );
      })
      .sort((a, b) => b.localeCompare(a));
  }, [allAttendance]);

  const stats = useMemo(() => {
    let present = 0;
    let late = 0;
    let excused = 0;
    let unexcused = 0;
    let unmarked = 0;

    for (const student of STUDENTS) {
      const entry = dayRecord[student.studentId];
      if (!entry || entry.status === 'unmarked') unmarked++;
      else if (entry.status === 'present') present++;
      else if (entry.status === 'late') late++;
      else if (entry.status === 'excused') excused++;
      else if (entry.status === 'unexcused') unexcused++;
    }

    return {
      total: STUDENTS.length,
      present,
      late,
      excused,
      unexcused,
      absentTotal: excused + unexcused,
      unmarked,
    };
  }, [dayRecord]);

  const filteredStudents = useMemo(() => {
    const normalizedQuery = normalizeVietnamese(searchQuery);

    return STUDENTS.filter((student) => {
      const entry = dayRecord[student.studentId];
      const status = entry?.status || 'unmarked';

      if (statusFilter === 'present' && status !== 'present') return false;
      if (statusFilter === 'late' && status !== 'late') return false;
      if (
        statusFilter === 'absent' &&
        status !== 'excused' &&
        status !== 'unexcused'
      ) {
        return false;
      }
      if (statusFilter === 'unmarked' && status !== 'unmarked') return false;

      if (!normalizedQuery) return true;

      const normalizedName = normalizeVietnamese(student.fullName);
      const normalizedId = student.studentId.toLowerCase();
      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedId.includes(normalizedQuery) ||
        String(student.stt) === normalizedQuery
      );
    });
  }, [dayRecord, searchQuery, statusFilter]);

  const handleStatusChange = (
    studentId: string,
    newStatus: Exclude<AttendanceStatus, 'unmarked'>
  ) => {
    const current = dayRecord[studentId] || {status: 'unmarked', note: ''};
    const nextStatus = current.status === newStatus ? 'unmarked' : newStatus;
    const updated: DayAttendanceRecord = {
      ...dayRecord,
      [studentId]: {
        ...current,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      },
    };
    onUpdateDayAttendance(selectedDate, updated);
  };

  const handleNoteChange = (studentId: string, note: string) => {
    const current = dayRecord[studentId] || {status: 'unmarked', note: ''};
    const updated: DayAttendanceRecord = {
      ...dayRecord,
      [studentId]: {
        ...current,
        note,
        updatedAt: new Date().toISOString(),
      },
    };
    onUpdateDayAttendance(selectedDate, updated);
  };

  const handleMarkAllPresent = () => {
    const now = new Date().toISOString();
    const updated: DayAttendanceRecord = {};
    for (const student of STUDENTS) {
      const current = dayRecord[student.studentId] || {status: 'unmarked', note: ''};
      updated[student.studentId] = {
        status: 'present',
        note: current.note,
        updatedAt: now,
      };
    }
    onUpdateDayAttendance(selectedDate, updated);
    onNotify(`Đã điểm danh có mặt tất cả ${STUDENTS.length} học sinh.`);
  };

  const handleResetDay = () => {
    const updated: DayAttendanceRecord = {};
    for (const student of STUDENTS) {
      updated[student.studentId] = {status: 'unmarked', note: ''};
    }
    onUpdateDayAttendance(selectedDate, updated);
    onNotify(`Đã đặt lại danh sách ngày ${formatVietnameseDate(selectedDate)}.`);
  };

  const handleExportCsv = () => {
    exportAttendanceCsv(selectedDate, dayRecord);
    onNotify(`Đã tải xuống báo cáo điểm danh ngày ${formatVietnameseDate(selectedDate)}.`);
  };

  const handleCopyReport = async () => {
    const text = buildClipboardReport(selectedDate, dayRecord);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Đã sao chép báo cáo điểm danh vào bộ nhớ tạm.');
    } catch {
      onNotify('Không thể truy cập bộ nhớ tạm trên trình duyệt này.');
    }
  };

  const hasSavedDataForCurrentDay = stats.unmarked < STUDENTS.length;

  return (
    <section aria-labelledby="attendance-heading" className="space-y-6">
      {/* Page Title & Date Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Môn học: {COURSE_NAME} · Sĩ số {STUDENTS.length} sinh viên
          </p>
          <h1
            id="attendance-heading"
            className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
          >
            Điểm danh buổi học
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="session-date-input"
            className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus-within:ring-2 focus-within:ring-blue-600 focus-within:border-blue-600"
          >
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-slate-500 whitespace-nowrap">Ngày học:</span>
            <input
              id="session-date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onChangeDate(e.target.value);
              }}
              className="font-mono tabular-nums text-sm font-medium text-slate-900 bg-transparent focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Copy className="w-4 h-4 text-slate-500" />
            <span>Sao chép nhanh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4" />
            <span>Xuất CSV / Excel</span>
          </button>
        </div>
      </div>

      {/* Saved Session Dates Bar (if any dates saved) */}
      {savedDates.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="whitespace-nowrap">Buổi học đã lưu:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {savedDates.slice(0, 6).map((dateStr) => {
              const isCurrent = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => onChangeDate(dateStr)}
                  className={`px-2.5 py-1 rounded-md font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-slate-900 text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {formatVietnameseDate(dateStr)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Stats Strip (Single-Elevation, Hairline Dividers, Tabular Numerals) */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Tổng sĩ số</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {stats.unmarked > 0
                ? `${stats.unmarked} chưa điểm danh`
                : 'Đã điểm danh đủ'}
            </p>
          </div>
          <Users className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
        </div>

        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-700">Có mặt</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.present}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {Math.round((stats.present / stats.total) * 100)}% lớp học
            </p>
          </div>
          <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        </div>

        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-amber-700">Đi muộn</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.late}
            </p>
            <p className="mt-1 text-xs text-slate-500">Cần nhắc nhở giờ giấc</p>
          </div>
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        </div>

        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-rose-700">Vắng mặt</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.absentTotal}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {stats.excused} có phép · {stats.unexcused} không phép
            </p>
          </div>
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        </div>
      </div>

      {/* Main Attendance Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Toolbar: Search, Filter & Bulk Actions */}
        <div className="p-4 sm:px-6 sm:py-4 border-b border-slate-200 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo họ tên hoặc mã sinh viên..."
                aria-label="Tìm theo họ tên hoặc mã sinh viên"
                className="w-full min-h-[40px] pl-9 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Segmented Filter */}
            <div
              role="group"
              aria-label="Lọc theo trạng thái điểm danh"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
            >
              {(
                [
                  {id: 'all', label: 'Tất cả'},
                  {id: 'present', label: 'Có mặt'},
                  {id: 'late', label: 'Đi muộn'},
                  {id: 'absent', label: 'Vắng'},
                  {id: 'unmarked', label: 'Chưa điểm danh'},
                ] as {id: StatusFilter; label: string}[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Điểm danh tất cả có mặt</span>
            </button>

            {hasSavedDataForCurrentDay && (
              <button
                type="button"
                onClick={handleResetDay}
                title="Đặt lại trạng thái điểm danh ngày đang chọn"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* Empty Filter State */}
        {filteredStudents.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-base font-semibold text-slate-900">
              Không tìm thấy sinh viên phù hợp
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Thử thay đổi từ khóa tìm kiếm hoặc chọn bộ lọc &ldquo;Tất cả&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <>
            {/* Desktop High-Density Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 pl-6 pr-3 w-16 tabular-nums">STT</th>
                    <th className="py-3 px-3 w-36">Mã SV</th>
                    <th className="py-3 px-3 min-w-[200px]">Họ và tên</th>
                    <th className="py-3 px-3">Trạng thái điểm danh</th>
                    <th className="py-3 pl-3 pr-6 w-60">Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredStudents.map((student) => {
                    const entry = dayRecord[student.studentId] || {
                      status: 'unmarked',
                      note: '',
                    };
                    return (
                      <tr
                        key={student.studentId}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 pl-6 pr-3 font-mono tabular-nums text-slate-500 font-medium">
                          {student.stt}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-slate-700 font-medium">
                          {student.studentId}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {student.fullName}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {STATUS_OPTIONS.map((opt) => {
                              const Icon = opt.icon;
                              const isActive = entry.status === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(student.studentId, opt.value)
                                  }
                                  aria-pressed={isActive}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                    isActive ? opt.activeClass : opt.idleClass
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 pl-3 pr-6">
                          <input
                            type="text"
                            value={entry.note}
                            onChange={(e) =>
                              handleNoteChange(student.studentId, e.target.value)
                            }
                            placeholder="Thêm ghi chú..."
                            aria-label={`Ghi chú cho ${student.fullName}`}
                            className="w-full px-2.5 py-1.5 text-xs bg-transparent border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Touch-Friendly Card List */}
            <div className="md:hidden divide-y divide-slate-200">
              {filteredStudents.map((student) => {
                const entry = dayRecord[student.studentId] || {
                  status: 'unmarked',
                  note: '',
                };
                return (
                  <div key={student.studentId} className="p-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-base font-semibold text-slate-900">
                          {student.fullName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                          STT {student.stt} · {student.studentId}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {STATUS_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const isActive = entry.status === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              handleStatusChange(student.studentId, opt.value)
                            }
                            aria-pressed={isActive}
                            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                              isActive ? opt.activeClass : opt.idleClass
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={entry.note}
                      onChange={(e) =>
                        handleNoteChange(student.studentId, e.target.value)
                      }
                      placeholder="Ghi chú (lý do vắng, thời gian đến muộn...)"
                      aria-label={`Ghi chú cho ${student.fullName}`}
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Table Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            Hiển thị {filteredStudents.length} / {STUDENTS.length} sinh viên
          </span>
          <span>
            Tự động lưu trên trình duyệt theo ngày {formatVietnameseDate(selectedDate)}
          </span>
        </div>
      </div>
    </section>
  );
};
