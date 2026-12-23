import { t } from './guide';

function check(id: string, vi: string, en: string) {
  return { id, text: t(vi, en) };
}

// Readiness prompts for representative evidence. IDs are stable across translations.
export const pciChecks = [
  check(
    '1',
    'Đối chiếu sơ đồ luồng dữ liệu thẻ với quy tắc mạng. Xác nhận lý do cho từng kết nối được phép.',
    'Compare card data flows with network rules. Verify the justification for each permitted connection.',
  ),
  check(
    '2',
    'So sánh cấu hình đang chạy với cấu hình chuẩn. Kiểm tra tài khoản mặc định và dịch vụ không cần thiết.',
    'Compare live configurations with secure baselines. Review default accounts and unnecessary services.',
  ),
  check(
    '3',
    'Kiểm kê dữ liệu tài khoản đã lưu, thời hạn xóa và cách bảo vệ số thẻ. Kiểm tra cả bản sao lưu và nhật ký.',
    'Inventory stored account data, retention periods and protection of card numbers. Include backups and logs.',
  ),
  check(
    '4',
    'Kiểm tra từng đường truyền dữ liệu thẻ qua mạng công cộng, giao thức mã hóa và hiệu lực chứng thư.',
    'Verify strong encryption and certificate validity for cardholder data sent over open public networks.',
  ),
  check(
    '5',
    'Kiểm tra phạm vi bảo vệ chống mã độc, trạng thái cập nhật và cách xử lý cảnh báo gần nhất.',
    'Review malware protection coverage, update status and handling of the latest alert.',
  ),
  check(
    '6',
    'Chọn một thay đổi phần mềm và đối chiếu hồ sơ rà soát mã nguồn, vá lỗi, kiểm thử và phê duyệt phát hành.',
    'Trace a software change through code review, vulnerability remediation, testing and release approval.',
  ),
  check(
    '6.4.2',
    'Kiểm tra biện pháp tự động bảo vệ ứng dụng web công khai đang hoạt động và được cập nhật. Đối chiếu nhật ký với hành động chặn hoặc phản hồi cảnh báo ngay.',
    'Check that automated protection for public web applications is active and current. Trace logged attacks to blocking or immediate alert handling.',
  ),
  check(
    '6.4.3',
    'Đối chiếu script thực thi trên trang thanh toán với danh mục có lý do sử dụng, phê duyệt và biện pháp đảm bảo tính toàn vẹn.',
    'Match scripts running on payment pages to an inventory with written justification, authorization and integrity controls.',
  ),
  check(
    '7',
    'Đối chiếu quyền truy cập dữ liệu thẻ và hệ thống với vai trò công việc và phê duyệt của người phụ trách.',
    'Match access to cardholder data and systems to job responsibilities and documented approvals.',
  ),
  check(
    '8',
    'Kiểm tra định danh riêng, thu hồi tài khoản và bằng chứng xác thực đa yếu tố cho các luồng truy cập thuộc diện áp dụng.',
    'Check unique identities, account revocation and multifactor authentication evidence for applicable access paths.',
  ),
  check(
    '9',
    'Kiểm tra quyền vào khu vực hạn chế, sổ khách và việc bảo quản phương tiện chứa dữ liệu thẻ.',
    'Review restricted area access, visitor records and custody of media containing cardholder data.',
  ),
  check(
    '10',
    'Kiểm tra nhật ký truy cập, biện pháp chống sửa đổi và hồ sơ xử lý sự kiện bất thường.',
    'Review access logs, tamper protection and records of investigations into anomalous events.',
  ),
  check(
    '11',
    'Đối chiếu lịch quét lỗ hổng và kiểm thử xâm nhập với báo cáo, bằng chứng khắc phục và kết quả kiểm tra lại.',
    'Compare vulnerability scanning and penetration testing schedules with reports, remediation records and retest results.',
  ),
  check(
    '11.6.1',
    'Kiểm tra lịch giám sát nội dung và tiêu đề HTTP liên quan đến bảo mật của trang thanh toán mà trình duyệt nhận. Xác nhận cảnh báo thay đổi trái phép đến đúng người.',
    'Review the monitoring schedule for browser-received payment page content and security-related HTTP headers. Verify that unauthorized change alerts reach the assigned team.',
  ),
  check(
    '12',
    'Xác nhận phạm vi đánh giá, người chịu trách nhiệm, đào tạo, giám sát nhà cung cấp và biên bản diễn tập ứng phó sự cố.',
    'Confirm assessment scope, ownership, training, service provider oversight and records of incident response exercises.',
  ),
];
