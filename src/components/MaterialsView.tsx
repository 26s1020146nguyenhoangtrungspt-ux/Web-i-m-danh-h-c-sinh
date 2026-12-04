import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Link2,
  Pencil,
  Plus,
  Presentation,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  COURSE_NAME,
  RESOURCE_TOPICS,
  RESOURCE_TYPES,
} from '../data/initialData';
import {
  LearningResource,
  ResourceTopic,
  ResourceType,
} from '../types/classroom';
import {
  downloadResourceSummary,
  formatVietnameseDate,
  getTodayDateString,
  normalizeVietnamese,
  sanitizeExternalUrl,
} from '../utils/storage';

interface MaterialsViewProps {
  resources: LearningResource[];
  onSaveResources: (next: LearningResource[]) => void;
  onNotify: (message: string) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

const TYPE_ICONS: Record<
  ResourceType,
  React.ComponentType<{className?: string}>
> = {
  'Slide bài giảng': Presentation,
  'Giáo trình / Đọc thêm': BookOpen,
  'Bài tập / Lab': FlaskConical,
  'Liên kết tham khảo': Link2,
};

interface ResourceFormState {
  title: string;
  topic: ResourceTopic;
  type: ResourceType;
  summary: string;
  content: string;
  url: string;
  durationOrPages: string;
}

const EMPTY_FORM: ResourceFormState = {
  title: '',
  topic: RESOURCE_TOPICS[0],
  type: 'Slide bài giảng',
  summary: '',
  content: '',
  url: '',
  durationOrPages: '',
};

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  resources,
  onSaveResources,
  onNotify,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<'all' | ResourceTopic>(
    'all'
  );
  const [selectedType, setSelectedType] = useState<'all' | ResourceType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingResource, setViewingResource] =
    useState<LearningResource | null>(null);
  const [editingResource, setEditingResource] =
    useState<LearningResource | null>(null);
  const [formState, setFormState] = useState<ResourceFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const filteredResources = useMemo(() => {
    const q = normalizeVietnamese(searchQuery);
    return resources.filter((item) => {
      if (selectedTopic !== 'all' && item.topic !== selectedTopic) return false;
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (!q) return true;
      return (
        normalizeVietnamese(item.title).includes(q) ||
        normalizeVietnamese(item.summary).includes(q) ||
        normalizeVietnamese(item.topic).includes(q)
      );
    });
  }, [resources, selectedTopic, selectedType, searchQuery]);

  const groupedByTopic = useMemo(() => {
    const groups: {topic: ResourceTopic; index: number; items: LearningResource[]}[] =
      [];
    RESOURCE_TOPICS.forEach((topic, idx) => {
      const items = filteredResources.filter((r) => r.topic === topic);
      if (items.length > 0) {
        groups.push({topic, index: idx + 1, items});
      }
    });
    return groups;
  }, [filteredResources]);

  const openCreateModal = () => {
    setEditingResource(null);
    setFormState({
      ...EMPTY_FORM,
      topic: selectedTopic === 'all' ? RESOURCE_TOPICS[0] : selectedTopic,
    });
    setFormError('');
    onOpenAddModal();
  };

  const openEditModal = (item: LearningResource) => {
    setEditingResource(item);
    setFormState({
      title: item.title,
      topic: item.topic,
      type: item.type,
      summary: item.summary,
      content: item.content,
      url: item.url || '',
      durationOrPages: item.durationOrPages || '',
    });
    setFormError('');
    onOpenAddModal();
  };

  const handleCloseModal = () => {
    setEditingResource(null);
    setFormError('');
    onCloseAddModal();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formState.title.trim();
    const summary = formState.summary.trim();

    if (!title) {
      setFormError('Vui lòng nhập tên tài liệu hoặc bài giảng.');
      return;
    }
    if (!summary) {
      setFormError('Vui lòng nhập mô tả tóm tắt nội dung.');
      return;
    }

    const rawUrl = formState.url.trim();
    const cleanUrl = sanitizeExternalUrl(rawUrl);
    if (rawUrl && !cleanUrl) {
      setFormError('Liên kết phải bắt đầu bằng http:// hoặc https://');
      return;
    }

    const today = getTodayDateString();
    const content =
      formState.content.trim() ||
      `${summary}${cleanUrl ? `\n\nLiên kết tài liệu: ${cleanUrl}` : ''}`;

    if (editingResource) {
      const updated = resources.map((res) =>
        res.id === editingResource.id
          ? {
              ...res,
              title,
              topic: formState.topic,
              type: formState.type,
              summary,
              content,
              url: cleanUrl,
              durationOrPages: formState.durationOrPages.trim() || undefined,
              updatedAt: today,
            }
          : res
      );
      onSaveResources(updated);
      if (viewingResource?.id === editingResource.id) {
        const refreshed = updated.find((r) => r.id === editingResource.id) || null;
        setViewingResource(refreshed);
      }
      onNotify('Đã cập nhật thông tin tài liệu.');
    } else {
      const newItem: LearningResource = {
        id: `res-${Date.now()}`,
        title,
        topic: formState.topic,
        type: formState.type,
        summary,
        content,
        url: cleanUrl,
        durationOrPages: formState.durationOrPages.trim() || undefined,
        updatedAt: today,
      };
      onSaveResources([newItem, ...resources]);
      onNotify('Đã thêm tài liệu học tập mới.');
    }

    handleCloseModal();
  };

  const handleDeleteResource = (id: string) => {
    const next = resources.filter((item) => item.id !== id);
    onSaveResources(next);
    if (viewingResource?.id === id) setViewingResource(null);
    if (editingResource?.id === id) handleCloseModal();
    onNotify('Đã xóa tài liệu khỏi danh sách.');
  };

  return (
    <section aria-labelledby="materials-heading" className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Kho tài liệu học tập · {RESOURCE_TOPICS.length} chuyên đề cốt lõi ·{' '}
            <span className="tabular-nums">{resources.length} tài liệu</span>
          </p>
          <h1
            id="materials-heading"
            className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
          >
            {COURSE_NAME}
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm tài liệu mới</span>
        </button>
      </div>

      {/* Filter Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên bài giảng, giáo trình hoặc chủ đề..."
              aria-label="Tìm tài liệu học tập"
              className="w-full min-h-[40px] pl-9 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm tài liệu"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Resource Type Segmented Control */}
          <div
            role="group"
            aria-label="Lọc theo loại tài liệu"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedType === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả loại
            </button>
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedType === type
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Filter Buttons */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">
            Chủ đề:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTopic('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedTopic === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Tất cả ({resources.length})
          </button>
          {RESOURCE_TOPICS.map((topic, idx) => {
            const count = resources.filter((r) => r.topic === topic).length;
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                0{idx + 1}. {topic} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource Groups */}
      {groupedByTopic.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
          <p className="text-base font-semibold text-slate-900">
            Chưa có tài liệu nào khớp với bộ lọc hiện tại
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Bạn có thể xóa bộ lọc hoặc thêm bài giảng, liên kết tham khảo mới cho lớp học.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('all');
                setSelectedType('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Đặt lại bộ lọc
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
            >
              Thêm tài liệu mới
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByTopic.map((group) => (
            <div key={group.topic} className="space-y-3">
              <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-2">
                <h2 className="text-lg font-semibold text-slate-900">
                  0{group.index}. {group.topic}
                </h2>
                <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                  {group.items.length} mục
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.items.map((item) => {
                  const TypeIcon = TYPE_ICONS[item.type] || FileText;
                  const safeUrl = sanitizeExternalUrl(item.url);

                  return (
                    <article
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                    >
                      <div className="space-y-2">
                        {/* Unboxed Metadata Line (Zero-Pill Rule) */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-medium text-blue-700">
                            <TypeIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.type}</span>
                          </span>
                          {item.durationOrPages && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{item.durationOrPages}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatVietnameseDate(item.updatedAt)}
                          </span>
                        </div>

                        <h3 className="text-base font-semibold text-slate-900 leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingResource(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <FileText className="w-3.5 h-3.5 text-slate-600" />
                            <span>Xem chi tiết</span>
                          </button>

                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Mở liên kết</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                downloadResourceSummary(item);
                                onNotify(`Đã tải xuống tóm tắt "${item.title}".`);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Download className="w-3.5 h-3.5 text-slate-500" />
                              <span>Tải tóm tắt</span>
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Chỉnh sửa ${item.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Viewer Modal */}
      {viewingResource && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
          onClick={() => setViewingResource(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  {viewingResource.type} · {viewingResource.topic} ·{' '}
                  <span className="font-mono tabular-nums">
                    {formatVietnameseDate(viewingResource.updatedAt)}
                  </span>
                </p>
                <h2
                  id="detail-modal-title"
                  className="mt-1 text-lg font-bold text-slate-900"
                >
                  {viewingResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingResource(null)}
                aria-label="Đóng chi tiết tài liệu"
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
                  Tóm tắt tài liệu
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {viewingResource.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 mb-2">
                  Nội dung trọng tâm &amp; Hướng dẫn học tập
                </h3>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  {viewingResource.content}
                </div>
              </div>

              {sanitizeExternalUrl(viewingResource.url) && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    Liên kết đính kèm
                  </p>
                  <a
                    href={sanitizeExternalUrl(viewingResource.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline break-all"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>{sanitizeExternalUrl(viewingResource.url)}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = viewingResource;
                  setViewingResource(null);
                  openEditModal(target);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Chỉnh sửa</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadResourceSummary(viewingResource);
                    onNotify(`Đã tải xuống "${viewingResource.title}".`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải xuống (.txt)</span>
                </button>

                {sanitizeExternalUrl(viewingResource.url) && (
                  <a
                    href={sanitizeExternalUrl(viewingResource.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Mở liên kết</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Resource Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-modal-title"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2
                id="form-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {editingResource
                  ? 'Chỉnh sửa tài liệu học tập'
                  : 'Thêm tài liệu học tập mới'}
              </h2>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Đóng biểu mẫu"
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="p-6 overflow-y-auto space-y-4"
            >
              {formError && (
                <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="res-title"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Tên bài giảng / tài liệu <span className="text-rose-600">*</span>
                </label>
                <input
                  id="res-title"
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) =>
                    setFormState((prev) => ({...prev, title: e.target.value}))
                  }
                  placeholder="Ví dụ: Chương 4 - Thực hành Prompt Engineering"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="res-topic"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Chủ đề học tập
                  </label>
                  <select
                    id="res-topic"
                    value={formState.topic}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        topic: e.target.value as ResourceTopic,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {RESOURCE_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="res-type"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Loại tài liệu
                  </label>
                  <select
                    id="res-type"
                    value={formState.type}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        type: e.target.value as ResourceType,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {RESOURCE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="res-url"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Liên kết tài liệu (Google Drive, PDF, Web)
                  </label>
                  <input
                    id="res-url"
                    type="url"
                    value={formState.url}
                    onChange={(e) =>
                      setFormState((prev) => ({...prev, url: e.target.value}))
                    }
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-duration"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Quy mô / Thời lượng (tuỳ chọn)
                  </label>
                  <input
                    id="res-duration"
                    type="text"
                    value={formState.durationOrPages}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        durationOrPages: e.target.value,
                      }))
                    }
                    placeholder="Ví dụ: 25 trang slide"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-summary"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Mô tả tóm tắt <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="res-summary"
                  required
                  rows={2}
                  value={formState.summary}
                  onChange={(e) =>
                    setFormState((prev) => ({...prev, summary: e.target.value}))
                  }
                  placeholder="Tóm tắt ngắn gọn nội dung chính của tài liệu..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="res-content"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Nội dung chi tiết / Ghi chú học tập
                </label>
                <textarea
                  id="res-content"
                  rows={4}
                  value={formState.content}
                  onChange={(e) =>
                    setFormState((prev) => ({...prev, content: e.target.value}))
                  }
                  placeholder="Gạch đầu dòng các ý chính, yêu cầu bài tập hoặc hướng dẫn tự học..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                {editingResource ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteResource(editingResource.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Xóa tài liệu</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    {editingResource ? 'Lưu thay đổi' : 'Thêm tài liệu'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
