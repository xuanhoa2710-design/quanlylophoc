import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  CAREER_QUIZ_QUESTIONS,
  HOLLAND_DIMENSIONS,
  HOLLAND_ORDER,
  LIKERT_OPTIONS,
  SavedCareerQuizResult,
  computeHollandScores,
  rankCareerMatches,
  HollandCode,
} from '../data/careerQuizData';
import { getVietnamDateTimeStr } from '../utils/timeUtils';
import {
  Compass,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  Award,
  BookOpen,
  TrendingUp,
  BookmarkCheck,
  Target,
  Bot,
} from 'lucide-react';

interface CareerQuizViewProps {
  onAskTutorWithPrompt?: (prompt: string, careerContext?: {
    hollandCode: string;
    topDimensions: string[];
    topMajors: string[];
  }) => void;
}

const STORAGE_PREFIX = 'a7_career_quiz_';

export const CareerQuizView: React.FC<CareerQuizViewProps> = ({ onAskTutorWithPrompt }) => {
  const { currentStudent, students, updateStudent, role } = useApp();
  const student = currentStudent || students?.[0];
  const studentId = student?.id || 'default';

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [step, setStep] = useState<number>(0); // 0..3 (4 pages of 6 questions each)
  const [savedResult, setSavedResult] = useState<SavedCareerQuizResult | null>(null);
  const [viewMode, setViewMode] = useState<'quiz' | 'result'>('quiz');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const questionsPerPage = 6;
  const totalPages = Math.ceil(CAREER_QUIZ_QUESTIONS.length / questionsPerPage);

  // Load saved quiz result per student
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(STORAGE_PREFIX + studentId) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as SavedCareerQuizResult;
        if (parsed && parsed.hollandCode && parsed.scores) {
          setSavedResult(parsed);
          setViewMode('result');
          return;
        }
      }
    } catch {
      // ignore
    }
    setSavedResult(null);
    setViewMode('quiz');
    setStep(0);
    setAnswers({});
  }, [studentId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = CAREER_QUIZ_QUESTIONS.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const pageQuestions = CAREER_QUIZ_QUESTIONS.slice(
    step * questionsPerPage,
    (step + 1) * questionsPerPage
  );
  const isCurrentPageComplete = pageQuestions.every((q) => Boolean(answers[q.id]));

  const activeResult = useMemo(() => {
    if (!savedResult) return null;
    return rankCareerMatches(
      savedResult.scores,
      student?.scores as Record<string, { avg?: number }> | undefined,
      student?.currentGpa
    );
  }, [savedResult, student?.scores, student?.currentGpa]);

  const handleSelectAnswer = (questionId: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleFinishQuiz = () => {
    if (answeredCount < totalQuestions) {
      showToast(`Em hãy trả lời đủ ${totalQuestions} câu hỏi để xem kết quả chính xác nhất nhé!`);
      return;
    }

    const scores = computeHollandScores(answers);
    const ranked = rankCareerMatches(
      scores,
      student?.scores as Record<string, { avg?: number }> | undefined,
      student?.currentGpa
    );

    const record: SavedCareerQuizResult = {
      studentId,
      hollandCode: ranked.hollandCode,
      scores,
      topDimensions: ranked.topDimensions,
      topMajorIds: ranked.matches.map((m) => m.cluster.id),
      completedAt: getVietnamDateTimeStr(),
    };

    setSavedResult(record);
    setViewMode('result');
    try {
      window.localStorage?.setItem(STORAGE_PREFIX + studentId, JSON.stringify(record));
    } catch {
      // ignore storage quota errors
    }
    showToast(`Hoàn thành trắc nghiệm! Mã Holland nổi bật của em là ${ranked.hollandCode}.`);
  };

  const handleRetake = () => {
    setAnswers({});
    setStep(0);
    setViewMode('quiz');
  };

  const handleSaveDreamCareer = (careerTitle: string) => {
    if (!student) return;
    updateStudent({ ...student, dreamCareer: careerTitle });
    showToast(`Đã cập nhật nguyện vọng "${careerTitle}" vào hồ sơ của ${student.name}!`);
  };

  const handleConsultAITutor = () => {
    if (!activeResult || !onAskTutorWithPrompt) return;
    const topDimNames = activeResult.topDimensions.map(
      (code) => `${code} - ${HOLLAND_DIMENSIONS[code].name}`
    );
    const topMajors = activeResult.matches.slice(0, 4).map((m) => m.cluster.title);
    const prompt = `Thầy ơi, em vừa hoàn thành trắc nghiệm hướng nghiệp Holland và đạt mã **${activeResult.hollandCode}** (${topDimNames.join(', ')}). Các nhóm ngành phù hợp nhất là: ${topMajors.join(', ')}. Dựa vào bảng điểm lớp 12A7 hiện tại của em (${student?.currentGpa ?? 8.0}đ), thầy phân tích chi tiết giúp em nên chọn ngành nào, trường Đại học nào tại TP.HCM và lộ trình ôn thi tốt nghiệp 2027 phù hợp nhất nhé!`;

    onAskTutorWithPrompt(prompt, {
      hollandCode: activeResult.hollandCode,
      topDimensions: topDimNames,
      topMajors,
    });
  };

  if (!student) return null;

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-xl flex items-center gap-2 max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
              <Compass className="w-7 h-7 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Trắc Nghiệm Lựa Chọn Ngành Nghề Phù Hợp
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-900 text-[11px] font-black">
                  Chuẩn Holland RIASEC
                </span>
              </div>
              <p className="text-xs sm:text-sm text-teal-50 mt-1 max-w-2xl leading-relaxed">
                Khám phá nhóm tính cách nghề nghiệp của <strong>{student.name}</strong> (Lớp 12A7), đối chiếu trực tiếp với bảng điểm & tổ hợp môn thi TN THPT 2027 để gợi ý ngành học và trường Đại học tại TP.HCM.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 font-semibold">
                  ĐTB hiện tại: <strong>{student.currentGpa}đ</strong>
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 font-semibold">
                  Môn thi tự chọn: <strong>{student.examSubject1} & {student.examSubject2}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 font-semibold">
                  Ước mơ đã lưu: <strong>{student.dreamCareer || 'Chưa cập nhật'}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {savedResult && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'result' ? 'quiz' : 'result')}
                className="px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/30 text-white text-xs font-bold transition-all cursor-pointer"
              >
                {viewMode === 'result' ? 'Xem lại bộ câu hỏi' : 'Xem kết quả đã lưu'}
              </button>
            )}
            {viewMode === 'result' && (
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2.5 rounded-2xl bg-white text-teal-800 hover:bg-teal-50 text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại trắc nghiệm
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 6 Holland Dimensions Overview Strip (in Quiz mode) */}
      {viewMode === 'quiz' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                Phần {step + 1}/{totalPages} — Đánh giá mức độ yêu thích của em
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chọn mức từ <strong>1 (Rất không thích)</strong> đến <strong>5 (Rất thích)</strong> cho từng tình huống dưới đây. Không có đáp án đúng hay sai!
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs font-black text-teal-700">
                Đã trả lời: {answeredCount}/{totalQuestions} câu ({progressPercent}%)
              </div>
              <div className="w-36 h-2 rounded-full bg-slate-100 mt-1 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Step Dots */}
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const slice = CAREER_QUIZ_QUESTIONS.slice(
                idx * questionsPerPage,
                (idx + 1) * questionsPerPage
              );
              const doneInSlice = slice.filter((q) => Boolean(answers[q.id])).length;
              const isCurrent = step === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : doneInSlice === slice.length
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Phần {idx + 1} ({doneInSlice}/{slice.length})
                </button>
              );
            })}
          </div>

          {/* Questions List */}
          <div className="space-y-3 pt-1">
            {pageQuestions.map((q, qIdx) => {
              const globalNum = step * questionsPerPage + qIdx + 1;
              const selectedVal = answers[q.id];
              const dim = HOLLAND_DIMENSIONS[q.dimension];
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    selectedVal
                      ? 'bg-teal-50/30 border-teal-200'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {globalNum}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                        {q.text}
                      </p>
                    </div>
                    <span
                      className={`hidden sm:inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold border shrink-0 ${dim.bgSoft} ${dim.color} ${dim.borderColor}`}
                    >
                      Nhóm {dim.code}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mt-3 pl-0 sm:pl-8">
                    {LIKERT_OPTIONS.map((opt) => {
                      const active = selectedVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectAnswer(q.id, opt.value)}
                          className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-teal-600 text-white border-teal-600 shadow-xs font-black'
                              : `bg-white text-slate-600 border-slate-200 font-semibold ${opt.color}`
                          }`}
                        >
                          <div className="text-sm font-black">{opt.shortLabel}</div>
                          <div className="text-[10px] leading-tight hidden sm:block mt-0.5">
                            {opt.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 sm:hidden px-1">
                    <span>1 = Rất không thích</span>
                    <span>5 = Rất thích</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Phần trước
            </button>

            <div className="flex items-center gap-2">
              {step < totalPages - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(totalPages - 1, s + 1))}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                    isCurrentPageComplete
                      ? 'bg-teal-600 hover:bg-teal-700 text-white'
                      : 'bg-slate-800 hover:bg-slate-900 text-white'
                  }`}
                >
                  Tiếp tục Phần {step + 2} <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishQuiz}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-black shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  Xem kết quả ngành nghề phù hợp
                </button>
              )}
            </div>
          </div>

          {role === 'teacher' && (
            <p className="text-[11px] text-slate-500 italic text-right">
              Thầy Trương Xuân Hòa có thể thực hiện trắc nghiệm mẫu hoặc chọn từng học sinh ở thanh tiêu đề để xem định hướng nghề nghiệp riêng của em đó.
            </p>
          )}
        </div>
      )}

      {/* Results Dashboard */}
      {viewMode === 'result' && savedResult && activeResult && (
        <div className="space-y-5">
          {/* Top Holland Summary Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-1 bg-white rounded-3xl border border-teal-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold">
                  <Award className="w-3.5 h-3.5" /> Mã Holland của {student.name}
                </div>
                <div className="mt-3 text-4xl font-black tracking-widest text-teal-700">
                  {activeResult.hollandCode}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Hoàn thành lúc: {savedResult.completedAt}
                </p>

                <div className="mt-4 space-y-2.5">
                  {activeResult.topDimensions.map((code: HollandCode, idx) => {
                    const dim = HOLLAND_DIMENSIONS[code];
                    return (
                      <div
                        key={code}
                        className={`p-3 rounded-2xl border ${dim.bgSoft} ${dim.borderColor}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-black ${dim.color}`}>
                            #{idx + 1} • {dim.code} – {dim.name}
                          </span>
                          <span className="text-xs font-black text-slate-800">
                            {savedResult.scores[code]}/20đ
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {dim.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {onAskTutorWithPrompt && (
                <button
                  type="button"
                  onClick={handleConsultAITutor}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-amber-300" />
                  Tư vấn sâu cùng Gia Sư AI 12A7
                </button>
              )}
            </div>

            {/* 6-Dimension Bar Chart */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-teal-600" />
                    Biểu đồ 6 nhóm tính cách nghề nghiệp (Holland)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Thang điểm tối đa 20 điểm mỗi nhóm — 3 nhóm cao nhất tạo nên tổ hợp ngành nghề tối ưu của em
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {HOLLAND_ORDER.map((code) => {
                  const dim = HOLLAND_DIMENSIONS[code];
                  const score = savedResult.scores[code] || 0;
                  const pct = Math.round((score / 20) * 100);
                  const isTop = activeResult.topDimensions.includes(code);
                  return (
                    <div key={code} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg font-black flex items-center justify-center text-[11px] ${
                              isTop ? `${dim.barColor} text-white` : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {code}
                          </span>
                          <span className="font-bold text-slate-800">{dim.name}</span>
                          <span className="text-[11px] text-slate-400 hidden sm:inline">
                            ({dim.shortTag})
                          </span>
                        </div>
                        <span className="font-black text-slate-900">
                          {score}/20 ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${dim.barColor}`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                <div className="font-black flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-600" />
                  Lời khuyên ôn thi TN THPT 2027 từ Thầy Trương Xuân Hòa
                </div>
                <p className="text-[11px] leading-relaxed">
                  {HOLLAND_DIMENSIONS[activeResult.topDimensions[0]].studyTip} Kết quả trắc nghiệm là công cụ định hướng quan trọng — em có thể lưu ngành yêu thích vào hồ sơ lớp và trao đổi trực tiếp với Thầy Hòa để điều chỉnh lộ trình ôn thi hợp lý.
                </p>
              </div>
            </div>
          </div>

          {/* Recommended Major Clusters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-teal-600" />
                Top 6 nhóm ngành nghề & Trường Đại học phù hợp tại TP.HCM
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                Đã kết hợp sở thích Holland + điểm học tập thực tế lớp 12A7
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeResult.matches.map((match, idx) => (
                <div
                  key={match.cluster.id}
                  className={`bg-white rounded-3xl border p-5 shadow-xs flex flex-col justify-between space-y-3.5 ${
                    idx === 0 ? 'border-teal-400 ring-2 ring-teal-100' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-black">
                            Top {idx + 1}
                          </span>
                          {match.cluster.codes.map((c) => (
                            <span
                              key={c}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${HOLLAND_DIMENSIONS[c].bgSoft} ${HOLLAND_DIMENSIONS[c].color} ${HOLLAND_DIMENSIONS[c].borderColor}`}
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                        <h3 className="text-base font-black text-slate-900 mt-1.5">
                          {match.cluster.title}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xl font-black text-teal-700">
                          {match.scorePercent}%
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400">
                          độ phù hợp
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {match.cluster.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {match.cluster.sampleMajors.map((mj) => (
                        <span
                          key={mj}
                          className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold"
                        >
                          {mj}
                        </span>
                      ))}
                    </div>

                    <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-blue-900 flex items-start gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Tổ hợp gợi ý:</strong> {match.cluster.subjectCombos.join(' • ')}
                        <div className="text-blue-700 mt-0.5">{match.academicFitNote}</div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[11px]">
                      {match.cluster.universitiesHCM.map((tierObj) => (
                        <div key={tierObj.tier} className="flex items-start gap-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              tierObj.tier === 'Mục tiêu cao'
                                ? 'bg-rose-100 text-rose-800'
                                : tierObj.tier === 'Vừa sức'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {tierObj.tier}
                          </span>
                          <span className="text-slate-700 font-medium">
                            {tierObj.names.join(', ')}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-500 italic">
                      Triển vọng: {match.cluster.outlook}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveDreamCareer(match.cluster.title)}
                      className="flex-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      Lưu vào nguyện vọng hồ sơ
                    </button>
                    {onAskTutorWithPrompt && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskTutorWithPrompt(
                            `Em đang quan tâm nhóm ngành "${match.cluster.title}" (${match.scorePercent}% phù hợp theo mã Holland ${activeResult.hollandCode}). Với ĐTB ${student.currentGpa}đ và tổ hợp thi ${student.examSubject1} - ${student.examSubject2}, thầy tư vấn giúp em nên chọn ngành cụ thể nào, trường nào ở TP.HCM và kế hoạch ôn tập để đậu nhé!`,
                            {
                              hollandCode: activeResult.hollandCode,
                              topDimensions: activeResult.topDimensions.map(
                                (c) => `${c} - ${HOLLAND_DIMENSIONS[c].name}`
                              ),
                              topMajors: [match.cluster.title],
                            }
                          )
                        }
                        className="py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Bot className="w-3.5 h-3.5" /> Hỏi Gia Sư AI
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
