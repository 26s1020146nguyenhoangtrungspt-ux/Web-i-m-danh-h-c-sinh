export type AttendanceStatus =
  | 'present'
  | 'excused'
  | 'unexcused'
  | 'late'
  | 'unmarked';

export interface Student {
  stt: number;
  studentId: string;
  fullName: string;
}

export interface StudentAttendanceEntry {
  status: AttendanceStatus;
  note: string;
  updatedAt?: string;
}

export type DayAttendanceRecord = Record<string, StudentAttendanceEntry>;

export type AttendanceStorageMap = Record<string, DayAttendanceRecord>;

export type ResourceTopic =
  | 'Tổng quan chuyển đổi số & công nghệ số'
  | 'Dữ liệu và hạ tầng số'
  | 'Cơ sở về Trí tuệ nhân tạo & Machine Learning'
  | 'Ứng dụng AI tạo sinh'
  | 'Đạo đức và an toàn trong sử dụng AI';

export type ResourceType =
  | 'Slide bài giảng'
  | 'Giáo trình / Đọc thêm'
  | 'Bài tập / Lab'
  | 'Liên kết tham khảo';

export interface LearningResource {
  id: string;
  title: string;
  topic: ResourceTopic;
  type: ResourceType;
  summary: string;
  content: string;
  url?: string;
  updatedAt: string;
  durationOrPages?: string;
}
