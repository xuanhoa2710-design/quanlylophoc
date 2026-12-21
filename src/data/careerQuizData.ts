export type HollandCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface HollandDimension {
  code: HollandCode;
  name: string;
  englishName: string;
  shortTag: string;
  color: string;
  barColor: string;
  bgSoft: string;
  borderColor: string;
  description: string;
  strengths: string[];
  studyTip: string;
}

export interface CareerQuestion {
  id: string;
  dimension: HollandCode;
  text: string;
}

export interface CareerMajorCluster {
  id: string;
  title: string;
  codes: HollandCode[];
  description: string;
  sampleMajors: string[];
  subjectCombos: string[];
  universitiesHCM: {
    tier: 'Mục tiêu cao' | 'Vừa sức' | 'An toàn';
    names: string[];
  }[];
  preferredSubjects: ('toan' | 'ly' | 'hoa' | 'van' | 'anh' | 'su' | 'gdktpl' | 'tin')[];
  outlook: string;
}

export interface SavedCareerQuizResult {
  studentId: string;
  hollandCode: string;
  scores: Record<HollandCode, number>;
  topDimensions: HollandCode[];
  topMajorIds: string[];
  completedAt: string;
}

export const HOLLAND_DIMENSIONS: Record<HollandCode, HollandDimension> = {
  R: {
    code: 'R',
    name: 'Thực tế & Kỹ thuật',
    englishName: 'Realistic',
    shortTag: 'Kỹ thuật • Thực hành',
    color: 'text-orange-700',
    barColor: 'bg-orange-500',
    bgSoft: 'bg-orange-50',
    borderColor: 'border-orange-200',
    description:
      'Em thích làm việc với máy móc, thiết bị, công cụ, mô hình hoặc hoạt động thực tiễn ngoài trời. Em giải quyết vấn đề bằng đôi tay và tư duy kỹ thuật rõ ràng.',
    strengths: ['Khéo léo thực hành', 'Tư duy cơ khí/công nghệ', 'Kiên trì với sản phẩm thực tế'],
    studyTip: 'Chú trọng phần vận dụng thực tế môn Toán, Vật lý, Tin học và kỹ năng lắp ráp/thực hành.',
  },
  I: {
    code: 'I',
    name: 'Nghiên cứu & Khám phá',
    englishName: 'Investigative',
    shortTag: 'Phân tích • Khoa học',
    color: 'text-indigo-700',
    barColor: 'bg-indigo-600',
    bgSoft: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    description:
      'Em thích tìm hiểu nguyên nhân gốc rễ, làm thí nghiệm, phân tích dữ liệu và giải quyết các bài toán logic phức tạp một cách độc lập.',
    strengths: ['Tư duy phản biện & logic', 'Ham học hỏi, thích nghiên cứu', 'Khả năng tập trung cao'],
    studyTip: 'Phát huy thế mạnh Toán, Hóa, Lý, Tin; luyện giải đề tư duy & đánh giá năng lực ĐHQG-HCM.',
  },
  A: {
    code: 'A',
    name: 'Nghệ thuật & Sáng tạo',
    englishName: 'Artistic',
    shortTag: 'Sáng tạo • Thẩm mỹ',
    color: 'text-pink-700',
    barColor: 'bg-pink-500',
    bgSoft: 'bg-pink-50',
    borderColor: 'border-pink-200',
    description:
      'Em giàu trí tưởng tượng, yêu thích cái đẹp, âm nhạc, thiết kế, viết lách hoặc tạo ra nội dung độc đáo theo cách riêng của mình.',
    strengths: ['Gu thẩm mỹ tốt', 'Ý tưởng mới mẻ, giàu cảm xúc', 'Diễn đạt hình ảnh/ngôn từ linh hoạt'],
    studyTip: 'Xây dựng sớm portfolio cá nhân, chú trọng Ngữ văn, Tiếng Anh và kỹ năng thiết kế/sáng tạo số.',
  },
  S: {
    code: 'S',
    name: 'Xã hội & Hỗ trợ',
    englishName: 'Social',
    shortTag: 'Đồng cảm • Kết nối',
    color: 'text-emerald-700',
    barColor: 'bg-emerald-500',
    bgSoft: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    description:
      'Em thích lắng nghe, chia sẻ, giảng dạy, chăm sóc hoặc giúp đỡ người khác tiến bộ. Em làm việc hiệu quả nhất trong môi trường gắn kết con người.',
    strengths: ['Giao tiếp & thấu cảm tốt', 'Nhiệt tình, trách nhiệm cộng đồng', 'Khả năng hướng dẫn người khác'],
    studyTip: 'Rèn kỹ năng thuyết trình, ngoại ngữ và ôn vững các môn Ngữ văn, Tiếng Anh, Hóa/Sinh hoặc Lịch sử.',
  },
  E: {
    code: 'E',
    name: 'Quản lý & Kinh doanh',
    englishName: 'Enterprising',
    shortTag: 'Lãnh đạo • Thuyết phục',
    color: 'text-amber-700',
    barColor: 'bg-amber-500',
    bgSoft: 'bg-amber-50',
    borderColor: 'border-amber-200',
    description:
      'Em năng động, tự tin, thích dẫn dắt đội nhóm, thương lượng, lên kế hoạch kinh doanh và biến ý tưởng thành kết quả thực tế.',
    strengths: ['Tự tin, quyết đoán', 'Thuyết phục & đàm phán', 'Nhạy bén với cơ hội và mục tiêu'],
    studyTip: 'Tích cực tham gia hoạt động CLB/Ban cán sự, học tốt Toán, Tiếng Anh và GDKT-PL.',
  },
  C: {
    code: 'C',
    name: 'Nghiệp vụ & Quy chuẩn',
    englishName: 'Conventional',
    shortTag: 'Tỉ mỉ • Tổ chức',
    color: 'text-sky-700',
    barColor: 'bg-sky-600',
    bgSoft: 'bg-sky-50',
    borderColor: 'border-sky-200',
    description:
      'Em cẩn thận, ngăn nắp, làm việc hiệu quả với số liệu, bảng biểu, quy trình rõ ràng và luôn hoàn thành nhiệm vụ đúng hạn.',
    strengths: ['Chính xác & tỉ mỉ', 'Quản lý thời gian, sổ sách tốt', 'Đáng tin cậy với công việc có cấu trúc'],
    studyTip: 'Tận dụng kỹ năng Excel/tin học văn phòng, ôn chắc Toán, Tiếng Anh và GDKT-PL.',
  },
};

export const HOLLAND_ORDER: HollandCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const CAREER_QUIZ_QUESTIONS: CareerQuestion[] = [
  // R - Realistic (4)
  { id: 'r1', dimension: 'R', text: 'Em thích lắp ráp, sửa chữa thiết bị điện tử, máy móc hoặc đồ dùng thực tế.' },
  { id: 'r2', dimension: 'R', text: 'Em hứng thú với bản vẽ kỹ thuật, mô hình 3D, robot hoặc quy trình sản xuất.' },
  { id: 'r3', dimension: 'R', text: 'Em thích công việc năng động, được vận động hoặc làm việc ngoài hiện trường hơn là ngồi một chỗ.' },
  { id: 'r4', dimension: 'R', text: 'Em thấy vui khi tự tay tạo ra một sản phẩm cụ thể có thể cầm nắm hoặc vận hành được.' },

  // I - Investigative (4)
  { id: 'i1', dimension: 'I', text: 'Em thích giải những bài toán logic, câu đố khoa học hoặc bài tập đòi hỏi suy luận sâu.' },
  { id: 'i2', dimension: 'I', text: 'Em thích làm thí nghiệm Hóa/Lý/Sinh hoặc tìm hiểu cách sự vật vận hành bên trong.' },
  { id: 'i3', dimension: 'I', text: 'Em có hứng thú với phân tích dữ liệu, lập trình hoặc các công nghệ mới như AI.' },
  { id: 'i4', dimension: 'I', text: 'Trước khi tin điều gì, em thường muốn kiểm chứng bằng số liệu và lập luận rõ ràng.' },

  // A - Artistic (4)
  { id: 'a1', dimension: 'A', text: 'Em thích thiết kế poster, chỉnh sửa ảnh/video, vẽ hoặc phối màu cho đẹp mắt.' },
  { id: 'a2', dimension: 'A', text: 'Em thích viết lách, kể chuyện, sáng tác nội dung hoặc thể hiện ý tưởng theo cách riêng.' },
  { id: 'a3', dimension: 'A', text: 'Em thường nghĩ ra nhiều ý tưởng khác biệt khi làm bài tập nhóm hoặc dự án lớp.' },
  { id: 'a4', dimension: 'A', text: 'Em cảm thấy gò bó nếu phải làm một công việc lặp đi lặp lại theo đúng một khuôn mẫu.' },

  // S - Social (4)
  { id: 's1', dimension: 'S', text: 'Em thích giảng bài, giải thích kiến thức giúp bạn bè trong lớp hiểu rõ hơn.' },
  { id: 's2', dimension: 'S', text: 'Mọi người thường tìm đến em để tâm sự, lắng nghe hoặc xin lời khuyên.' },
  { id: 's3', dimension: 'S', text: 'Em hứng thú với các hoạt động tình nguyện, chăm sóc sức khỏe hoặc hỗ trợ cộng đồng.' },
  { id: 's4', dimension: 'S', text: 'Em cảm thấy tràn đầy năng lượng khi làm việc trực tiếp và giúp đỡ người khác tiến bộ.' },

  // E - Enterprising (4)
  { id: 'e1', dimension: 'E', text: 'Em tự tin khi đứng thuyết trình, dẫn chương trình hoặc bảo vệ quan điểm trước đám đông.' },
  { id: 'e2', dimension: 'E', text: 'Em thích làm nhóm trưởng, phân công công việc và thúc đẩy cả nhóm đạt mục tiêu.' },
  { id: 'e3', dimension: 'E', text: 'Em quan tâm đến kinh doanh, marketing, bán hàng online hoặc cách xây dựng thương hiệu.' },
  { id: 'e4', dimension: 'E', text: 'Em thích thử thách bản thân với các mục tiêu lớn và sẵn sàng đàm phán để đạt kết quả.' },

  // C - Conventional (4)
  { id: 'c1', dimension: 'C', text: 'Em thích sắp xếp tài liệu, lịch học, ghi chú hoặc dữ liệu một cách gọn gàng, khoa học.' },
  { id: 'c2', dimension: 'C', text: 'Em làm tốt với các con số, bảng tính Excel, kiểm tra độ chính xác của hóa đơn/thống kê.' },
  { id: 'c3', dimension: 'C', text: 'Em thích công việc có quy trình, hướng dẫn rõ ràng và thời hạn cụ thể.' },
  { id: 'c4', dimension: 'C', text: 'Em thường kiểm tra kỹ từng chi tiết nhỏ trước khi nộp bài hoặc hoàn thành nhiệm vụ.' },
];

export const LIKERT_OPTIONS = [
  { value: 1, label: 'Rất không thích', shortLabel: '1', color: 'hover:border-red-300 hover:bg-red-50' },
  { value: 2, label: 'Không thích', shortLabel: '2', color: 'hover:border-orange-300 hover:bg-orange-50' },
  { value: 3, label: 'Bình thường', shortLabel: '3', color: 'hover:border-slate-400 hover:bg-slate-100' },
  { value: 4, label: 'Thích', shortLabel: '4', color: 'hover:border-blue-300 hover:bg-blue-50' },
  { value: 5, label: 'Rất thích', shortLabel: '5', color: 'hover:border-emerald-300 hover:bg-emerald-50' },
];

export const CAREER_MAJOR_CLUSTERS: CareerMajorCluster[] = [
  {
    id: 'it_ai',
    title: 'Công nghệ Thông tin, AI & Phần mềm',
    codes: ['I', 'R', 'C'],
    description: 'Xây dựng ứng dụng, hệ thống thông minh, an ninh mạng và phân tích dữ liệu lớn.',
    sampleMajors: ['Khoa học Máy tính', 'Kỹ thuật Phần mềm', 'Trí tuệ Nhân tạo (AI)', 'An toàn Thông tin', 'Hệ thống Thông tin'],
    subjectCombos: ['A00 (Toán - Lý - Hóa)', 'A01 (Toán - Lý - Anh)', 'D01 (Toán - Văn - Anh)', 'Toán - Tin - Anh'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Bách Khoa TP.HCM', 'ĐH CNTT (UIT - ĐHQG)', 'ĐH KHTN (ĐHQG)'] },
      { tier: 'Vừa sức', names: ['ĐH Sư phạm Kỹ thuật TP.HCM', 'ĐH Tôn Đức Thắng', 'ĐH FPT TP.HCM'] },
      { tier: 'An toàn', names: ['ĐH Công nghiệp TP.HCM (IUH)', 'ĐH Mở TP.HCM', 'ĐH Nguyễn Tất Thành'] },
    ],
    preferredSubjects: ['toan', 'ly', 'tin', 'anh'],
    outlook: 'Nhu cầu nhân lực cao, thu nhập khởi điểm tốt, cơ hội làm việc toàn cầu.',
  },
  {
    id: 'engineering',
    title: 'Kỹ thuật Cơ khí, Điện - Điện tử & Ô tô',
    codes: ['R', 'I', 'E'],
    description: 'Thiết kế, vận hành máy móc tự động hóa, vi mạch bán dẫn, năng lượng tái tạo và xe điện.',
    sampleMajors: ['Cơ điện tử', 'Kỹ thuật Ô tô', 'Kỹ thuật Điện - Điện tử', 'Tự động hóa', 'Thiết kế Vi mạch'],
    subjectCombos: ['A00 (Toán - Lý - Hóa)', 'A01 (Toán - Lý - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Bách Khoa TP.HCM'] },
      { tier: 'Vừa sức', names: ['ĐH Sư phạm Kỹ thuật TP.HCM', 'ĐH Giao thông Vận tải TP.HCM', 'ĐH Công nghiệp TP.HCM'] },
      { tier: 'An toàn', names: ['ĐH Công thương TP.HCM', 'CĐ Kỹ thuật Cao Thắng', 'ĐH Nguyễn Tất Thành'] },
    ],
    preferredSubjects: ['toan', 'ly', 'hoa'],
    outlook: 'Ngành mũi nhọn chuyển đổi công nghiệp, vi mạch & tự động hóa tại TP.HCM và khu công nghiệp.',
  },
  {
    id: 'medical_pharma',
    title: 'Y Dược, Điều dưỡng & Chăm sóc Sức khỏe',
    codes: ['I', 'S', 'C'],
    description: 'Chẩn đoán, điều trị, nghiên cứu thuốc và chăm sóc sức khỏe cộng đồng.',
    sampleMajors: ['Y khoa', 'Dược học', 'Răng Hàm Mặt', 'Điều dưỡng', 'Kỹ thuật Xét nghiệm Y học', 'Y học Cổ truyền'],
    subjectCombos: ['B00 (Toán - Hóa - Sinh)', 'A00 (Toán - Lý - Hóa)', 'D07 (Toán - Hóa - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Y Dược TP.HCM', 'ĐH Y khoa Phạm Ngọc Thạch', 'Khoa Y - ĐHQG TP.HCM'] },
      { tier: 'Vừa sức', names: ['ĐH Tôn Đức Thắng (Dược)', 'ĐH Nguyễn Tất Thành', 'ĐH Quốc tế Hồng Bàng'] },
      { tier: 'An toàn', names: ['ĐH Văn Lang', 'CĐ Y tế TP.HCM'] },
    ],
    preferredSubjects: ['hoa', 'toan', 'anh'],
    outlook: 'Nghề nghiệp bền vững, giá trị xã hội cao, luôn thiếu nhân lực chất lượng.',
  },
  {
    id: 'chemistry_env',
    title: 'Công nghệ Hóa học, Thực phẩm & Môi trường',
    codes: ['I', 'R', 'S'],
    description: 'Ứng dụng Hóa học trong sản xuất dược mỹ phẩm, thực phẩm sạch, vật liệu mới và bảo vệ môi trường.',
    sampleMajors: ['Kỹ thuật Hóa học', 'Công nghệ Thực phẩm', 'Công nghệ Sinh học', 'Kỹ thuật Môi trường', 'Hóa Dược'],
    subjectCombos: ['A00 (Toán - Lý - Hóa)', 'B00 (Toán - Hóa - Sinh)', 'D07 (Toán - Hóa - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Bách Khoa TP.HCM', 'ĐH KHTN (ĐHQG)'] },
      { tier: 'Vừa sức', names: ['ĐH Công nghiệp TP.HCM', 'ĐH Nông Lâm TP.HCM', 'ĐH Công thương TP.HCM'] },
      { tier: 'An toàn', names: ['ĐH Sư phạm Kỹ thuật TP.HCM', 'ĐH Văn Lang', 'ĐH Nguyễn Tất Thành'] },
    ],
    preferredSubjects: ['hoa', 'toan', 'ly'],
    outlook: 'Phù hợp trực tiếp với thế mạnh môn Hóa học của lớp 12A7 (Thầy Trương Xuân Hòa).',
  },
  {
    id: 'design_media',
    title: 'Thiết kế Đồ họa, Kiến trúc & Truyền thông Sáng tạo',
    codes: ['A', 'E', 'I'],
    description: 'Sáng tạo hình ảnh thương hiệu, UI/UX, phim ảnh, kiến trúc không gian và nội dung số.',
    sampleMajors: ['Thiết kế Đồ họa', 'Truyền thông Đa phương tiện', 'Thiết kế Nội thất', 'Kiến trúc', 'Digital Content'],
    subjectCombos: ['D01 (Toán - Văn - Anh)', 'V00/H00 (có thi năng khiếu Vẽ)', 'C00 (Văn - Sử - Địa)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Kiến trúc TP.HCM', 'ĐH Mỹ thuật TP.HCM', 'ĐH KHXH&NV (Báo chí - Truyền thông)'] },
      { tier: 'Vừa sức', names: ['ĐH FPT TP.HCM', 'ĐH Văn Lang', 'ĐH Hoa Sen'] },
      { tier: 'An toàn', names: ['ĐH Nguyễn Tất Thành', 'ĐH Quốc tế Hồng Bàng', 'Arena Multimedia'] },
    ],
    preferredSubjects: ['van', 'anh', 'tin'],
    outlook: 'Phát triển bùng nổ cùng kinh tế sáng tạo, thương hiệu số và thiết kế trải nghiệm.',
  },
  {
    id: 'business_marketing',
    title: 'Quản trị Kinh doanh, Marketing & Logistics',
    codes: ['E', 'C', 'S'],
    description: 'Xây dựng chiến lược tăng trưởng, truyền thông thương hiệu, thương mại điện tử và chuỗi cung ứng.',
    sampleMajors: ['Marketing', 'Quản trị Kinh doanh', 'Logistics & Quản lý chuỗi cung ứng', 'Thương mại Điện tử', 'Kinh doanh Quốc tế'],
    subjectCombos: ['D01 (Toán - Văn - Anh)', 'A01 (Toán - Lý - Anh)', 'A00 (Toán - Lý - Hóa)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Kinh tế TP.HCM (UEH)', 'ĐH Ngoại thương CS2', 'ĐH Kinh tế - Luật (UEL)'] },
      { tier: 'Vừa sức', names: ['ĐH Tài chính - Marketing (UFM)', 'ĐH Tôn Đức Thắng', 'ĐH Giao thông Vận tải TP.HCM'] },
      { tier: 'An toàn', names: ['ĐH Mở TP.HCM', 'ĐH Công thương TP.HCM', 'ĐH Văn Lang'] },
    ],
    preferredSubjects: ['toan', 'anh', 'gdktpl', 'van'],
    outlook: 'TP.HCM là trung tâm thương mại & logistics lớn nhất cả nước, rất rộng cửa thực tập.',
  },
  {
    id: 'finance_accounting',
    title: 'Tài chính, Ngân hàng, Kế toán & Kiểm toán',
    codes: ['C', 'E', 'I'],
    description: 'Quản trị dòng tiền, đầu tư, phân tích tài chính doanh nghiệp, kế toán và kiểm toán.',
    sampleMajors: ['Tài chính - Ngân hàng', 'Kế toán', 'Kiểm toán', 'Fintech (Công nghệ Tài chính)', 'Thuế'],
    subjectCombos: ['A00 (Toán - Lý - Hóa)', 'A01 (Toán - Lý - Anh)', 'D01 (Toán - Văn - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Kinh tế TP.HCM (UEH)', 'ĐH Kinh tế - Luật (UEL)', 'ĐH Ngân hàng TP.HCM'] },
      { tier: 'Vừa sức', names: ['ĐH Tài chính - Marketing (UFM)', 'ĐH Tôn Đức Thắng', 'ĐH Công nghiệp TP.HCM'] },
      { tier: 'An toàn', names: ['ĐH Mở TP.HCM', 'ĐH Công thương TP.HCM', 'ĐH Gia Định'] },
    ],
    preferredSubjects: ['toan', 'anh', 'gdktpl'],
    outlook: 'Cần thiết ở mọi doanh nghiệp, lộ trình chứng chỉ nghề nghiệp (ACCA, CFA) rõ ràng.',
  },
  {
    id: 'education_psychology',
    title: 'Sư phạm, Tâm lý học & Ngôn ngữ',
    codes: ['S', 'A', 'I'],
    description: 'Giảng dạy, tham vấn tâm lý học đường/doanh nghiệp, biên - phiên dịch và phát triển con người.',
    sampleMajors: ['Sư phạm Toán/Hóa/Văn/Anh', 'Tâm lý học', 'Ngôn ngữ Anh', 'Ngôn ngữ Hàn/Nhật/Trung', 'Công tác Xã hội'],
    subjectCombos: ['D01 (Toán - Văn - Anh)', 'C00 (Văn - Sử - Địa)', 'A00 / B00 (Sư phạm tự nhiên)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Sư phạm TP.HCM', 'ĐH KHXH&NV (ĐHQG)'] },
      { tier: 'Vừa sức', names: ['ĐH Sài Gòn', 'ĐH Mở TP.HCM', 'ĐH Ngoại ngữ - Tin học (HUFLIT)'] },
      { tier: 'An toàn', names: ['ĐH Hoa Sen', 'ĐH Văn Hiến', 'ĐH Quốc tế Hồng Bàng'] },
    ],
    preferredSubjects: ['van', 'anh', 'su'],
    outlook: 'Sinh viên Sư phạm được hưởng chính sách hỗ trợ học phí & sinh hoạt phí theo quy định.',
  },
  {
    id: 'law_admin',
    title: 'Luật học, Hành chính & Quan hệ Công chúng',
    codes: ['E', 'S', 'C'],
    description: 'Tư vấn pháp lý, giải quyết tranh chấp, quản trị nhân sự và xây dựng hình ảnh tổ chức.',
    sampleMajors: ['Luật Kinh tế', 'Luật Thương mại Quốc tế', 'Quan hệ Quốc tế', 'Quản trị Nhân lực', 'Quan hệ Công chúng (PR)'],
    subjectCombos: ['C00 (Văn - Sử - Địa)', 'D01 (Toán - Văn - Anh)', 'A01 / D14 (Văn - Sử - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Luật TP.HCM', 'ĐH Kinh tế - Luật (UEL)', 'ĐH KHXH&NV (ĐHQG)'] },
      { tier: 'Vừa sức', names: ['ĐH Tôn Đức Thắng', 'ĐH Mở TP.HCM', 'ĐH Văn Lang'] },
      { tier: 'An toàn', names: ['ĐH Kinh tế - Tài chính (UEF)', 'ĐH Công nghiệp TP.HCM', 'ĐH Nguyễn Tất Thành'] },
    ],
    preferredSubjects: ['van', 'su', 'gdktpl', 'anh'],
    outlook: 'Vai trò pháp chế doanh nghiệp và nhân sự ngày càng được ưu tiên tuyển dụng.',
  },
  {
    id: 'tourism_hospitality',
    title: 'Du lịch, Khách sạn & Tổ chức Sự kiện',
    codes: ['S', 'E', 'A'],
    description: 'Điều hành tour du lịch, quản trị khách sạn - nhà hàng cao cấp và tổ chức sự kiện.',
    sampleMajors: ['Quản trị Khách sạn', 'Quản trị Dịch vụ Du lịch & Lữ hành', 'Tổ chức Sự kiện', 'Ẩm thực & Nhà hàng'],
    subjectCombos: ['D01 (Toán - Văn - Anh)', 'C00 (Văn - Sử - Địa)', 'D14 (Văn - Sử - Anh)'],
    universitiesHCM: [
      { tier: 'Mục tiêu cao', names: ['ĐH Kinh tế TP.HCM (UEH)', 'ĐH KHXH&NV (ĐHQG)'] },
      { tier: 'Vừa sức', names: ['ĐH Tài chính - Marketing (UFM)', 'ĐH Hoa Sen', 'ĐH Tôn Đức Thắng'] },
      { tier: 'An toàn', names: ['ĐH Công thương TP.HCM', 'ĐH Văn Lang', 'CĐ Du lịch Sài Gòn'] },
    ],
    preferredSubjects: ['anh', 'van', 'su'],
    outlook: 'Phù hợp bạn năng động, giỏi giao tiếp và yêu thích môi trường quốc tế.',
  },
];

export interface CareerMatchResult {
  cluster: CareerMajorCluster;
  scorePercent: number;
  matchedCodes: HollandCode[];
  academicFitNote: string;
}

export function computeHollandScores(answers: Record<string, number>): Record<HollandCode, number> {
  const scores: Record<HollandCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const q of CAREER_QUIZ_QUESTIONS) {
    const val = Number(answers[q.id] || 0);
    if (val >= 1 && val <= 5) {
      scores[q.dimension] += val;
    }
  }
  return scores;
}

export function rankCareerMatches(
  scores: Record<HollandCode, number>,
  studentScores?: Record<string, { avg?: number }>,
  currentGpa?: number
): {
  topDimensions: HollandCode[];
  hollandCode: string;
  matches: CareerMatchResult[];
} {
  const sortedDims = [...HOLLAND_ORDER].sort((a, b) => scores[b] - scores[a]);
  const topDimensions = sortedDims.slice(0, 3);
  const hollandCode = topDimensions.join('');

  const matches: CareerMatchResult[] = CAREER_MAJOR_CLUSTERS.map((cluster) => {
    // Weighted Holland score: 1st code 45%, 2nd code 35%, 3rd code 20%
    const maxPerDim = 20;
    const rawHolland =
      (scores[cluster.codes[0]] / maxPerDim) * 0.45 +
      (scores[cluster.codes[1]] / maxPerDim) * 0.35 +
      (scores[cluster.codes[2]] / maxPerDim) * 0.2;

    // Slight academic bonus (up to +12%) based on student's actual 12A7 scores
    let academicAvg = 0;
    let subjectCount = 0;
    if (studentScores) {
      for (const subj of cluster.preferredSubjects) {
        const val = studentScores[subj]?.avg;
        if (typeof val === 'number' && val > 0) {
          academicAvg += val;
          subjectCount += 1;
        }
      }
    }
    const meanSubj = subjectCount > 0 ? academicAvg / subjectCount : currentGpa || 7.5;
    const academicFactor = Math.min(1, Math.max(0.4, meanSubj / 10));
    const scorePercent = Math.min(
      99,
      Math.max(35, Math.round((rawHolland * 0.84 + academicFactor * 0.16) * 100))
    );

    const matchedCodes = cluster.codes.filter((c) => topDimensions.includes(c));

    let academicFitNote = '';
    if (meanSubj >= 8.2) {
      academicFitNote = `Điểm các môn nền tảng rất tốt (~${meanSubj.toFixed(1)}đ) — đủ tự tin nhắm nhóm trường Mục tiêu cao!`;
    } else if (meanSubj >= 7.0) {
      academicFitNote = `Điểm các môn nền tảng ổn định (~${meanSubj.toFixed(1)}đ) — phù hợp nhóm Vừa sức và có thể bứt phá thêm.`;
    } else {
      academicFitNote = `Cần tăng tốc thêm các môn tổ hợp (~${meanSubj.toFixed(1)}đ) để mở rộng lựa chọn trường Đại học.`;
    }

    return {
      cluster,
      scorePercent,
      matchedCodes,
      academicFitNote,
    };
  }).sort((a, b) => b.scorePercent - a.scorePercent);

  return {
    topDimensions,
    hollandCode,
    matches: matches.slice(0, 6),
  };
}
