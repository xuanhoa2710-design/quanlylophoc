import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Announcement } from '../types';
import { formatDateTimeVN } from '../utils/timeUtils';
import {
  compressMultipleImageFiles,
  uploadMultipleVideoFiles,
} from '../utils/imageUtils';
import { CloudImage } from './CloudImage';
import { VideoClipPlayer } from './VideoClipPlayer';
import {
  Bell,
  Plus,
  Pin,
  AlertTriangle,
  Calendar,
  Users,
  BookOpen,
  Sparkles,
  Trash2,
  Send,
  X,
  Mail,
  Smartphone,
  CheckCircle2,
  Crown,
  ShieldCheck,
  Check,
  Edit2,
  Save,
  Upload,
  Camera,
  Video,
  Film,
  Lock,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';

export const AnnouncementsView: React.FC = () => {
  const {
    role,
    currentStudent,
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    students,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states for creating announcement
  const [title, setTitle] = useState('');
  const [type, setType] = useState<Announcement['type']>('class');
  const [targetAudience, setTargetAudience] = useState<'all' | 'cadre'>('all');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [sendSmsNotification, setSendSmsNotification] = useState(true);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [customImageUrlInput, setCustomImageUrlInput] = useState('');
  const [isUploadingCreateImg, setIsUploadingCreateImg] = useState(false);
  const createFileInputRef = useRef<HTMLInputElement>(null);

  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [customVideoUrlInput, setCustomVideoUrlInput] = useState('');
  const [isUploadingCreateVideo, setIsUploadingCreateVideo] = useState(false);
  const createVideoInputRef = useRef<HTMLInputElement>(null);

  // Form states for editing announcement (GVCN & Ban Cán Sự)
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setTypeEdit] = useState<Announcement['type']>('class');
  const [editTargetAudience, setEditTargetAudience] = useState<'all' | 'cadre'>('all');
  const [editContent, setEditContent] = useState('');
  const [editIsPinned, setEditIsPinned] = useState(false);
  const [editImageUrls, setEditImageUrls] = useState<string[]>([]);
  const [editCustomImageUrlInput, setEditCustomImageUrlInput] = useState('');
  const [isUploadingEditImg, setIsUploadingEditImg] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const [editVideoUrls, setEditVideoUrls] = useState<string[]>([]);
  const [editCustomVideoUrlInput, setEditCustomVideoUrlInput] = useState('');
  const [isUploadingEditVideo, setIsUploadingEditVideo] = useState(false);
  const editVideoInputRef = useRef<HTMLInputElement>(null);

  // Upload progress & inline error feedback + cloud saving state
  const [imgUploadProgress, setImgUploadProgress] = useState<{ done: number; total: number } | null>(null);
  const [videoUploadProgress, setVideoUploadProgress] = useState<{ current: number; total: number; percent: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSavingAnnouncement, setIsSavingAnnouncement] = useState(false);

  // Lightbox viewer for multi-image gallery
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    currentIndex: number;
    title: string;
  } | null>(null);

  // Delete confirmation state
  const [deletingAnnouncement, setDeletingAnnouncement] = useState<Announcement | null>(null);

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Strict RBAC: Chỉ GVCN và Ban cán sự lớp mới có quyền đăng & chỉnh sửa thông báo; các HS khác chỉ được xem
  const isCadreMember = Boolean(
    currentStudent?.classRole &&
      currentStudent.classRole.trim() !== '' &&
      currentStudent.classRole.trim() !== 'Học sinh'
  );

  const isAllowedToPost =
    role === 'teacher' || (role === 'student' && isCadreMember);

  const getAnnouncementImages = (ann: Announcement): string[] => {
    const list: string[] = [];
    if (Array.isArray(ann.imageUrls)) {
      ann.imageUrls.forEach((u) => {
        if (u && typeof u === 'string' && !list.includes(u)) list.push(u);
      });
    }
    if (ann.imageUrl && typeof ann.imageUrl === 'string' && !list.includes(ann.imageUrl)) {
      list.unshift(ann.imageUrl);
    }
    return list;
  };

  const getAnnouncementVideos = (ann: Announcement): string[] => {
    const list: string[] = [];
    if (Array.isArray(ann.videoUrls)) {
      ann.videoUrls.forEach((u) => {
        if (u && typeof u === 'string' && !list.includes(u)) list.push(u);
      });
    }
    if (ann.videoUrl && typeof ann.videoUrl === 'string' && !list.includes(ann.videoUrl)) {
      list.unshift(ann.videoUrl);
    }
    return list;
  };

  const handleImageFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'create' | 'edit'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);
    setImgUploadProgress({ done: 0, total: files.length });
    try {
      if (mode === 'create') {
        setIsUploadingCreateImg(true);
        const compressedList = await compressMultipleImageFiles(
          files,
          1080,
          0.78,
          (done, total) => setImgUploadProgress({ done, total })
        );
        if (compressedList.length === 0) {
          setUploadError('Không thể đọc hoặc tải ảnh lên. Vui lòng thử ảnh JPG, PNG hoặc WEBP.');
        } else {
          setImageUrls((prev) => [...prev, ...compressedList].slice(0, 12));
          showToast(`Đã tải lên ${compressedList.length} hình ảnh!`);
        }
        setIsUploadingCreateImg(false);
      } else {
        setIsUploadingEditImg(true);
        const compressedList = await compressMultipleImageFiles(
          files,
          1080,
          0.78,
          (done, total) => setImgUploadProgress({ done, total })
        );
        if (compressedList.length === 0) {
          setUploadError('Không thể đọc hoặc tải ảnh lên. Vui lòng thử ảnh JPG, PNG hoặc WEBP.');
        } else {
          setEditImageUrls((prev) => [...prev, ...compressedList].slice(0, 12));
          showToast(`Đã thêm ${compressedList.length} hình ảnh!`);
        }
        setIsUploadingEditImg(false);
      }
    } catch (err: any) {
      const msg = err?.message || 'Không thể xử lý ảnh tải lên.';
      setUploadError(msg);
      showToast(msg);
      setIsUploadingCreateImg(false);
      setIsUploadingEditImg(false);
    } finally {
      setImgUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleVideoFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'create' | 'edit'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);
    setVideoUploadProgress({ current: 1, total: files.length, percent: 0 });
    try {
      if (mode === 'create') {
        setIsUploadingCreateVideo(true);
        const uploadedList = await uploadMultipleVideoFiles(files, 35, (info) =>
          setVideoUploadProgress({ current: info.current, total: info.total, percent: info.percent })
        );
        if (uploadedList.length === 0) {
          setUploadError('Không thể tải clip lên. Vui lòng thử lại hoặc dán link YouTube / Google Drive.');
        } else {
          setVideoUrls((prev) => [...prev, ...uploadedList].slice(0, 6));
          showToast(`Đã tải lên ${uploadedList.length} video clip thành công!`);
        }
        setIsUploadingCreateVideo(false);
      } else {
        setIsUploadingEditVideo(true);
        const uploadedList = await uploadMultipleVideoFiles(files, 35, (info) =>
          setVideoUploadProgress({ current: info.current, total: info.total, percent: info.percent })
        );
        if (uploadedList.length === 0) {
          setUploadError('Không thể tải clip lên. Vui lòng thử lại hoặc dán link YouTube / Google Drive.');
        } else {
          setEditVideoUrls((prev) => [...prev, ...uploadedList].slice(0, 6));
          showToast(`Đã tải lên ${uploadedList.length} video clip thành công!`);
        }
        setIsUploadingEditVideo(false);
      }
    } catch (err: any) {
      const msg = err?.message || 'Không thể tải video clip lên. Vui lòng chọn clip ≤ 35MB hoặc dán link YouTube / Drive.';
      setUploadError(msg);
      showToast(msg);
      setIsUploadingCreateVideo(false);
      setIsUploadingEditVideo(false);
    } finally {
      setVideoUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleOpenEdit = (ann: Announcement) => {
    if (!isAllowedToPost) {
      showToast('Chỉ GVCN và Ban cán sự lớp mới có quyền chỉnh sửa thông báo!');
      return;
    }
    setUploadError(null);
    setEditingAnnouncement(ann);
    setEditTitle(ann.title);
    setTypeEdit(ann.type);
    setEditTargetAudience(ann.targetAudience === 'cadre' ? 'cadre' : 'all');
    setEditContent(ann.content);
    setEditIsPinned(!!ann.isPinned);
    setEditImageUrls(getAnnouncementImages(ann));
    setEditCustomImageUrlInput('');
    setEditVideoUrls(getAnnouncementVideos(ann));
    setEditCustomVideoUrlInput('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAllowedToPost || !editingAnnouncement || isSavingAnnouncement) return;
    if (!editTitle.trim() || !editContent.trim()) {
      showToast('Vui lòng điền đầy đủ tiêu đề và nội dung thông báo!');
      return;
    }

    const finalEditImages = [...editImageUrls];
    if (editCustomImageUrlInput.trim()) {
      finalEditImages.push(editCustomImageUrlInput.trim());
    }

    const finalEditVideos = [...editVideoUrls];
    if (editCustomVideoUrlInput.trim()) {
      finalEditVideos.push(editCustomVideoUrlInput.trim());
    }

    setIsSavingAnnouncement(true);
    setUploadError(null);
    try {
      const res = await updateAnnouncement(editingAnnouncement.id, {
        title: editTitle.trim(),
        type: editType,
        targetAudience: editTargetAudience,
        content: editContent.trim(),
        isPinned: editIsPinned,
        imageUrl: finalEditImages[0] || undefined,
        imageUrls: finalEditImages.length > 0 ? finalEditImages : undefined,
        videoUrl: finalEditVideos[0] || undefined,
        videoUrls: finalEditVideos.length > 0 ? finalEditVideos : undefined,
      });

      if (!res.savedToCloud) {
        setUploadError(
          res.error || 'Đã lưu tạm trên máy nhưng chưa đồng bộ được lên đám mây. Vui lòng kiểm tra mạng và bấm Lưu lại.'
        );
        return;
      }

      setEditingAnnouncement(null);
      showToast(
        finalEditImages.length > 0 || finalEditVideos.length > 0
          ? `Đã lưu thay đổi (${finalEditImages.length} ảnh, ${finalEditVideos.length} clip) lên đám mây!`
          : 'Đã lưu thay đổi thông báo thành công!'
      );
    } finally {
      setIsSavingAnnouncement(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAllowedToPost || !deletingAnnouncement) return;
    await deleteAnnouncement(deletingAnnouncement.id);
    showToast(`Đã xóa thông báo "${deletingAnnouncement.title}"!`);
    setDeletingAnnouncement(null);
  };

  // Student cadre acknowledgment state
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>(() => {
    try {
      const saved = typeof window !== 'undefined' ? window.localStorage?.getItem('a7_cadre_ann_ack') : null;
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('a7_cadre_ann_ack', JSON.stringify(acknowledgedIds));
      }
    } catch {
      // ignore
    }
  }, [acknowledgedIds]);

  const handleAcknowledge = (annId: string) => {
    if (!acknowledgedIds.includes(annId)) {
      setAcknowledgedIds((prev) => [...prev, annId]);
    }
  };

  // Filter tabs
  const filterOptions = [
    { id: 'all', label: 'Tất cả thông báo' },
    { id: 'cadre', label: '👑 Ban Cán Sự Lớp' },
    { id: 'daily_homework', label: '📢 Báo bài hàng ngày' },
    { id: 'urgent', label: '🚨 Thông báo khẩn' },
    { id: 'exam', label: '📝 Lịch kiểm tra' },
    { id: 'parent_meeting', label: '🤝 Họp phụ huynh' },
    { id: 'activity', label: '🎉 Hoạt động ngoại khóa' },
    { id: 'class', label: '🏫 Thông báo lớp' },
  ];

  const filteredAnnouncements = (announcements || []).filter((a) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'cadre') return a?.type === 'cadre' || a?.targetAudience === 'cadre';
    return a?.type === activeFilter;
  });

  const [cadreTemplateSelected, setCadreTemplateSelected] = useState<string>('');

  const CADRE_TEMPLATES = [
    {
      label: 'Họp Ban cán sự đầu tuần',
      title: 'Triệu tập họp Ban Cán Sự Lớp 12A7 đầu tuần',
      content:
        'Kính gửi Ban Cán Sự Lớp 12A7,\n\nThầy đề nghị Ban cán sự tập trung họp nhanh vào giờ ra chơi tiết 2 (Thứ Hai) tại phòng học 12A7 để triển khai các nội dung trọng tâm trong tuần:\n1. Lớp trưởng: Báo cáo tổng kết nề nếp tuần trước và kế hoạch tuần này.\n2. Lớp phó học tập: Đôn đốc nộp bài tập các môn Toán, Hóa, Anh và phân công đôi bạn cùng tiến.\n3. Lớp phó kỉ luật: Theo dõi sát sao tình hình đi học đúng giờ, đồng phục và việc sử dụng điện thoại trong giờ học.\n4. Các Tổ trưởng: Kiểm tra sĩ số, trực nhật vệ sinh lớp và tổng hợp điểm trừ/cộng thi đua của tổ.\n\nYêu cầu các em có mặt đúng giờ!',
    },
    {
      label: 'Đôn đốc ôn tập & Chuẩn bị bài',
      title: 'Ban cán sự tăng cường đôn đốc chuẩn bị bài & ôn thi tốt nghiệp',
      content:
        'Nhắc nhở Ban Cán Sự và 4 Tổ Trưởng:\n\nĐể chuẩn bị tốt nhất cho các kỳ thi khảo sát và tốt nghiệp THPT 2027, Thầy đề nghị:\n- Lớp phó học tập triển khai nhóm đôi bạn cùng tiến môn Toán, Hóa, Tiếng Anh.\n- Tổ trưởng đôn đốc các bạn trong tổ chuẩn bị bài vở đầy đủ trước khi vào lớp.\n- Trường hợp bạn nào gặp khó khăn trong học tập, kịp thời báo lại cho Lớp phó học tập và Thầy để được hỗ trợ hướng dẫn.',
    },
    {
      label: 'Kiểm tra điểm thi đua & Nề nếp',
      title: 'Nhiệm vụ kiểm tra điểm thi đua tuần (100 điểm) & Xếp loại rèn luyện',
      content:
        'Gửi Lớp phó Kỉ luật và các Tổ trưởng:\n\nMỗi học sinh 12A7 đầu tuần đều có 100 điểm thi đua mặc định. Đề nghị:\n- Lớp phó kỉ luật cập nhật chính xác các lỗi vi phạm (đi trễ, không thuộc bài, mất trật tự, trang phục) vào mục "Điểm thi đua" trên app.\n- Tổ trưởng ghi nhận các bạn có đóng góp tích cực, phát biểu xây dựng bài hoặc đạt điểm 9-10 để cộng điểm thưởng.\n- Chiều Thứ Sáu hàng tuần, Ban cán sự tổng hợp danh sách gửi Thầy trước 16h30 để xếp loại thi đua tuần.',
    },
    {
      label: 'Phân công trực nhật & Vệ sinh',
      title: 'Kiểm tra vệ sinh phòng học & Phân công trực nhật 4 Tổ',
      content:
        'Gửi Lớp phó Lao động và 4 Tổ trưởng:\n\nĐể đảm bảo không gian lớp học 12A7 luôn sạch đẹp, thoáng mát và đạt điểm cao trong đợt thi đua toàn trường:\n- Tổ trực nhật hàng ngày phải có mặt trước 6h45 để kê bàn ghế, lau bảng, đổ rác.\n- Giờ ra chơi: Kiểm tra quạt, đèn và nhặt rác trong hộc bàn.\n- Cuối buổi: Quét lớp, khóa then cửa sổ và tắt toàn bộ thiết bị điện.\n- Lớp phó lao động chấm điểm trực nhật của từng tổ và ghi vào sổ trực nhật.',
    },
  ];

  // Open modal pre-configured for Cadre announcement
  const handleOpenCadreNoticeModal = () => {
    if (!isAllowedToPost) {
      showToast('Chỉ GVCN và Ban cán sự lớp mới được phép đăng thông báo!');
      return;
    }
    setType('cadre');
    setTargetAudience('cadre');
    setIsPinned(true);
    const tmpl = CADRE_TEMPLATES[0];
    setTitle(tmpl.title);
    setContent(tmpl.content);
    setImageUrls([]);
    setCustomImageUrlInput('');
    setVideoUrls([]);
    setCustomVideoUrlInput('');
    setShowCreateModal(true);
  };

  const applyCadreTemplate = (tmpl: typeof CADRE_TEMPLATES[0]) => {
    setTitle(tmpl.title);
    setContent(tmpl.content);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAllowedToPost || isSavingAnnouncement) return;
    if (!title.trim() || !content.trim()) return;

    const authorName =
      role === 'teacher'
        ? 'Thầy Trương Xuân Hòa'
        : `${currentStudent?.name || 'Ban Cán Sự'} (${currentStudent?.classRole || 'Ban Cán Sự'})`;
    const authorRole =
      role === 'teacher'
        ? 'Giáo viên chủ nhiệm 12A7'
        : `${currentStudent?.classRole || 'Ban Cán sự'} 12A7`;

    const finalCreateImages = [...imageUrls];
    if (customImageUrlInput.trim()) {
      finalCreateImages.push(customImageUrlInput.trim());
    }

    const finalCreateVideos = [...videoUrls];
    if (customVideoUrlInput.trim()) {
      finalCreateVideos.push(customVideoUrlInput.trim());
    }

    setIsSavingAnnouncement(true);
    setUploadError(null);
    try {
      const res = await addAnnouncement({
        title: title.trim(),
        type: targetAudience === 'cadre' ? 'cadre' : type,
        targetAudience,
        content: content.trim(),
        author: authorName,
        role: authorRole,
        isPinned: targetAudience === 'cadre' ? true : isPinned,
        imageUrl: finalCreateImages[0] || undefined,
        imageUrls: finalCreateImages.length > 0 ? finalCreateImages : undefined,
        videoUrl: finalCreateVideos[0] || undefined,
        videoUrls: finalCreateVideos.length > 0 ? finalCreateVideos : undefined,
      });

      if (!res.savedToCloud) {
        setUploadError(
          res.error || 'Đã lưu tạm trên máy nhưng chưa đồng bộ được lên đám mây. Vui lòng kiểm tra mạng và thử lại.'
        );
        return;
      }

      setTitle('');
      setContent('');
      setImageUrls([]);
      setCustomImageUrlInput('');
      setVideoUrls([]);
      setCustomVideoUrlInput('');
      setTargetAudience('all');
      setShowCreateModal(false);
      showToast(
        finalCreateImages.length > 0 || finalCreateVideos.length > 0
          ? `Đã phát hành thông báo (${finalCreateImages.length} ảnh, ${finalCreateVideos.length} clip) lên bảng tin 12A7!`
          : 'Đã phát hành thông báo mới lên bảng tin 12A7!'
      );
    } finally {
      setIsSavingAnnouncement(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Bảng tin Thông báo & Báo bài 12A7
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chỉ GVCN và Ban cán sự lớp được đăng & chỉnh sửa thông báo • Hỗ trợ đính kèm nhiều Hình ảnh & Video clip
              </p>
            </div>
          </div>

          {/* Role Permission Status Pill */}
          <div className="mt-3">
            {role === 'teacher' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                Quyền GVCN: Được phép đăng thông báo mới, tải ảnh/clip, chỉnh sửa & xóa mọi thông báo
              </span>
            ) : role === 'student' && isCadreMember ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
                <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                Quyền Ban Cán Sự Lớp ({currentStudent?.name} • {currentStudent?.classRole}): Được phép đăng & chỉnh sửa thông báo lớp
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                Chế độ Chỉ xem ({role === 'student' ? `${currentStudent?.name || 'Học sinh'} - Học sinh` : 'Phụ huynh'}): Chỉ GVCN và Ban cán sự lớp mới được đăng & chỉnh sửa thông báo
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons - Strictly only for GVCN and Ban Cán Sự Lớp */}
        {isAllowedToPost && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleOpenCadreNoticeModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4 text-yellow-200" /> Viết thông báo Ban Cán Sự
            </button>

            <button
              onClick={() => {
                setType('class');
                setTargetAudience('all');
                setTitle('');
                setContent('');
                setImageUrls([]);
                setCustomImageUrlInput('');
                setVideoUrls([]);
                setCustomVideoUrlInput('');
                setShowCreateModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Đăng thông báo & Tải Ảnh/Clip
            </button>
          </div>
        )}
      </div>

      {/* Cadre Announcement Quick Highlight Box for Officer or Teacher */}
      {(role === 'teacher' || isCadreMember) && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-indigo-50 border border-amber-300 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Crown className="w-5 h-5 text-yellow-100" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-amber-950 flex items-center gap-2">
                <span>Kênh Nhiệm Vụ Dành Riêng Cho Ban Cán Sự Lớp 12A7</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black">
                  ƯU TIÊN CAO
                </span>
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Lớp trưởng, Lớp phó học tập, Lớp phó kỉ luật, Bí thư, Lớp phó lao động và 4 Tổ trưởng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveFilter('cadre')}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-bold transition-colors"
            >
              Lọc thông báo Ban Cán Sự ({announcements.filter((a) => a.type === 'cadre' || a.targetAudience === 'cadre').length})
            </button>
            {role === 'teacher' && (
              <button
                onClick={handleOpenCadreNoticeModal}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
              >
                + Giao nhiệm vụ mới
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setActiveFilter(opt.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex-shrink-0 ${
              activeFilter === opt.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((ann) => {
          const isUrgent = ann.type === 'urgent';
          const isHomework = ann.type === 'daily_homework';
          const isExam = ann.type === 'exam';
          const isCadre = ann.type === 'cadre' || ann.targetAudience === 'cadre';
          const isAcknowledged = acknowledgedIds.includes(ann.id);

          return (
            <div
              key={ann.id}
              className={`p-6 rounded-3xl border transition-all ${
                isCadre
                  ? 'bg-gradient-to-br from-amber-50/90 via-orange-50/60 to-purple-50/60 border-amber-400 shadow-md ring-2 ring-amber-400/30'
                  : ann.isPinned
                  ? 'bg-gradient-to-br from-amber-50/70 to-orange-50/70 border-amber-300 shadow-xs ring-1 ring-amber-400/20'
                  : isUrgent
                  ? 'bg-red-50/80 border-red-300 ring-1 ring-red-400/20'
                  : isHomework
                  ? 'bg-blue-50/50 border-blue-200'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.8 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                      isCadre
                        ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-2xs'
                        : isUrgent
                        ? 'bg-red-600 text-white'
                        : isHomework
                        ? 'bg-amber-500 text-white'
                        : isExam
                        ? 'bg-indigo-600 text-white'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    {isCadre && <Crown className="w-3 h-3 text-yellow-300" />}
                    {isCadre
                      ? '👑 THÔNG BÁO BAN CÁN SỰ LỚP'
                      : isUrgent
                      ? '🚨 KHẨN CẤP'
                      : isHomework
                      ? '📢 BÁO BÀI HÀNG NGÀY'
                      : isExam
                      ? '📝 LỊCH THI'
                      : '🏫 THÔNG BÁO LỚP'}
                  </span>

                  {ann.isPinned && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold">
                      <Pin className="w-3 h-3" /> Đã ghim
                    </span>
                  )}

                  {isCadre && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-bold">
                      Chỉ đạo GVCN ➔ Ban cán sự 12A7
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 font-medium block">{formatDateTimeVN(ann.createdAt)}</span>
                    {ann.updatedAt && (
                      <span className="text-[10px] text-blue-600 font-semibold block">
                        (Đã sửa {formatDateTimeVN(ann.updatedAt)})
                      </span>
                    )}
                  </div>
                  {isAllowedToPost && (
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={() => handleOpenEdit(ann)}
                        className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                        title="Chỉnh sửa thông báo này (GVCN & Ban cán sự)"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-blue-600" /> Sửa
                      </button>
                      <button
                        onClick={() => setDeletingAnnouncement(ann)}
                        className="px-2.5 py-1 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                        title="Xóa thông báo này (GVCN & Ban cán sự)"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" /> Xóa
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Cadre Notice Target Audience Banner */}
              {isCadre && (
                <div className="mb-3 p-2.5 rounded-xl bg-amber-100/70 border border-amber-300/80 text-[11px] text-amber-950 font-semibold flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                    Đối tượng thực hiện: <strong>Lớp trưởng, Lớp phó học tập, Lớp phó kỉ luật, Bí thư, Lớp phó lao động & 4 Tổ trưởng</strong>
                  </span>
                  <span className="text-amber-800 text-[10px] hidden sm:inline">Yêu cầu hoàn thành đúng hạn</span>
                </div>
              )}

              <h3 className="text-base sm:text-lg font-black text-slate-900 mb-2">{ann.title}</h3>

              <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-white/80 p-4 sm:p-5 rounded-2xl border border-black/5 shadow-2xs font-normal">
                {ann.content}
              </div>

              {(() => {
                const annImages = getAnnouncementImages(ann);
                if (annImages.length === 0) return null;
                return (
                  <div className="mt-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-blue-600" />
                        Đính kèm {annImages.length} hình ảnh (Nhấn vào ảnh để phóng to)
                      </span>
                    </div>
                    <div
                      className={`grid gap-2.5 ${
                        annImages.length === 1
                          ? 'grid-cols-1 max-w-2xl'
                          : annImages.length === 2
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-2 sm:grid-cols-3'
                      }`}
                    >
                      {annImages.map((imgSrc, imgIdx) => (
                        <div
                          key={imgIdx}
                          onClick={() =>
                            setLightboxState({
                              images: annImages,
                              currentIndex: imgIdx,
                              title: ann.title,
                            })
                          }
                          className="relative group rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs cursor-pointer"
                        >
                          <CloudImage
                            src={imgSrc}
                            alt={`${ann.title} - ảnh ${imgIdx + 1}`}
                            className={`w-full object-cover bg-slate-50 group-hover:scale-103 transition-transform duration-300 ${
                              annImages.length === 1 ? 'max-h-96 object-contain' : 'h-48 sm:h-56'
                            }`}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold flex items-center gap-1">
                              <ZoomIn className="w-3.5 h-3.5" /> Xem ảnh {imgIdx + 1}/{annImages.length}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Attached Video Clips Section */}
              {(() => {
                const annVideos = getAnnouncementVideos(ann);
                if (annVideos.length === 0) return null;
                return (
                  <div className="mt-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-indigo-700 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-indigo-600" />
                        Đính kèm {annVideos.length} video clip
                      </span>
                    </div>
                    <div
                      className={`grid gap-3 ${
                        annVideos.length === 1
                          ? 'grid-cols-1 max-w-2xl'
                          : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {annVideos.map((vidSrc, vidIdx) => (
                        <VideoClipPlayer
                          key={vidIdx}
                          url={vidSrc}
                          title={`${ann.title} - clip ${vidIdx + 1}`}
                          className="rounded-2xl border border-slate-200 shadow-xs"
                          videoClassName="w-full max-h-96 object-contain bg-slate-950"
                        />
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Cadre Acknowledgment Button */}
              {isCadre && (
                <div className="mt-3.5 p-3 rounded-2xl bg-white/60 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Xác nhận tiếp nhận chỉ đạo của Ban cán sự</span>
                  </div>

                  {isCadreMember || role === 'teacher' ? (
                    <button
                      onClick={() => handleAcknowledge(ann.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isAcknowledged
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isAcknowledged ? '✓ Tôi đã nhận nhiệm vụ & Đã đọc' : 'Xác nhận đã nhận nhiệm vụ'}
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500 italic">
                      Dành cho cán sự lớp xác nhận
                    </span>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/5 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>
                    Đăng bởi: <strong>{ann.author}</strong> ({ann.role})
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-600" />{' '}
                    {isCadre ? 'Đã gửi tới toàn bộ Ban Cán Sự Lớp' : `Đã gửi SMS/App tới ${students.length} phụ huynh`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredAnnouncements.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">Chưa có thông báo nào trong mục này</h3>
            {activeFilter === 'cadre' && role === 'teacher' && (
              <button
                onClick={handleOpenCadreNoticeModal}
                className="mt-3 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Crown className="w-4 h-4" /> Viết thông báo đầu tiên cho Ban Cán Sự
              </button>
            )}
          </div>
        )}
      </div>

      {/* CREATE ANNOUNCEMENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative my-auto border border-slate-100">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 pb-3 border-b mb-4">
              <div className={`p-2 rounded-xl ${targetAudience === 'cadre' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700'}`}>
                {targetAudience === 'cadre' ? <Crown className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {targetAudience === 'cadre' ? 'Soạn thông báo cho Ban Cán Sự Lớp 12A7' : 'Soạn thông báo Lớp 12A7'}
                </h3>
                <p className="text-xs text-slate-500">
                  {targetAudience === 'cadre'
                    ? 'Chỉ đạo trực tiếp cho Lớp trưởng, Lớp phó, Bí thư và 4 Tổ trưởng'
                    : 'Gửi tới toàn bộ học sinh và phụ huynh lớp 12A7'}
                </p>
              </div>
            </div>

            {/* Audience Switcher */}
            <div className="mb-4 p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <label className="font-extrabold text-xs text-slate-700 block mb-2">
                Đối tượng tiếp nhận thông báo:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setTargetAudience('all');
                    setType('class');
                  }}
                  className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                    targetAudience === 'all'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> Toàn thể Lớp & Phụ huynh
                  </div>
                  <div className="text-[10px] font-normal opacity-90 mt-0.5">
                    Đăng lên bảng tin công khai cho 50 HS & PH
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTargetAudience('cadre');
                    setType('cadre');
                    setIsPinned(true);
                  }}
                  className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                    targetAudience === 'cadre'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs ring-2 ring-amber-400/50'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-yellow-300" /> 👑 Ban Cán Sự Lớp
                  </div>
                  <div className="text-[10px] font-normal opacity-90 mt-0.5">
                    Lớp trưởng, Lớp phó, Bí thư, Tổ trưởng
                  </div>
                </button>
              </div>
            </div>

            {/* Cadre Preset Templates if Cadre audience is selected */}
            {targetAudience === 'cadre' && (
              <div className="mb-4 p-3 rounded-2xl bg-amber-50/80 border border-amber-200">
                <div className="text-xs font-bold text-amber-900 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Mẫu thông báo Ban Cán Sự sẵn có (Bấm để điền nhanh):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CADRE_TEMPLATES.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyCadreTemplate(tmpl)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-[11px] font-bold transition-colors"
                    >
                      {tmpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              {targetAudience !== 'cadre' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Thể loại thông báo</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="class">Thông báo lớp học chung</option>
                    <option value="daily_homework">Báo bài hàng ngày (Lớp phó học tập)</option>
                    <option value="urgent">Thông báo khẩn cấp</option>
                    <option value="exam">Lịch kiểm tra & thi thử</option>
                    <option value="parent_meeting">Họp phụ huynh</option>
                    <option value="activity">Hoạt động ngoại khóa / Thiện nguyện</option>
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tiêu đề thông báo</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Triệu tập họp Ban Cán Sự Lớp đầu tuần..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nội dung chi tiết & Nhiệm vụ</label>
                <textarea
                  rows={5}
                  placeholder="Ghi rõ thời gian, phân công cho Lớp trưởng, Lớp phó, Tổ trưởng..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 leading-relaxed font-normal"
                  required
                />
              </div>

              {/* Upload Multiple Photos from Phone or Computer */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 block">
                    Đính kèm nhiều hình ảnh thông báo / đề cương / lịch thi ({imageUrls.length} ảnh)
                  </label>
                  {imageUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setImageUrls([])}
                      className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa tất cả
                    </button>
                  )}
                </div>

                <input
                  ref={createFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleImageFileSelect(e, 'create')}
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => createFileInputRef.current?.click()}
                    disabled={isUploadingCreateImg}
                    className="px-3 py-2.5 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {isUploadingCreateImg && imgUploadProgress
                        ? `Đang tải ${imgUploadProgress.done}/${imgUploadProgress.total} ảnh...`
                        : isUploadingCreateImg
                        ? 'Đang xử lý ảnh...'
                        : '+ Chọn 1 hoặc nhiều ảnh từ Máy / ĐT'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customImageUrlInput}
                      onChange={(e) => setCustomImageUrlInput(e.target.value)}
                      placeholder="Hoặc dán link ảnh (https://...)"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customImageUrlInput.trim()) {
                          setImageUrls((prev) => [...prev, customImageUrlInput.trim()]);
                          setCustomImageUrlInput('');
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shrink-0"
                    >
                      Thêm
                    </button>
                  </div>
                </div>

                {imageUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {imageUrls.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-slate-200 bg-white h-28 group"
                      >
                        <CloudImage
                          src={url}
                          alt={`Ảnh thông báo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-black/75 hover:bg-red-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Multiple Video Clips from Phone or Computer */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-indigo-600" />
                    Đính kèm Video / Clip từ Máy tính, Điện thoại hoặc Link ({videoUrls.length} clip)
                  </label>
                  {videoUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setVideoUrls([])}
                      className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa tất cả clip
                    </button>
                  )}
                </div>

                <input
                  ref={createVideoInputRef}
                  type="file"
                  accept="video/*,video/mp4,video/webm,video/quicktime"
                  multiple
                  onChange={(e) => handleVideoFileSelect(e, 'create')}
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => createVideoInputRef.current?.click()}
                    disabled={isUploadingCreateVideo}
                    className="px-3 py-2.5 rounded-xl border-2 border-dashed border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Video className="w-4 h-4 shrink-0" />
                    <span>
                      {isUploadingCreateVideo && videoUploadProgress
                        ? `Đang tải clip ${videoUploadProgress.current}/${videoUploadProgress.total} (${videoUploadProgress.percent}%)`
                        : isUploadingCreateVideo
                        ? 'Đang tải clip lên...'
                        : '+ Tải clip từ Máy tính / Điện thoại'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customVideoUrlInput}
                      onChange={(e) => setCustomVideoUrlInput(e.target.value)}
                      placeholder="Hoặc dán link Video / YouTube / Drive..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customVideoUrlInput.trim()) {
                          setVideoUrls((prev) => [...prev, customVideoUrlInput.trim()]);
                          setCustomVideoUrlInput('');
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shrink-0 cursor-pointer"
                    >
                      Thêm clip
                    </button>
                  </div>
                </div>

                {isUploadingCreateVideo && videoUploadProgress && (
                  <div className="w-full bg-indigo-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full transition-all duration-200"
                      style={{ width: `${Math.max(6, videoUploadProgress.percent)}%` }}
                    />
                  </div>
                )}

                <p className="text-[11px] text-slate-500">
                  Hỗ trợ tệp video (.mp4, .mov, .webm tối đa 35MB/clip) hoặc dán link YouTube, Google Drive.
                </p>

                {videoUrls.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {videoUrls.map((vUrl, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-indigo-200 bg-slate-950"
                      >
                        <VideoClipPlayer
                          url={vUrl}
                          title={`Clip ${idx + 1}`}
                          iframeClassName="w-full h-36 border-0"
                          videoClassName="w-full h-36 object-contain bg-slate-950"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setVideoUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-black/80 hover:bg-red-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {uploadError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  Ghim thông báo lên đầu bảng tin
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={sendSmsNotification}
                    onChange={(e) => setSendSmsNotification(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  Gửi SMS/App đồng thời cho {targetAudience === 'cadre' ? 'toàn bộ Ban Cán Sự' : `${students.length} phụ huynh`}
                </label>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isUploadingCreateImg || isUploadingCreateVideo || isSavingAnnouncement}
                  className={`px-5 py-2 rounded-xl text-white font-bold shadow-md flex items-center gap-1.5 disabled:opacity-60 ${
                    targetAudience === 'cadre'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSavingAnnouncement ? 'Đang lưu đám mây...' : 'Phát hành thông báo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ANNOUNCEMENT MODAL (GVCN) */}
      {editingAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative my-auto border border-slate-100">
            <button
              onClick={() => setEditingAnnouncement(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 pb-3 border-b mb-4">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                <Edit2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Chỉnh Sửa Thông Báo Lớp 12A7
                </h3>
                <p className="text-xs text-slate-500">
                  Cập nhật tiêu đề, nội dung và phân loại thông báo
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              {/* Audience Switcher */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="font-extrabold text-xs text-slate-700 block mb-2">
                  Đối tượng tiếp nhận thông báo:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditTargetAudience('all')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                      editTargetAudience === 'all'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" /> Toàn thể Lớp & Phụ huynh
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditTargetAudience('cadre')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                      editTargetAudience === 'cadre'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Crown className="w-4 h-4" /> Ban Cán Sự Lớp (9 Bạn)
                    </div>
                  </button>
                </div>
              </div>

              {/* Type selector */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Loại thông báo:</label>
                <select
                  value={editType}
                  onChange={(e) => setTypeEdit(e.target.value as Announcement['type'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white text-slate-900"
                >
                  <option value="class">Thông báo chung của lớp</option>
                  <option value="cadre">Chỉ đạo Ban cán sự lớp</option>
                  <option value="daily_homework">Báo bài hàng ngày (Lớp phó học tập)</option>
                  <option value="urgent">Thông báo khẩn cấp</option>
                  <option value="exam">Lịch kiểm tra / Thi học kỳ</option>
                  <option value="parent_meeting">Họp phụ huynh</option>
                  <option value="activity">Hoạt động ngoại khóa / Thiện nguyện</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tiêu đề thông báo:</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm text-slate-900 bg-white"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nội dung chi tiết & Nhiệm vụ:</label>
                <textarea
                  rows={5}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 leading-relaxed font-normal bg-white text-slate-800"
                  required
                />
              </div>

              {/* Upload Multiple Photos in Edit Modal */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 block">
                    Hình ảnh đính kèm ({editImageUrls.length} ảnh):
                  </label>
                  {editImageUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setEditImageUrls([])}
                      className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa tất cả
                    </button>
                  )}
                </div>

                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleImageFileSelect(e, 'edit')}
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isUploadingEditImg}
                    className="px-3 py-2.5 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {isUploadingEditImg && imgUploadProgress
                        ? `Đang tải ${imgUploadProgress.done}/${imgUploadProgress.total} ảnh...`
                        : isUploadingEditImg
                        ? 'Đang tải ảnh...'
                        : '+ Thêm nhiều ảnh từ Máy / ĐT'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editCustomImageUrlInput}
                      onChange={(e) => setEditCustomImageUrlInput(e.target.value)}
                      placeholder="Hoặc dán link ảnh (https://...)"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (editCustomImageUrlInput.trim()) {
                          setEditImageUrls((prev) => [...prev, editCustomImageUrlInput.trim()]);
                          setEditCustomImageUrlInput('');
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shrink-0"
                    >
                      Thêm
                    </button>
                  </div>
                </div>

                {editImageUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {editImageUrls.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-slate-200 bg-white h-28"
                      >
                        <CloudImage
                          src={url}
                          alt={`Xem trước ảnh ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditImageUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-black/75 hover:bg-red-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Multiple Video Clips in Edit Modal */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-indigo-600" />
                    Video / Clip đính kèm ({editVideoUrls.length} clip):
                  </label>
                  {editVideoUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setEditVideoUrls([])}
                      className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa tất cả clip
                    </button>
                  )}
                </div>

                <input
                  ref={editVideoInputRef}
                  type="file"
                  accept="video/*,video/mp4,video/webm,video/quicktime"
                  multiple
                  onChange={(e) => handleVideoFileSelect(e, 'edit')}
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => editVideoInputRef.current?.click()}
                    disabled={isUploadingEditVideo}
                    className="px-3 py-2.5 rounded-xl border-2 border-dashed border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Video className="w-4 h-4 shrink-0" />
                    <span>
                      {isUploadingEditVideo && videoUploadProgress
                        ? `Đang tải clip ${videoUploadProgress.current}/${videoUploadProgress.total} (${videoUploadProgress.percent}%)`
                        : isUploadingEditVideo
                        ? 'Đang tải clip...'
                        : '+ Tải thêm clip từ Máy / ĐT'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editCustomVideoUrlInput}
                      onChange={(e) => setEditCustomVideoUrlInput(e.target.value)}
                      placeholder="Hoặc dán link Video / YouTube / Drive..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (editCustomVideoUrlInput.trim()) {
                          setEditVideoUrls((prev) => [...prev, editCustomVideoUrlInput.trim()]);
                          setEditCustomVideoUrlInput('');
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shrink-0 cursor-pointer"
                    >
                      Thêm clip
                    </button>
                  </div>
                </div>

                {isUploadingEditVideo && videoUploadProgress && (
                  <div className="w-full bg-indigo-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full transition-all duration-200"
                      style={{ width: `${Math.max(6, videoUploadProgress.percent)}%` }}
                    />
                  </div>
                )}

                {editVideoUrls.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {editVideoUrls.map((vUrl, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-indigo-200 bg-slate-950"
                      >
                        <VideoClipPlayer
                          url={vUrl}
                          title={`Clip ${idx + 1}`}
                          iframeClassName="w-full h-36 border-0"
                          videoClassName="w-full h-36 object-contain bg-slate-950"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditVideoUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-black/80 hover:bg-red-600 text-white text-[10px] font-bold flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {uploadError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editIsPinned}
                    onChange={(e) => setEditIsPinned(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  Ghim thông báo lên đầu bảng tin
                </label>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAnnouncement(null)}
                  className="px-4 py-2 rounded-xl border text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isUploadingEditImg || isUploadingEditVideo || isSavingAnnouncement}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSavingAnnouncement ? 'Đang lưu đám mây...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL FOR MULTIPLE IMAGES */}
      {lightboxState && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxState(null)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white mb-3 px-2">
              <div className="text-xs sm:text-sm font-bold truncate max-w-xl">
                {lightboxState.title} ({lightboxState.currentIndex + 1}/
                {lightboxState.images.length})
              </div>
              <button
                onClick={() => setLightboxState(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center min-h-[50vh] max-h-[78vh]">
              {lightboxState.images.length > 1 && (
                <button
                  onClick={() =>
                    setLightboxState((prev) =>
                      prev
                        ? {
                            ...prev,
                            currentIndex:
                              (prev.currentIndex - 1 + prev.images.length) %
                              prev.images.length,
                          }
                        : null
                    )
                  }
                  className="absolute left-2 z-10 p-2.5 rounded-full bg-black/65 hover:bg-black text-white cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <CloudImage
                src={lightboxState.images[lightboxState.currentIndex]}
                alt="Ảnh phóng to"
                className="max-h-[76vh] max-w-full object-contain rounded-2xl shadow-2xl"
              />

              {lightboxState.images.length > 1 && (
                <button
                  onClick={() =>
                    setLightboxState((prev) =>
                      prev
                        ? {
                            ...prev,
                            currentIndex: (prev.currentIndex + 1) % prev.images.length,
                          }
                        : null
                    )
                  }
                  className="absolute right-2 z-10 p-2.5 rounded-full bg-black/65 hover:bg-black text-white cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {lightboxState.images.length > 1 && (
              <div className="flex items-center gap-2 mt-4 overflow-x-auto max-w-full pb-1">
                {lightboxState.images.map((thumb, idx) => (
                  <button
                    key={idx}
                    onClick={() =>
                      setLightboxState((prev) =>
                        prev ? { ...prev, currentIndex: idx } : null
                      )
                    }
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      idx === lightboxState.currentIndex
                        ? 'border-amber-400 scale-105'
                        : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <CloudImage src={thumb} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deletingAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-slate-900 mb-1">
              Xóa Thông Báo Này?
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Bạn có chắc muốn xóa thông báo: <strong>"{deletingAnnouncement.title}"</strong>? Thao tác này sẽ gỡ thông báo khỏi bảng tin của cả lớp.
            </p>

            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setDeletingAnnouncement(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 text-xs"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md"
              >
                Đồng ý xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 border border-emerald-400">
          <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          <span className="font-bold text-xs sm:text-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
