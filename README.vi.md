# Cloudflare Starter Hub

[![Deploy](https://github.com/sycu8/cloudflare-onboarding-journey/actions/workflows/deploy.yml/badge.svg?branch=main&event=push)](https://github.com/sycu8/cloudflare-onboarding-journey/actions/workflows/deploy.yml) &nbsp; [**English**](README.md) · [Trang chủ](https://onboarding.orangecloud.vn/) · [Đóng góp](.github/CONTRIBUTING.md) · [Giấy phép MIT](LICENSE)

Học Cloudflare bằng tiếng Việt qua các tình huống thực tế. Bạn có thể theo dõi đường đi của một yêu cầu, thay đổi cấu hình trong mô phỏng và xem kết quả ngay trên trình duyệt. Giao diện cũng hỗ trợ tiếng Anh và tiếng Khmer.

**[Bắt đầu trong 30 phút](https://onboarding.orangecloud.vn/start-here/)** &nbsp; · &nbsp; [Chọn lộ trình](https://onboarding.orangecloud.vn/tracks/) &nbsp; · &nbsp; [So sánh các gói](https://onboarding.orangecloud.vn/plans/#full-comparison)

[![Cloudflare Starter Hub · 5 lộ trình học và 118 tính năng của bốn gói website](.github/assets/social-preview.jpg)](https://onboarding.orangecloud.vn/)

## Tính năng mới

- **[So sánh bốn gói website](https://onboarding.orangecloud.vn/plans/#full-comparison)** · Nhấn vào tên bất kỳ trong 118 tính năng để đọc giải thích ngắn bằng tiếng Việt hoặc tiếng Anh. Bạn có thể lọc theo nhóm hoặc chỉ xem điểm khác nhau giữa Business và Enterprise. Tên từng gói nằm trên một dòng. Trên điện thoại, mỗi giá trị đều đi kèm tên gói.
- **[Tiến độ của tôi](https://onboarding.orangecloud.vn/progress/)** · Học tiếp từ bài đang dở, đánh dấu từng bài đã hoàn thành và nhận huy hiệu khi học xong một lộ trình. Tiến độ được lưu trên trình duyệt bạn đang dùng.
- **[Trang chủ](https://onboarding.orangecloud.vn/)** · Ba nút đưa bạn đến bài viết gỡ lỗi, bài học đầu tiên và [12 câu hỏi tự kiểm tra](https://onboarding.orangecloud.vn/quiz/beginner-readiness/) có giải thích đáp án.
- **[Học trên điện thoại](https://onboarding.orangecloud.vn/tracks/)** · Các thẻ bài học tự điều chỉnh theo chiều rộng màn hình. Nút mở bài và chuyển bài nằm cùng vị trí trên các thẻ trong mỗi hàng.

## Khi nào số yêu cầu đến máy chủ gốc tăng gấp đôi?

Trong [bài mô phỏng](https://onboarding.orangecloud.vn/architecture-compare/), giữ nguyên 1.000 lượt tải ảnh và giảm tỷ lệ cache hit từ 80% xuống 60%. Số yêu cầu đến máy chủ gốc tăng từ 200 lên 400. Bạn thử tăng tỷ lệ cache hit lên 90% xem còn bao nhiêu yêu cầu đến máy chủ nhé.

[![Mô phỏng 1.000 lượt tải ảnh. Bộ nhớ đệm đáp ứng 800 lượt, máy chủ gốc nhận 200 lượt còn lại. Nhấn để mở bài thực hành.](.github/assets/cache-lab.svg)](https://onboarding.orangecloud.vn/architecture-compare/)

## Năm lộ trình học

[Buổi học đầu tiên](https://onboarding.orangecloud.vn/start-here/) dẫn bạn qua sáu tình huống ở một tòa soạn tại TP.HCM. Độc giả mở ảnh hiện trường, còn biên tập viên mở bản thảo chưa công bố. Hệ thống cần xử lý hai yêu cầu này khác nhau thế nào?

| Lộ trình | Câu hỏi thực hành |
| --- | --- |
| [Bảo vệ ứng dụng](https://onboarding.orangecloud.vn/tracks/application-services/) | Khi nào tường lửa nên chặn yêu cầu? Khi nào bộ nhớ đệm có thể trả ảnh ngay? |
| [Xây dựng ứng dụng](https://onboarding.orangecloud.vn/tracks/developer-platform/) | Làm sao để Worker nhớ đúng cuộc trò chuyện khi người dùng hỏi tiếp? |
| [Cloudflare One](https://onboarding.orangecloud.vn/tracks/cloudflare-one/) | Làm sao để cộng tác viên chỉ truy cập được ứng dụng cần dùng? |
| [Áp dụng AI an toàn](https://onboarding.orangecloud.vn/tracks/ai-security-adoption/) | Trợ lý AI được đọc dữ liệu nào và khi nào phải chờ phê duyệt? |
| [Vận hành hệ thống](https://onboarding.orangecloud.vn/tracks/operational-excellence/) | Nếu website chậm sau một lần cập nhật, số liệu nào giúp bạn quyết định có nên quay lại phiên bản trước? |

Bạn muốn học theo lịch? Bắt đầu với [7 ngày đầu tiên](https://onboarding.orangecloud.vn/first-week/) hoặc chọn [lộ trình theo vai trò](https://onboarding.orangecloud.vn/roadmaps/).

## Công cụ và bài thực hành

| Chủ đề | Bạn có thể làm gì? |
| --- | --- |
| [Anycast](https://onboarding.orangecloud.vn/anycast/) | Thử đổi nhà mạng tại Hà Nội và quan sát vì sao cùng một địa chỉ IP lại dẫn đến các điểm phục vụ khác nhau. |
| [Thiết kế kiến trúc](https://onboarding.orangecloud.vn/architecture-builder/) · [Theo dõi yêu cầu](https://onboarding.orangecloud.vn/unified-platform/) | Chọn các thành phần hệ thống rồi theo dõi từng bước để tìm nơi yêu cầu bị chặn. |
| [Bảo mật ứng dụng](https://onboarding.orangecloud.vn/best-practices/) | Thử biểu thức WAF với dữ liệu mẫu, kiểm tra xung đột giữa các quy tắc và xem cấu hình xuất cho Terraform hoặc API. |
| [AI Agent](https://onboarding.orangecloud.vn/agent-playground/) · [Cloudflare OS](https://onboarding.orangecloud.vn/cloudflare-os-playground/) | Xem kết quả công cụ trả về và quyết định có duyệt bước tiếp theo của trợ lý trong môi trường mô phỏng hay không. |
| [Cloudflare One](https://onboarding.orangecloud.vn/cheatsheets/cloudflare-one-enterprise-vs-paygo/#full-comparison) · [Dịch vụ hỗ trợ](https://onboarding.orangecloud.vn/cheatsheets/enterprise-support-success-packages/#full-comparison) | Đối chiếu gói Cloudflare One và các mức hỗ trợ trong từng bảng riêng. |

Bạn có thể xem [164 hướng dẫn triển khai](https://onboarding.orangecloud.vn/resources/#cloudflare-resources), đọc [blog](https://onboarding.orangecloud.vn/blog/) hoặc [tìm theo chủ đề](https://onboarding.orangecloud.vn/search/). Một số bài học và công cụ còn dùng tiếng Anh khi chưa có bản dịch.

## Chạy trên máy cá nhân

Cài Node.js **từ 22.12** và npm. Bạn có thể mở các trang tĩnh mà không cần tài khoản Cloudflare.

```sh
git clone https://github.com/sycu8/cloudflare-onboarding-journey.git
cd cloudflare-onboarding-journey
npm ci
npm run dev
```

Mở [localhost:4321](http://localhost:4321). [Hướng dẫn phát triển](docs/DEVELOPMENT.md) trình bày cách chạy Pages Functions, kiểm thử và triển khai.

## Đóng góp cho dự án

Dự án dùng Astro để tạo trang, React cho các công cụ tương tác và Tailwind CSS cho giao diện. Website và các hàm xử lý yêu cầu chạy trên Cloudflare Pages.

| Nội dung cần sửa | Tệp hoặc thư mục |
| --- | --- |
| Bài học và lộ trình | [Lộ trình](src/data/tracks.ts) · [Thứ tự bài học](src/data/trackFlow.ts) · [Tòa soạn](src/data/newsroom.ts) |
| Tính năng và hạn mức từng gói | [Giải thích](src/data/planExplanations.ts) · [Hạn mức đã rà soát](src/data/cloudflarePlans.ts) · [Bảng so sánh](src/components/interactive/PlanComparisonTable.tsx) |
| Bài mô phỏng và hướng dẫn | [Công cụ](src/components/platform/) · [Bảo mật ứng dụng](src/data/appsec/) |
| Hạ tầng và kiểm thử | [Functions](functions/) · [Cấu trúc dữ liệu](migrations/) · [Playwright](tests/) |

Trước khi mở pull request, hãy đọc [hướng dẫn đóng góp](.github/CONTRIBUTING.md) và [phạm vi ảnh hưởng của từng thư mục](docs/CONTRIBUTION_MAP.md). Nếu phát hiện thông tin cũ, hãy [gửi góp ý](https://github.com/sycu8/cloudflare-onboarding-journey/issues/new) kèm đường dẫn và nội dung cần sửa.

[@sycu8](https://github.com/sycu8) duy trì dự án · [Giấy phép MIT](LICENSE) · Đây là dự án cộng đồng độc lập, không thuộc Cloudflare, Inc.
