/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {CheckCircle2, X} from 'lucide-react';
import {AttendanceView} from './components/AttendanceView';
import {MaterialsView} from './components/MaterialsView';
import {COURSE_NAME} from './data/initialData';
import {
  AttendanceStorageMap,
  DayAttendanceRecord,
  LearningResource,
} from './types/classroom';
import {
  exportAttendanceCsv,
  getDayAttendance,
  getTodayDateString,
  loadAllAttendance,
  loadResources,
  saveAllAttendance,
  saveResources,
} from './utils/storage';

type ActiveTab = 'attendance' | 'materials';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('attendance');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayDateString()
  );
  const [allAttendance, setAllAttendance] = useState<AttendanceStorageMap>(() =>
    loadAllAttendance()
  );
  const [resources, setResources] = useState<LearningResource[]>(() =>
    loadResources()
  );
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleUpdateDayAttendance = useCallback(
    (date: string, record: DayAttendanceRecord) => {
      setAllAttendance((prev) => {
        const next: AttendanceStorageMap = {
          ...prev,
          [date]: record,
        };
        saveAllAttendance(next);
        return next;
      });
    },
    []
  );

  const handleSaveResources = useCallback((next: LearningResource[]) => {
    setResources(next);
    saveResources(next);
  }, []);

  const handleTopAction = () => {
    if (activeTab === 'attendance') {
      const dayRecord = getDayAttendance(allAttendance, selectedDate);
      exportAttendanceCsv(selectedDate, dayRecord);
      showNotice('Đã xuất file CSV điểm danh.');
    } else {
      setIsAddMaterialOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Quản lý Lớp học
          </button>

          {/* Zone 2: Primary Navigation Tabs */}
          <nav
            aria-label="Điều hướng chính"
            className="flex items-center gap-5 sm:gap-8 h-full"
          >
            <button
              type="button"
              onClick={() => setActiveTab('attendance')}
              aria-current={activeTab === 'attendance' ? 'page' : undefined}
              className={`h-full inline-flex items-center text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'attendance'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Điểm danh
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              aria-current={activeTab === 'materials' ? 'page' : undefined}
              className={`h-full inline-flex items-center text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'materials'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Tài liệu môn học
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTopAction}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {activeTab === 'attendance' ? 'Xuất báo cáo' : 'Thêm tài liệu'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'attendance' ? (
          <AttendanceView
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            allAttendance={allAttendance}
            onUpdateDayAttendance={handleUpdateDayAttendance}
            onNotify={showNotice}
          />
        ) : (
          <MaterialsView
            resources={resources}
            onSaveResources={handleSaveResources}
            onNotify={showNotice}
            isAddModalOpen={isAddMaterialOpen}
            onOpenAddModal={() => setIsAddMaterialOpen(true)}
            onCloseAddModal={() => setIsAddMaterialOpen(false)}
          />
        )}
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Môn học: {COURSE_NAME}</span>
          <span>Dữ liệu điểm danh và tài liệu được lưu trực tiếp trên trình duyệt</span>
        </div>
      </footer>

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Đóng thông báo"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
