import {
  LearningResource,
  ResourceTopic,
  ResourceType,
  Student,
} from '../types/classroom';

export const COURSE_NAME = 'Nhập môn Công nghệ số, trí tuệ nhân tạo';

export const STUDENTS: Student[] = [
  {stt: 2, studentId: '26S1020027', fullName: 'Huỳnh Thị Diễm Hằng'},
  {stt: 3, studentId: '26S1020046', fullName: 'Nguyễn Đức Bảo Huy'},
  {stt: 4, studentId: '26S1020060', fullName: 'Nguyễn Viết Liêm'},
  {stt: 5, studentId: '26S1020067', fullName: 'Nguyễn Văn Phi Long'},
  {stt: 6, studentId: '26S1020071', fullName: 'Nguyễn Nhật Thư Mai'},
  {stt: 7, studentId: '26S1020084', fullName: 'Nguyễn Minh Ngọc'},
  {stt: 8, studentId: '26S1020086', fullName: 'Bùi Hữu Nguyên'},
  {stt: 9, studentId: '26S1020098', fullName: 'Đinh Gia Như'},
  {stt: 10, studentId: '26S1020109', fullName: 'Phan Hoàng Phương'},
  {stt: 11, studentId: '26S1020114', fullName: 'Nguyễn Thanh Sang'},
  {stt: 12, studentId: '26S1020131', fullName: 'Nguyễn Quang Thọ'},
  {stt: 13, studentId: '26S1020136', fullName: 'Đặng Thị Thủy Tiên'},
  {stt: 14, studentId: '26S1020146', fullName: 'Nguyễn Hoàng Trung'},
];

export const RESOURCE_TOPICS: ResourceTopic[] = [
  'Tổng quan chuyển đổi số & công nghệ số',
  'Dữ liệu và hạ tầng số',
  'Cơ sở về Trí tuệ nhân tạo & Machine Learning',
  'Ứng dụng AI tạo sinh',
  'Đạo đức và an toàn trong sử dụng AI',
];

export const RESOURCE_TYPES: ResourceType[] = [
  'Slide bài giảng',
  'Giáo trình / Đọc thêm',
  'Bài tập / Lab',
  'Liên kết tham khảo',
];

export const INITIAL_RESOURCES: LearningResource[] = [
  {
    id: 'res-01',
    title: 'Chương 1: Khái niệm Số hóa, Chuyển đổi số và Công dân số',
    topic: 'Tổng quan chuyển đổi số & công nghệ số',
    type: 'Slide bài giảng',
    summary:
      'Phân biệt Digitization, Digitalization và Digital Transformation; bộ khung năng lực công dân số trong môi trường đại học và doanh nghiệp.',
    content: `Mục tiêu bài giảng:
1. Hiểu rõ 3 cấp độ: Số hóa tài liệu (Digitization), Số hóa quy trình (Digitalization), và Chuyển đổi số toàn diện (Digital Transformation).
2. Phân tích 3 trụ cột chuyển đổi số tại Việt Nam: Chính phủ số, Kinh tế số và Xã hội số.
3. Nắm vững 6 nhóm năng lực công dân số: Khai thác thông tin & dữ liệu, Giao tiếp & cộng tác số, Sáng tạo nội dung số, An toàn số, Giải quyết vấn đề, và Định hướng nghề nghiệp số.

Câu hỏi thảo luận trên lớp:
- Lấy ví dụ một quy trình học tập tại trường đại học đã được số hóa và đề xuất cách chuyển đổi số sâu hơn.`,
    durationOrPages: '32 trang slide',
    updatedAt: '2026-09-08',
  },
  {
    id: 'res-02',
    title: 'Hệ sinh thái công nghệ số: Cloud, IoT, Big Data và AI',
    topic: 'Tổng quan chuyển đổi số & công nghệ số',
    type: 'Giáo trình / Đọc thêm',
    summary:
      'Tài liệu tổng hợp vai trò liên kết giữa Điện toán đám mây, Internet vạn vật, Dữ liệu lớn và Trí tuệ nhân tạo trong kiến trúc hệ thống hiện đại.',
    content: `Nội dung trọng tâm:
- IoT (Internet of Things): Lớp cảm biến thu thập tín hiệu thực tế từ môi trường vật lý.
- Cloud Computing: Hạ tầng tính toán và lưu trữ co giãn linh hoạt (IaaS, PaaS, SaaS).
- Big Data (5V): Volume (Khối lượng), Velocity (Tốc độ), Variety (Đa dạng), Veracity (Độ tin cậy), Value (Giá trị).
- AI & Tự động hóa: Tầng xử lý thông minh chuyển dữ liệu thô thành dự đoán và quyết định hành động.`,
    durationOrPages: '18 trang đọc thêm',
    updatedAt: '2026-09-12',
  },
  {
    id: 'res-03',
    title: 'Chương 2: Cấu trúc Dữ liệu, Cơ sở dữ liệu và Hạ tầng Đám mây',
    topic: 'Dữ liệu và hạ tầng số',
    type: 'Slide bài giảng',
    summary:
      'Tìm hiểu dữ liệu có cấu trúc, bán cấu trúc và phi cấu trúc; mô hình lưu trữ đám mây và quy trình quản trị vòng đời dữ liệu.',
    content: `Tóm tắt bài giảng:
1. Phân loại dữ liệu: Bảng biểu SQL/CSV (có cấu trúc), JSON/XML (bán cấu trúc), văn bản/hình ảnh/âm thanh (phi cấu trúc).
2. Khái niệm Data Warehouse vs. Data Lake trong doanh nghiệp.
3. Bảo toàn dữ liệu: Quy tắc sao lưu 3-2-1 và phân quyền truy cập theo vai trò (RBAC).
4. Nhận diện kết nối mạng an toàn: HTTPS, VPN, và xác thực đa yếu tố (MFA).`,
    durationOrPages: '28 trang slide',
    updatedAt: '2026-09-19',
  },
  {
    id: 'res-04',
    title: 'Lab 01: Tổ chức, làm sạch và trực quan hóa dữ liệu lớp học bằng bảng tính',
    topic: 'Dữ liệu và hạ tầng số',
    type: 'Bài tập / Lab',
    summary:
      'Bài thực hành chuẩn hóa định dạng ngày tháng, xử lý giá trị thiếu và dựng biểu đồ thống kê từ tập dữ liệu CSV thực tế.',
    content: `Yêu cầu thực hành (thời lượng 45 phút):
Bước 1: Nhập tập dữ liệu điểm danh và điểm quá trình định dạng CSV (UTF-8).
Bước 2: Chuẩn hóa cột Họ tên, loại bỏ khoảng trắng thừa (TRIM), kiểm tra trùng lặp Mã sinh viên.
Bước 3: Sử dụng hàm COUNTIF / SUMIFS tính tỷ lệ chuyên cần theo từng tuần học.
Bước 4: Trình bày 2 biểu đồ cột/đường trực quan hóa xu hướng chuyên cần của lớp.

Sản phẩm nộp: File bảng tính (.xlsx) hoặc link Google Sheets đặt quyền xem.`,
    durationOrPages: 'Bài Lab 45 phút',
    updatedAt: '2026-09-22',
  },
  {
    id: 'res-05',
    title: 'Chương 3: Từ Trí tuệ nhân tạo cổ điển đến Học máy (Machine Learning)',
    topic: 'Cơ sở về Trí tuệ nhân tạo & Machine Learning',
    type: 'Slide bài giảng',
    summary:
      'Lộ trình phát triển AI, phân biệt AI, Machine Learning và Deep Learning; các bài toán Học có giám sát, Không giám sát và Học tăng cường.',
    content: `Nội dung chính:
1. Phân biệt khái niệm lồng nhau: Artificial Intelligence > Machine Learning > Neural Networks > Deep Learning.
2. Ba nhánh Học máy phổ biến:
   - Supervised Learning (Có giám sát): Phân loại email rác, dự đoán điểm số, nhận diện chữ viết tay.
   - Unsupervised Learning (Không giám sát): Phân cụm khách hàng, phát hiện bất thường.
   - Reinforcement Learning (Học tăng cường): Tác tử học qua phần thưởng và thử-sai.
3. Quy trình huấn luyện mô hình cơ bản: Thu thập dữ liệu -> Chia tập Train/Validation/Test -> Huấn luyện -> Đánh giá (Accuracy, Precision, Recall).`,
    durationOrPages: '36 trang slide',
    updatedAt: '2026-10-03',
  },
  {
    id: 'res-06',
    title: 'Thực hành trực quan: Huấn luyện mô hình phân loại hình ảnh không cần code',
    topic: 'Cơ sở về Trí tuệ nhân tạo & Machine Learning',
    type: 'Liên kết tham khảo',
    summary:
      'Công cụ Teachable Machine giúp sinh viên tự thu thập mẫu, huấn luyện mạng nơ-ron và kiểm thử độ chính xác trực tiếp trên trình duyệt.',
    content: `Hướng dẫn sử dụng Teachable Machine trong buổi học:
1. Chọn "Image Project" -> "Standard image model".
2. Tạo 2-3 lớp đối tượng (ví dụ: Sách giáo trình, Bút viết, Điện thoại) và chụp 25-30 mẫu mỗi lớp ở nhiều góc ánh sáng khác nhau.
3. Nhấn "Train Model" và quan sát quá trình học theo từng Epoch.
4. Kiểm tra hiện tượng Overfitting khi thay đổi phông nền hoặc góc quay camera.`,
    url: 'https://teachablemachine.withgoogle.com/',
    durationOrPages: 'Công cụ web tương tác',
    updatedAt: '2026-10-07',
  },
  {
    id: 'res-07',
    title: 'Chương 4: Nguyên lý Mô hình Ngôn ngữ Lớn (LLM) & Kỹ thuật Prompting',
    topic: 'Ứng dụng AI tạo sinh',
    type: 'Slide bài giảng',
    summary:
      'Cách mô hình Transformer dự đoán token tiếp theo, hiện tượng ảo giác (Hallucination) và công thức viết Prompt hiệu quả trong học tập.',
    content: `Tóm tắt kiến thức cốt lõi:
1. Generative AI là gì? Khác biệt giữa AI phân biệt (Discriminative) và AI tạo sinh (Generative).
2. Cơ chế hoạt động của LLM: Tokenization, Context Window, và xác suất sinh từ tiếp theo.
3. Khung viết Prompt R-C-T-F (Role - Context - Task - Format):
   - Role: Đóng vai chuyên gia/trợ giảng phù hợp.
   - Context: Cung cấp bối cảnh, trình độ người học, ràng buộc dữ liệu.
   - Task: Yêu cầu cụ thể (tóm tắt, so sánh, lập bảng, phản biện).
   - Format: Định dạng đầu ra mong muốn.
4. Kỹ thuật Few-shot prompting và Chain-of-Thought để giảm sai sót suy luận.`,
    durationOrPages: '30 trang slide',
    updatedAt: '2026-10-18',
  },
  {
    id: 'res-08',
    title: 'Lab 02: Thiết kế trợ lý học tập và kiểm chứng thông tin từ AI tạo sinh',
    topic: 'Ứng dụng AI tạo sinh',
    type: 'Bài tập / Lab',
    summary:
      'Sinh viên thực hành xây dựng bộ câu lệnh ôn tập môn học và thực hiện đối chiếu nguồn trích dẫn để phát hiện lỗi ảo giác của AI.',
    content: `Nhiệm vụ thực hành:
Phần A: Chọn 1 chủ đề trong môn học, viết 3 phiên bản Prompt từ cơ bản đến có cấu trúc rõ ràng và so sánh chất lượng câu trả lời.
Phần B: Yêu cầu AI tạo 5 câu hỏi trắc nghiệm kèm giải thích, sau đó tự kiểm chứng lại đáp án bằng giáo trình chuẩn.
Phần C: Ghi lại ít nhất 1 lỗi suy luận hoặc thông tin chưa chính xác (nếu có) và cách chỉnh sửa câu lệnh để khắc phục.`,
    durationOrPages: 'Bài tập nhóm 2 tuần',
    updatedAt: '2026-10-25',
  },
  {
    id: 'res-09',
    title: 'Chương 5: Đạo đức AI, Quyền riêng tư, Bản quyền và Liêm chính học thuật',
    topic: 'Đạo đức và an toàn trong sử dụng AI',
    type: 'Slide bài giảng',
    summary:
      'Nhận diện thiên lệch dữ liệu (Bias), bảo vệ dữ liệu cá nhân khi dùng công cụ AI công cộng và quy tắc trích dẫn minh bạch trong bài làm.',
    content: `Các nguyên tắc bắt buộc khi sử dụng AI trong học tập:
1. Không đưa dữ liệu nhạy cảm (CCCD, bảng điểm, mật khẩu, tài liệu nội bộ) vào các công cụ AI công cộng nếu không tắt chế độ lưu lịch sử huấn luyện.
2. Thiên lệch thuật toán (Algorithmic Bias): Hiểu rằng mô hình phản ánh định kiến có sẵn trong dữ liệu huấn luyện.
3. Liêm chính học thuật: Sử dụng AI để gợi ý dàn ý, giải thích khái niệm hoặc kiểm tra ngữ pháp; không sao chép nguyên văn bài làm do AI viết để nộp như sản phẩm tự nghiên cứu.
4. Phòng chống lừa đảo Deepfake và xác thực thông tin đa nguồn.`,
    durationOrPages: '26 trang slide',
    updatedAt: '2026-11-05',
  },
  {
    id: 'res-10',
    title: 'Khuyến nghị của UNESCO về Đạo đức trong Trí tuệ nhân tạo',
    topic: 'Đạo đức và an toàn trong sử dụng AI',
    type: 'Liên kết tham khảo',
    summary:
      'Tài liệu khung chuẩn quốc tế đầu tiên về đạo đức AI, nhấn mạnh tính minh bạch, trách nhiệm giải trình và quyền con người.',
    content: `Các giá trị cốt lõi theo khuyến nghị của UNESCO:
- Tôn trọng và bảo vệ nhân quyền, phẩm giá con người.
- Bảo đảm sự công bằng, không phân biệt đối xử.
- Tính minh bạch và khả năng giải thích được của hệ thống AI.
- Con người luôn giữ quyền giám sát và chịu trách nhiệm cuối cùng đối với các quyết định quan trọng.`,
    url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics',
    durationOrPages: 'Tài liệu tham khảo UNESCO',
    updatedAt: '2026-11-10',
  },
];
