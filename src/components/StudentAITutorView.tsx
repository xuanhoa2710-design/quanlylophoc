import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getVietnamTimeStr } from '../utils/timeUtils';
import { Student } from '../types';
import {
  Bot,
  Sparkles,
  Send,
  BookOpen,
  GraduationCap,
  Users,
  Compass,
  Lightbulb,
  Copy,
  Check,
  User,
  TrendingUp,
  RefreshCw,
  Flame,
  Lock,
  KeyRound,
  ShieldCheck,
  Trash2,
  Camera,
  X,
  AlertTriangle,
  Brain,
  ClipboardCheck,
  ListChecks,
  Zap,
} from 'lucide-react';
import { StudentPrivacyGuard } from './StudentPrivacyGuard';
import { StudentPasswordModal } from './StudentPasswordModal';
import { RichTutorMessage } from './RichTutorMessage';
import { resolveApiEndpoint } from '../utils/aiClient';
import { compressImageFileToDataUrl } from '../utils/imageUtils';
import { buildComprehensiveTutorAnswer } from '../utils/tutorKnowledgeBase';
import { sanitizeTeacherPronouns } from '../utils/teacherSanitizer';

export type TutorModeId = 'step_by_step' | 'socratic' | 'summary' | 'quiz' | 'review' | 'career';

export interface TutorCareerContext {
  hollandCode: string;
  topDimensions: string[];
  topMajors: string[];
}

export interface StudentAITutorViewProps {
  onOpenCareerQuiz?: () => void;
  pendingPrompt?: {
    text: string;
    careerContext?: TutorCareerContext;
    nonce: number;
  } | null;
  onConsumePendingPrompt?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  imageUrl?: string;
  subjectTag?: string;
  modeTag?: string;
  modelUsed?: string;
  isOfflineFallback?: boolean;
  isError?: boolean;
  retryPayload?: {
    question: string;
    imageUrl?: string;
    mode: TutorModeId;
  };
}

const SUBJECT_MODES = [
  { id: 'Tất cả môn', label: 'Tất cả môn' },
  { id: 'Hóa học (Thầy Hòa)', label: '🧪 Hóa học (Thầy Hòa)' },
  { id: 'Toán học (Thầy Thanh)', label: '📐 Toán học' },
  { id: 'Vật lý (Thầy Tèo)', label: '⚡ Vật lý' },
  { id: 'Tiếng Anh (Cô Thảo)', label: '🇬🇧 Tiếng Anh' },
  { id: 'Ngữ văn (Cô Đào)', label: '📖 Ngữ văn' },
  { id: 'Lịch sử (Thầy Thiện)', label: '🏛️ Lịch sử' },
  { id: 'GDKT-PL (Cô Vân Anh)', label: '⚖️ GDKT-PL' },
  { id: 'Tin học (Cô Tình)', label: '💻 Tin học' },
  { id: 'Tư vấn Đại học 2027', label: '🎓 Tư vấn Đại học' },
];

const TUTOR_MODES: {
  id: TutorModeId;
  label: string;
  shortDesc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'step_by_step', label: 'Giải chi tiết', shortDesc: 'Từng bước rõ ràng', icon: BookOpen },
  { id: 'socratic', label: 'Gợi ý tư duy', shortDesc: 'Tự suy luận ra đáp án', icon: Brain },
  { id: 'summary', label: 'Tóm tắt & Mẹo thi', shortDesc: 'Ngắn gọn, dễ nhớ', icon: Zap },
  { id: 'quiz', label: 'Tạo 3 câu luyện tập', shortDesc: 'Trắc nghiệm có đáp án', icon: ListChecks },
  { id: 'review', label: 'Chấm bài làm', shortDesc: 'Sửa lỗi từ ảnh/văn bản', icon: ClipboardCheck },
  { id: 'career', label: 'Hướng nghiệp ĐH', shortDesc: 'Chọn ngành & trường TP.HCM', icon: Compass },
];

const FOLLOW_UP_ACTIONS: { label: string; mode: TutorModeId; buildPrompt: () => string }[] = [
  {
    label: 'Giải thích dễ hiểu hơn',
    mode: 'step_by_step',
    buildPrompt: () => 'Thầy ơi, giải thích lại phần trên thật ngắn gọn, dễ hiểu hơn kèm 1 ví dụ gần gũi giúp em nhé!',
  },
  {
    label: 'Tạo 3 câu trắc nghiệm',
    mode: 'quiz',
    buildPrompt: () => 'Tạo giúp em 3 câu trắc nghiệm bám sát đề TN THPT 2027 về đúng nội dung vừa trao đổi (kèm đáp án ở cuối)!',
  },
  {
    label: 'Mẹo tránh bẫy đề thi',
    mode: 'summary',
    buildPrompt: () => 'Tóm tắt nhanh công thức cần nhớ và 3 bẫy dễ sai nhất khi làm bài về nội dung trên giúp em!',
  },
];

export const StudentAITutorView: React.FC<StudentAITutorViewProps> = ({
  onOpenCareerQuiz,
  pendingPrompt,
  onConsumePendingPrompt,
}) => {
  const {
    currentStudent,
    students,
    isStudentUnlocked,
    lockStudent,
  } = useApp();

  const student = currentStudent || students?.[0];
  const studentId = student?.id || 'hs-27';

  const [inputMessage, setInputMessage] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('Tất cả môn');
  const [tutorMode, setTutorMode] = useState<TutorModeId>('step_by_step');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [confirmClearChat, setConfirmClearChat] = useState(false);
  const [careerContextState, setCareerContextState] = useState<TutorCareerContext | null>(null);
  const homeworkImageInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const createWelcomeMessage = (stu?: Student): ChatMessage => ({
    id: `welcome-${stu?.id || 'default'}`,
    sender: 'ai',
    text: `Chào em **${stu?.name || 'học sinh 12A7'}**! Thầy là **Gia Sư AI 12A7**, luôn sẵn sàng đồng hành cùng em ôn thi Tốt nghiệp THPT 2027.

- **Chọn chế độ học** ngay bên dưới: *Giải chi tiết*, *Gợi ý tư duy*, *Tóm tắt & Mẹo thi*, *Tạo 3 câu luyện tập*, *Chấm bài làm*, hoặc *Hướng nghiệp ĐH*.
- **Gửi ảnh bài tập siêu nhanh:** Chụp từ điện thoại, kéo thả hoặc nhấn **Ctrl+V** dán thẳng ảnh đề bài vào ô chat.
- **Kết nối trắc nghiệm ngành nghề:** Làm bài test Holland để Thầy tư vấn chọn ngành & trường Đại học TP.HCM sát nhất với bảng điểm của em.

Em chọn môn học rồi gõ câu hỏi để bắt đầu nhé!`,
    timestamp: getVietnamTimeStr(),
  });

  const loadSavedMessages = (id: string, stu?: Student): ChatMessage[] => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? window.localStorage?.getItem('a7_student_ai_chat_' + id)
          : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(-30);
        }
      }
    } catch {
      // ignore
    }
    return [createWelcomeMessage(stu)];
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadSavedMessages(studentId, student)
  );

  useEffect(() => {
    setMessages(loadSavedMessages(studentId, student));
    setConfirmClearChat(false);
    // Load latest career quiz result for this student if available
    try {
      const rawQuiz = window.localStorage?.getItem('a7_career_quiz_' + studentId);
      if (rawQuiz) {
        const parsed = JSON.parse(rawQuiz);
        if (parsed?.hollandCode && Array.isArray(parsed.topDimensions)) {
          setCareerContextState({
            hollandCode: parsed.hollandCode,
            topDimensions: parsed.topDimensions,
            topMajors: parsed.topMajorIds || [],
          });
          return;
        }
      }
    } catch {
      // ignore
    }
    setCareerContextState(null);
  }, [studentId]);

  // Persist messages safely without overflowing 5MB localStorage with large base64 images
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const slimMessages = messages.slice(-24).map((m) => ({
          id: m.id,
          sender: m.sender,
          text: m.text,
          timestamp: m.timestamp,
          subjectTag: m.subjectTag,
          modeTag: m.modeTag,
          modelUsed: m.modelUsed,
          isOfflineFallback: m.isOfflineFallback,
          // Keep tiny images only; omit large homework photos from localStorage so history always saves
          imageUrl:
            m.imageUrl && m.imageUrl.length < 40000 ? m.imageUrl : undefined,
        }));
        window.localStorage.setItem(
          'a7_student_ai_chat_' + studentId,
          JSON.stringify(slimMessages)
        );
      }
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [messages, studentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-run prompt coming from CareerQuizView
  useEffect(() => {
    if (pendingPrompt && pendingPrompt.text) {
      if (pendingPrompt.careerContext) {
        setCareerContextState(pendingPrompt.careerContext);
      }
      setSelectedSubject('Tư vấn Đại học 2027');
      setTutorMode('career');
      void handleSendMessage(
        pendingPrompt.text,
        'career',
        pendingPrompt.careerContext || careerContextState
      );
      if (onConsumePendingPrompt) onConsumePendingPrompt();
    }
  }, [pendingPrompt?.nonce]);

  const processHomeworkImageFile = async (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageFileToDataUrl(file, 1400, 0.85);
      setAttachedImage(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          setAttachedImage(ev.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadHomeworkImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await processHomeworkImageFile(file);
    } finally {
      e.target.value = '';
    }
  };

  const handlePasteInInput = async (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          await processHomeworkImageFile(file);
          return;
        }
      }
    }
  };

  const handleDropImage = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await processHomeworkImageFile(file);
    }
  };

  const handleConfirmClearChat = () => {
    const reset = [createWelcomeMessage(student)];
    setMessages(reset);
    setConfirmClearChat(false);
    try {
      window.localStorage?.setItem('a7_student_ai_chat_' + studentId, JSON.stringify(reset));
    } catch {
      // ignore
    }
  };

  const quickPrompts = [
    `Giải thích chuyên đề Este - Lipit môn Hóa học 12 thật dễ hiểu`,
    `Tóm tắt công thức khảo sát hàm số & Tích phân Toán 12`,
    `Phân tích điểm số (${student?.currentGpa ?? 8.0}đ) & lộ trình bứt phá 8.5+`,
    `Tìm bạn học "Đôi bạn cùng tiến" trong lớp 12A7 hỗ trợ em`,
    `Tư vấn ngành nghề & trường ĐH cho ước mơ: ${student?.dreamCareer || 'Đại học'}`,
  ];

  const handleShowOfflineStudyGuide = (question: string) => {
    const guideText = sanitizeTeacherPronouns(
      buildComprehensiveTutorAnswer(
        question,
        {
          name: student?.name,
          group: student?.group,
          currentGpa: student?.currentGpa,
          examSubject1: student?.examSubject1,
          examSubject2: student?.examSubject2,
          dreamCareer: student?.dreamCareer,
          scores: student?.scores,
        },
        selectedSubject
      )
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `offline-${Date.now()}`,
        sender: 'ai',
        text: guideText,
        timestamp: getVietnamTimeStr(),
        isOfflineFallback: true,
        modeTag: 'Sổ tay ngoại tuyến',
      },
    ]);
  };

  const handleSendMessage = async (
    customText?: string,
    overrideMode?: TutorModeId,
    overrideCareerCtx?: TutorCareerContext | null,
    overrideImage?: string | null
  ) => {
    const activeMode = overrideMode || tutorMode;
    const activeCareer = overrideCareerCtx !== undefined ? overrideCareerCtx : careerContextState;
    const currentImage = overrideImage !== undefined ? overrideImage : attachedImage;
    const textToSend = (customText ?? inputMessage).trim();

    if ((!textToSend && !currentImage) || isLoading) return;

    const effectiveQuestion =
      textToSend ||
      (activeMode === 'review'
        ? `Thầy ơi, chấm và sửa giúp em bài làm trong ảnh đính kèm (Môn: ${selectedSubject}) nhé!`
        : `Thầy ơi, hướng dẫn giải chi tiết bài tập trong ảnh đính kèm (Môn: ${selectedSubject}) nhé!`);

    const modeMeta = TUTOR_MODES.find((m) => m.id === activeMode);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: effectiveQuestion,
      timestamp: getVietnamTimeStr(),
      imageUrl: currentImage || undefined,
      subjectTag: selectedSubject !== 'Tất cả môn' ? selectedSubject : undefined,
      modeTag: modeMeta?.label,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputMessage('');
    if (overrideImage === undefined) setAttachedImage(null);
    setIsLoading(true);

    try {
      const response = await fetch(resolveApiEndpoint('/api/ai/student-tutor'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: effectiveQuestion,
          selectedSubject,
          tutorMode: activeMode,
          careerContext: activeCareer,
          imageBase64: currentImage || undefined,
          mimeType: 'image/jpeg',
          studentInfo: {
            name: student?.name,
            group: student?.group,
            currentGpa: student?.currentGpa,
            dreamCareer: student?.dreamCareer,
            examSubject1: student?.examSubject1,
            examSubject2: student?.examSubject2,
            strengths: student?.strengths,
            weaknesses: student?.weaknesses,
            scores: student?.scores,
          },
          conversationHistory: nextHistory.slice(0, -1),
        }),
      });

      const rawText = await response.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (response.ok && data?.text) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: sanitizeTeacherPronouns(data.text),
            timestamp: getVietnamTimeStr(),
            modeTag: modeMeta?.label,
            modelUsed: data.modelUsed,
          },
        ]);
      } else {
        const isStaticHost = response.status === 404 || response.status === 405;
        const errMsg = isStaticHost
          ? 'Trang web tĩnh hiện tại (như GitHub Pages) không có máy chủ Backend để gọi Gia Sư AI trực tuyến. Em có thể mở ứng dụng trên máy chủ AI Studio / Cloud Run để dùng AI giải bài trực tiếp, hoặc bấm "Xem gợi ý sổ tay ngoại tuyến" bên dưới.'
          : data?.error ||
            `Chưa thể kết nối Gia sư AI (HTTP ${response.status}). Em vui lòng thử lại sau ít giây nhé.`;

        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'ai',
            text: errMsg,
            timestamp: getVietnamTimeStr(),
            isError: true,
            retryPayload: {
              question: effectiveQuestion,
              imageUrl: currentImage || undefined,
              mode: activeMode,
            },
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: 'Kết nối mạng bị gián đoạn khi gọi Gia sư AI. Em kiểm tra Internet rồi bấm "Thử lại" hoặc xem sổ tay ngoại tuyến bên dưới nhé.',
          timestamp: getVietnamTimeStr(),
          isError: true,
          retryPayload: {
            question: effectiveQuestion,
            imageUrl: currentImage || undefined,
            mode: activeMode,
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFindPeerTutor = () => {
    const topPeers = (students || [])
      .filter((s) => s.id !== student?.id)
      .sort((a, b) => (b.currentGpa ?? 0) - (a.currentGpa ?? 0))
      .slice(0, 4);

    const promptText = `Em muốn tìm bạn học "Đôi bạn cùng tiến" trong lớp 12A7 để cùng nhau ôn thi. Thầy gợi ý giúp em nhé! (Các bạn giỏi trong lớp có: ${topPeers.map((p) => `${p.name} - Tổ ${p.group}`).join(', ')})`;
    void handleSendMessage(promptText, 'step_by_step');
  };

  if (!student) return null;

  if (!isStudentUnlocked(student.id)) {
    return (
      <StudentPrivacyGuard
        student={student}
        title={`Gia Sư AI của ${student.name}`}
        subtitle="Lịch sử các câu hỏi, bài tập và thắc mắc bạn từng trao đổi với Gia sư AI đã được khóa bảo mật."
      />
    );
  }

  const lastAiMsgIndex = (() => {
    for (let idx = messages.length - 1; idx >= 0; idx--) {
      if (messages[idx].sender === 'ai' && !messages[idx].isError && idx > 0) return idx;
    }
    return -1;
  })();

  return (
    <div className="space-y-5">
      {/* Student AI Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden border border-indigo-600/50">
        <div className="absolute -right-10 -top-10 w-60 h-60 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
              <Bot className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Gia Sư & Cố Vấn Học Tập AI 12A7
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-black">
                  Thông minh • 24/7
                </span>
              </div>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1 max-w-2xl leading-relaxed">
                Giải bài tập từng bước, tạo câu hỏi luyện tập, chấm bài qua ảnh chụp và tư vấn ngành nghề ĐH 2027
              </p>

              <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 font-semibold">
                  <User className="w-3.5 h-3.5 text-amber-300" />
                  <strong>{student.name}</strong> • Tổ {student.group}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
                  ĐTB: <strong>{student.currentGpa}đ</strong>
                </span>
                {careerContextState?.hollandCode && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-teal-400/25 border border-teal-300/40 font-bold text-teal-100">
                    <Compass className="w-3.5 h-3.5 text-teal-200" />
                    Mã Holland: {careerContextState.hollandCode}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center lg:self-center shrink-0">
            <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wider flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" /> Slogan 12A7
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5 italic">
              "Dream Big And Dare To Fail"
            </div>
          </div>
        </div>

        {/* 4 Quick Launcher Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-white/15 text-xs">
          <button
            type="button"
            onClick={() =>
              void handleSendMessage(
                `Thầy ơi, hướng dẫn em phương pháp giải bài tập Este - Lipit môn Hóa học 12 của Thầy Hòa nhé!`,
                'step_by_step'
              )
            }
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <BookOpen className="w-4 h-4 shrink-0" /> Giải bài tập
            </div>
            <p className="text-[10px] text-indigo-100 mt-0.5">Toán, Lý, Hóa, Anh, Văn...</p>
          </button>

          <button
            type="button"
            onClick={() =>
              void handleSendMessage(
                `Dựa vào bảng điểm hiện tại của em (${student.currentGpa}đ), lập lộ trình bứt phá đạt 8.5+ thi TN THPT 2027!`,
                'summary'
              )
            }
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 font-bold text-emerald-300">
              <TrendingUp className="w-4 h-4 shrink-0" /> Lộ trình 8.5+
            </div>
            <p className="text-[10px] text-indigo-100 mt-0.5">Cá nhân hóa theo điểm số</p>
          </button>

          <button
            type="button"
            onClick={handleFindPeerTutor}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 font-bold text-pink-300">
              <Users className="w-4 h-4 shrink-0" /> Đôi bạn cùng tiến
            </div>
            <p className="text-[10px] text-indigo-100 mt-0.5">Ghép nhóm học trong 12A7</p>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenCareerQuiz) {
                onOpenCareerQuiz();
              } else {
                void handleSendMessage(
                  `Tư vấn ngành học và trường Đại học TP.HCM phù hợp với ước mơ ${student.dreamCareer || 'của em'}!`,
                  'career'
                );
              }
            }}
            className="p-3 rounded-2xl bg-teal-500/30 hover:bg-teal-500/40 border border-teal-300/30 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 font-bold text-cyan-200">
              <GraduationCap className="w-4 h-4 shrink-0" /> Trắc nghiệm ngành
            </div>
            <p className="text-[10px] text-teal-50 mt-0.5">Khám phá Holland & ĐH TP.HCM</p>
          </button>
        </div>
      </div>

      {/* Main Chat Card */}
      <div
        className={`bg-white rounded-3xl border shadow-xs flex flex-col h-[700px] overflow-hidden transition-all ${
          isDraggingImage ? 'border-purple-500 ring-4 ring-purple-100' : 'border-slate-200'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingImage(true);
        }}
        onDragLeave={() => setIsDraggingImage(false)}
        onDrop={handleDropImage}
      >
        {/* Chat Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-2xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                Trợ Lý Học Tập 12A7
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </h3>
              <p className="text-[11px] text-slate-500">
                Hỗ trợ chụp / kéo thả / Ctrl+V dán ảnh bài tập trực tiếp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {student.pinCode ? (
              <div className="flex items-center gap-1 bg-white border border-purple-200 px-2 py-1 rounded-xl">
                <span className="text-[11px] font-bold text-purple-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" /> PIN
                </span>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <KeyRound className="w-3 h-3" /> Đổi
                </button>
                <button
                  type="button"
                  onClick={() => lockStudent(student.id)}
                  className="px-2 py-0.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Lock className="w-3 h-3" /> Khóa
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" /> Đặt pass
              </button>
            )}

            {confirmClearChat ? (
              <div className="flex items-center gap-1 bg-red-50 border border-red-200 px-2 py-1 rounded-xl">
                <span className="text-[10px] font-bold text-red-700">Xóa lịch sử?</span>
                <button
                  type="button"
                  onClick={handleConfirmClearChat}
                  className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                >
                  Xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearChat(false)}
                  className="px-2 py-0.5 rounded-lg bg-white text-slate-600 text-[10px] font-bold border border-slate-200 cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearChat(true)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                title="Xóa lịch sử trò chuyện"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Teaching Mode Selector Bar */}
        <div className="px-3.5 py-2 border-b border-slate-100 bg-indigo-50/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] font-black text-indigo-700 uppercase tracking-wide shrink-0 mr-1">
            Chế độ:
          </span>
          {TUTOR_MODES.map((m) => {
            const Icon = m.icon;
            const active = tutorMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setTutorMode(m.id)}
                title={m.shortDesc}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white hover:bg-indigo-50 text-slate-700 border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Subject Mode Selector Bar */}
        <div className="px-3.5 py-1.5 border-b border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] font-bold text-slate-400 shrink-0 mr-1">Môn:</span>
          {SUBJECT_MODES.map((sub) => {
            const isSelected = selectedSubject === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubject(sub.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 text-xs">
          {messages.map((msg, msgIdx) => {
            const isUser = msg.sender === 'user';

            return (
              <div key={msg.id} className="space-y-1.5">
                <div
                  className={`flex gap-2.5 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs shadow-xs ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : msg.isError
                        ? 'bg-red-500 text-white'
                        : 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white'
                    }`}
                  >
                    {isUser ? (
                      student.name.slice(-1)
                    ) : msg.isError ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  <div
                    className={`rounded-2xl p-3.5 sm:p-4 leading-relaxed shadow-2xs relative group max-w-[88%] sm:max-w-full ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : msg.isError
                        ? 'bg-red-50 text-red-900 border border-red-200 rounded-tl-none'
                        : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-none'
                    }`}
                  >
                    {(msg.subjectTag || msg.modeTag) && (
                      <div className="mb-1.5 flex flex-wrap items-center gap-1">
                        {msg.subjectTag && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isUser ? 'bg-blue-700 text-blue-100' : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {msg.subjectTag}
                          </span>
                        )}
                        {msg.modeTag && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isUser
                                ? 'bg-white/20 text-white'
                                : msg.isOfflineFallback
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {msg.modeTag}
                          </span>
                        )}
                      </div>
                    )}

                    {msg.imageUrl && (
                      <div className="mb-2.5">
                        <img
                          src={msg.imageUrl}
                          alt="Ảnh đề bài tập"
                          onClick={() => setZoomedImage(msg.imageUrl || null)}
                          className="max-h-56 rounded-xl border border-white/25 object-contain bg-white cursor-zoom-in"
                          title="Chạm để phóng to ảnh"
                        />
                      </div>
                    )}

                    {isUser ? (
                      <div className="whitespace-pre-wrap text-[13px] leading-relaxed">
                        {msg.text}
                      </div>
                    ) : msg.isError ? (
                      <div className="space-y-2.5">
                        <p className="text-[12.5px] font-medium leading-relaxed">{msg.text}</p>
                        {msg.retryPayload && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleSendMessage(
                                  msg.retryPayload!.question,
                                  msg.retryPayload!.mode,
                                  undefined,
                                  msg.retryPayload!.imageUrl || null
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" /> Thử lại
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleShowOfflineStudyGuide(msg.retryPayload!.question)
                              }
                              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-bold cursor-pointer"
                            >
                              Xem sổ tay ngoại tuyến
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <RichTutorMessage content={msg.text} />
                    )}

                    <div
                      className={`mt-2 flex items-center justify-between gap-3 text-[10px] ${
                        isUser ? 'text-blue-200' : 'text-slate-400'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {!isUser && !msg.isError && (
                        <button
                          type="button"
                          onClick={() => handleCopyText(msg.id, msg.text)}
                          className="opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-700 flex items-center gap-1 cursor-pointer"
                          title="Sao chép câu trả lời"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" /> Đã sao chép
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Sao chép
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Follow-Up Action Chips under latest AI reply */}
                {msgIdx === lastAiMsgIndex && !isLoading && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-10">
                    {FOLLOW_UP_ACTIONS.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => void handleSendMessage(act.buildPrompt(), act.mode)}
                        className="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10.5px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-indigo-500" />
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-2.5 max-w-xl mr-auto animate-pulse">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-2 text-xs font-medium">
                <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                <span>Gia sư AI 12A7 đang phân tích và soạn lời giải theo chế độ "{TUTOR_MODES.find((m) => m.id === tutorMode)?.label}"...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3.5 py-2 border-t border-slate-100 bg-slate-50/50 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Gợi ý:
          </span>
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => void handleSendMessage(p)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-white hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 border border-slate-200 text-slate-600 whitespace-nowrap transition-colors font-semibold shrink-0 cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Attached Homework Image Preview */}
        {attachedImage && (
          <div className="px-4 py-2 bg-purple-50/90 border-t border-purple-200 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <img
                src={attachedImage}
                alt="Preview bài tập"
                onClick={() => setZoomedImage(attachedImage)}
                className="w-12 h-12 rounded-xl object-cover border border-purple-300 bg-white cursor-zoom-in"
              />
              <div className="text-xs">
                <div className="font-bold text-purple-950">
                  Đã đính kèm ảnh đề bài ({selectedSubject})
                </div>
                <div className="text-[11px] text-purple-700">
                  Nhấn "Gửi" để Gia sư AI đọc đề trong ảnh và xử lý theo chế độ đã chọn
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              className="p-1.5 rounded-xl bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 border border-purple-200 cursor-pointer"
              title="Xóa ảnh đính kèm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <input
          ref={homeworkImageInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadHomeworkImage}
          className="hidden"
        />

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendMessage();
          }}
          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={() => homeworkImageInputRef.current?.click()}
            className="px-3 py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            title="Chụp, tải hoặc dán ảnh bài tập"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">Ảnh đề</span>
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onPaste={handlePasteInInput}
            placeholder={`Hỏi bài ${selectedSubject} hoặc dán ảnh (Ctrl+V)...`}
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-500 text-xs font-medium"
          />

          <button
            type="submit"
            disabled={(!inputMessage.trim() && !attachedImage) || isLoading}
            className="px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Gửi</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Image Zoom Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-w-4xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              className="self-end mb-2 px-3 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" /> Đóng
            </button>
            <img
              src={zoomedImage}
              alt="Ảnh đề bài phóng to"
              className="max-w-full max-h-[82vh] object-contain rounded-xl bg-white shadow-2xl"
            />
          </div>
        </div>
      )}

      <StudentPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        targetStudent={student}
      />
    </div>
  );
};
