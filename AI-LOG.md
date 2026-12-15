# AI-LOG
## AI-LOG.md — GradStudio PA#2

Nhật ký dưới đây ghi lại các yêu cầu đã nhờ assistant hỗ trợ trong cuộc trò chuyện. Các mục kiểm thử chỉ được ghi là đã chạy khi có căn cứ; việc assistant đọc hoặc đề xuất checklist không được xem là kết quả kiểm thử.

Tên file và đường dẫn trong mục lịch sử phản ánh trạng thái tại thời điểm tác vụ; chúng có thể đã được đổi tên hoặc xóa trong các cập nhật sau và không nhất thiết còn tồn tại trong repository hiện tại.

Phân công hiện tại: Thành viên A — Nguyễn Anh Tuấn (`index.html`); Thành viên B — Lê Công Phúc (`studio.html`); Thành viên C — Đặng Hồng Minh (`booking.html`). Trong nội dung lịch sử, nhãn Màn 1/2/3 lần lượt chỉ các file này; tên `page2.html` và `page3.html` là tên cũ được ghi theo thời điểm tác vụ.

## 2026-11-04 — Khôi phục `index.html`
Tool: Codex (OpenAI Codex desktop).
Asked for: Dựng lại `index.html` sau khi người dùng lỡ xóa bản đã chỉnh và giữ liên kết stylesheet của dự án.
Kept: Nội dung và luồng tĩnh của `index.html`, cùng các class/component hiện có.
Changed: Tạo lại trang sau khi người dùng báo file bị mất; đối chiếu liên kết hiện tại và xác nhận `index.html` dùng `style.css`. Không chạy Nu Checker hay kiểm tra viewport trong mục này.
Rejected: Không thêm backend, chức năng đồng bộ giả hoặc tài nguyên ngoài để dựng lại trang.

## 2026-11-04 — Thống nhất tên stylesheet trong tài liệu
Tool: Codex (OpenAI Codex desktop).
Asked for: Sửa README và AGENTS.md để ghi `style.css` là stylesheet chung, còn `styles.css` sẽ được xóa sau khi các trang chuyển sang file chung.
Kept: Quyết định dùng một file CSS chung và điều kiện chờ `studio.html` và `booking.html` chuyển xong.
Changed: Cập nhật hướng dẫn để phân biệt `style.css` chính thức với `styles.css` tạm; khi rà lại, cả README và AGENTS.md đều ghi rõ trạng thái này.
Rejected: Không xóa `styles.css` trước khi các trang còn lại chuyển xong, theo quy tắc dự án.

## 2026-11-04 — Rà soát `index.html` theo ảnh tham chiếu
Tool: Codex (OpenAI Codex desktop).
Asked for: Xem index và CSS đã chỉnh có ổn không, không sửa tùy tiện.
Kept: Nội dung tiếng Việt, cấu trúc ngữ nghĩa và luồng liên kết hiện có.
Changed: Không sửa file theo yêu cầu; đối chiếu ảnh tham chiếu và chỉ ra các chỗ giao diện cần xem lại như hero desktop, header, chat và thanh chọn màn hình.
Rejected: Không chỉnh HTML/CSS trong lượt rà soát này; không tuyên bố đã chạy W3C hoặc kiểm tra responsive.

## 2026-11-04 — Font cục bộ và vùng bấm
Tool: Codex (OpenAI Codex desktop).
Asked for: Bỏ Google Fonts và sửa các vùng bấm nhỏ hơn yêu cầu 44px.
Kept: Quy tắc font dùng được khi offline và hệ thống token/component hiện có.
Changed: Bỏ phụ thuộc tải font từ Google và nâng các điều khiển độc lập được nêu trong yêu cầu lên tối thiểu 44px; căn cứ là quy định AGENTS.md và các kích thước nhỏ đã được rà ra trước đó. Không chạy kiểm tra đa trình duyệt trong lượt này.
Rejected: Không giữ link Google Fonts hoặc dựa vào font tải từ Internet, vì trái quy tắc dự án.

## 2026-11-04 — Sửa hiển thị font tiếng Việt
Tool: Codex (OpenAI Codex desktop).
Asked for: Đổi font vì một số chữ tiếng Việt hiển thị lỗi trong ảnh người dùng gửi.
Kept: Phân cấp serif cho tiêu đề, sans-serif cho nội dung và yêu cầu không tải font từ Internet.
Changed: Điều chỉnh lựa chọn font/fallback cục bộ sau khi ảnh cho thấy dấu tiếng Việt hiển thị không ổn; chưa có kiểm tra riêng trên nhiều hệ điều hành để xác nhận kết quả đồng nhất.
Rejected: Không thêm Google Fonts hay font CDN để xử lý lỗi, vì AGENTS.md cấm phụ thuộc font mạng.

## 2026-11-04 — Ảnh và bố cục thẻ gói chụp
Tool: Codex (OpenAI Codex desktop).
Asked for: Hỏi có cần lấy ảnh từ Internet không; sau đó nhờ sửa thẻ Kỷ yếu lớp bị lệch khi đã thêm ảnh ba gói.
Kept: Các ảnh người dùng bổ sung trong `assets/images/` và nội dung/giá của ba gói.
Changed: Sau khi ảnh chụp cho thấy ảnh thẻ đầu thấp hơn hai thẻ còn lại và nội dung lệch hàng, chỉnh CSS để ảnh các thẻ dùng cùng tỷ lệ khung, card xếp cột và nút tư vấn nằm cuối card. Chưa chạy lại browser/responsive test sau chỉnh sửa này.
Rejected: Không tải ảnh ngoài hoặc thay ảnh/nội dung gói; ảnh nên nằm trong repository theo quy tắc dự án.

## 2026-11-04 — Tích hợp mã nguồn và dựng khung `page3.html` (sau đổi tên thành `booking.html`)
Tool: Antigravity (Google DeepMind).
Asked for: Kéo (git pull) branch `feat/gradstudio-foundation-css`, giải quyết xung đột stylesheet và dựng khung tĩnh hoàn chỉnh cho `page3.html` khớp thiết kế `03-customer-appointment.png`.
Kept: Dữ liệu mẫu chuẩn PA#1 (khách hàng Nguyễn Thùy Linh, mã booking GS-1024, ngày chụp Thứ Bảy 24/10/2026, gói Tốt nghiệp Premium 1.800.000đ, cọc 30% 540.000đ, còn lại 70% 1.260.000đ), các class tiện ích chung và liên kết tương đối giữa các trang.
Changed: Ghép CSS của `index.html` và `page3.html` vào file chung `style.css`; dựng cấu trúc trang lịch/đặt cọc (sau đổi tên thành `booking.html`) gồm header tài khoản, thanh 4 tab trạng thái lịch, lịch tuần 43 đánh dấu ngày 24, timeline 3 mốc thời gian (09:00 bị trùng, 13:00–14:00 makeup Mai, 14:00–16:00 chụp Tuấn), khối tóm tắt chi phí cọc, bản đồ vị trí studio SVG và thanh chuyển vai trò demo.
Rejected: Không thêm JavaScript hay backend để đồng bộ trạng thái booking/tin nhắn giữa các trang; không dùng thư viện CSS hay icon bên ngoài.

## 2026-11-04 — Tùy chỉnh avatar tròn và thêm ghi chú đề xuất studio
Tool: Antigravity (Google DeepMind).
Asked for: Người dùng gửi ảnh giao diện thực tế yêu cầu sửa ảnh đại diện khách hàng thành hình tròn và bổ sung khối thông báo ghi chú đề xuất của studio.
Kept: Tinh thần thiết kế, màu sắc thương hiệu GradStudio và các thành phần hiện có trên trang.
Changed: Sau khi kiểm tra ảnh gửi thấy avatar đang hiển thị hình chữ nhật, cập nhật CSS `.user-avatar-img` có `border-radius: 50%`, `overflow: hidden`, `object-fit: cover`; tạo component `.schedule-proposal-callout` kèm icon SVG với nội dung giải thích studio đề xuất chụp lúc 14:00 do makeup lúc 09:00 đã kín lịch.
Rejected: Không dùng ảnh trực tuyến hay thư viện icon ngoài; dùng ảnh cục bộ `assets/images/avatar-linh.jpg` và inline SVG.

## 2026-11-04 — Khắc phục lỗi dấu tiếng Việt trên tiêu đề Serif
Tool: Antigravity (Google DeepMind).
Asked for: Người dùng gửi ảnh chụp màn hình hiển thị lỗi font chữ: từ "Chụp ảnh tố ́ t nghiệp" bị tách rời dấu sắc và chữ "t" trên trình duyệt Windows.
Kept: Nguyên tắc thiết kế PA#1 dùng font Serif thanh lịch cho tiêu đề và Sans-serif cho nội dung; quy tắc cấm tải font từ Internet (offline-first).
Changed: Nhận diện lỗi rendering font `Georgia` khi kết hợp ký tự tiếng Việt có dấu trên một số bản phân phối Windows; thay thế khai báo biến CSS `--gs-font-serif` thành `Cambria, "Times New Roman", serif` để dấu hiển thị liền khối, sắc nét.
Rejected: Không nhúng Google Fonts hay CDN font bên ngoài để sửa lỗi, tuân thủ nghiêm ngặt AGENTS.md.

## 2026-11-04 — Kiểm tra Responsive và Horizontal Scroll `booking.html`
Tool: Antigravity (Google DeepMind).
Asked for: Hướng dẫn người dùng cách kiểm tra trang trên 3 thiết bị và đo đạc hiện tượng tràn layout (horizontal scroll) theo chuẩn rubric.
Kept: Layout mobile-first, cấu trúc 1 cột ở mobile (< 768px), 2 cột ở desktop (1280px).
Changed: Hướng dẫn sử dụng DevTools Device Toolbar và chạy các đoạn script console: `scrollWidth > clientWidth` và bộ lọc phần tử tràn viền phải. Người dùng chạy lệnh tại 1280px xác nhận `scrollWidth === clientWidth === 1280` (kết quả false - không tràn). Rà soát và đảm bảo các nút bấm (`.booking-tab`, `.gs-btn`, `.demo-link`) đều đạt chiều cao tối thiểu 44px tại 360px.
Rejected: Không dùng `overflow-x: hidden` trên `html`, `body` hoặc wrapper để che lỗi tràn.

## 2026-11-04 — Khắc phục triệt để 3 lỗi W3C Nu Checker trên page3.html
Tool: Antigravity (Google DeepMind).
Asked for: Người dùng gửi ảnh chụp kết quả kiểm tra W3C HTML Nu Checker cho `page3.html` phát hiện 3 lỗi ARIA nghiêm trọng và nhờ sửa.
Kept: Toàn bộ nội dung giao diện, khả năng tiếp cận (Accessibility) và trải nghiệm người dùng của `booking.html`.
Changed:
1. Sửa lỗi dòng 25 và 200: Gỡ thuộc tính `aria-label` khỏi hai thẻ generic `div` (`.user-profile` và `.booking-pricing-box`) vì theo đặc tả W3C HTML/ARIA, thẻ `div` vô danh không được phép mang `aria-label` trực tiếp (thay vào đó thông tin đã được thể hiện rõ ràng qua text và thẻ alt).
2. Sửa lỗi dòng 49: Thẻ `<button role="tab" aria-selected="true">` bị lỗi do thiếu `role="tabpanel"` tương ứng. Khắc phục bằng cách chuyển container sang `<div class="booking-tabs" role="group" aria-label="Bộ lọc trạng thái lịch chụp">` và bỏ `role="tab"` khỏi các nút, sử dụng class trạng thái `.active` thuần HTML/CSS.
3. Người dùng kiểm tra lại trên W3C Nu Checker đạt kết quả xanh lá: **0 Errors, 0 Warnings** và lưu minh chứng vào `checks/validator-page3.png` và `screenshots/validator-page3.png`.
4. Biên soạn hồ sơ kiểm thử thủ công chi tiết `checks/manualcheckbooking.md`.
Rejected: Không tạo các thẻ tabpanel rỗng để qua mặt validator, không viết JavaScript giả lập tương tác tab trái với bản chất prototype tĩnh.

## 2026-11-05 — Dựng lại ba màn hình theo brief cuối (index / studio / booking + styles.css)
Tool: Claude (Anthropic, claude.ai, có môi trường chạy mã).
Asked for: Dựng lại `index.html`, `styles.css`, đổi `page2.html` thành `studio.html` và `page3.html` thành `booking.html` theo `GradStudio-final-project-brief.pdf` (ưu tiên hơn AGENTS.md cũ khi mâu thuẫn): `index.html` là câu hỏi ban đầu của Linh, `studio.html` là trạng thái Admin sau khi Linh đồng ý 14:00 (xung đột Mai 08:00–12:00, "Tạo booking" enabled), `booking.html` là GS-1024 "Đã thống nhất lịch · Chờ cọc 30%" với nút cọc disabled. Yêu cầu bỏ nút demo, chat nổi, ảnh người thật chưa xác minh quyền, JavaScript; sau đó kiểm tra và báo cáo trung thực.
Kept: Toàn bộ `:root` token (màu, spacing, font Cambria/serif), phần reset, `.gs-btn`, `.gs-input/.gs-select`, `.gs-card`, `.gs-stack`, header/nav `.site-header__inner`; dữ liệu chuẩn GS-1024 (Linh, Mai, Tuấn, Phòng B, 1.800.000đ / 540.000đ / 1.260.000đ); tên trạng thái "Đã chốt lịch", "Chờ cọc 30%".
Changed: Viết mới `index.html` (hero bằng CSS/chữ lồng "GS", 3 thẻ dịch vụ không ảnh, chat nằm trong luồng trang với ô nhập + nút Gửi disabled kèm ghi chú, quy trình nói rõ chỉ giữ lịch sau khi cọc 30% thành công và kiểm tra lại, link "Nhân viên studio: mở cuộc trò chuyện này"); tạo `studio.html` (danh sách hội thoại, chat, form "Booking mới" nằm dưới chat, danh sách lịch tài nguyên dạng thẻ có chữ ✕/◷ thay vì lưới bị cắt chữ, khung giải thích xung đột, form `action="booking.html"`, link "Khách hàng: xem lịch chụp GS-1024"); tạo `booking.html` (tuần 43 đánh dấu ngày 24, 09:00 gạch ngang + nhãn "Không khả dụng", timeline 13:00–14:00 và 14:00–16:00, nút "Thanh toán cọc 30%" disabled + ghi chú nhìn thấy). `styles.css` = 455 dòng đầu của file tải lên (token, reset, button, field, header) + khối CSS trang mới (breakpoint 768/1200). Bỏ thanh demo "Màn 1/2/3", "Đặt lại demo", nút chat nổi, script, tab lọc, bản đồ/"Xem đường đi", link footer không có đích.
Rejected: Không dùng ảnh trong `assets/images/` (ảnh người thật chưa xác minh quyền), không hotlink, không JavaScript, không `!important`, không `overflow-x: hidden`. Assistant không đọc được file PDF brief vì không được đính kèm — chỉ dựa vào prompt tác vụ và `AGENTS.md` đã tải lên; chưa đối chiếu với PDF. Assistant cũng không đọc `page2.html` (dựng mới hoàn toàn) và không thao tác Git (không `git mv`, không xóa `page2.html`/`page3.html`).

## 2026-11-05 — Kiểm thử ba màn hình do assistant chạy trong sandbox
Tool: Claude (Anthropic, claude.ai) — Playwright/Chromium headless và `html5validator` 0.4.2 (Nu Checker) trong môi trường của assistant, không phải máy của nhóm.
Asked for: Kiểm tra liên kết, tràn ngang, 360/768/1280px, W3C, và chỉ báo cáo kiểm tra đã chạy thật.
Kept: Kết quả đo thực tế; không ghi PASS cho mục chưa chạy.
Changed: Kết quả đã chạy: (1) mọi link nội bộ và anchor trỏ tới file/id tồn tại; mỗi trang đúng 1 `h1`; mọi `label for` khớp `id`; không có `<script>`; (2) `scrollWidth > clientWidth` = false và không phần tử nào vượt cạnh phải tại 360/768/1280 cho cả 3 trang (đo trong context bật JS, nhưng trang không có script); (3) nút/link độc lập `a.gs-btn`, `button`, link nav, logo đều cao ≥ 44px tại 360px; (4) Nu Checker HTML: 0 thông báo cho 3 trang; (5) CSS validator báo lỗi với cú pháp CSS hiện đại ở phần nền (`:where`, `margin-inline`, `color-scheme`, `text-wrap`, `aspect-ratio`, `radial-gradient`) — chưa xử lý. Lỗi AI phát hiện qua ảnh chụp của chính assistant và đã sửa: nút "Gửi" bị xuống dòng thành "G ửi" do `overflow-wrap: anywhere` của `.gs-btn` trong hàng hẹp (thêm `white-space: nowrap` riêng cho nút trong `.composer__row`); ô chọn giờ/gói bị cắt chữ (rút ngắn option, đưa giải thích 09:00 không khả dụng ra dòng chữ hiển thị). Chỉ xem screenshot `studio` 1280 (trước khi sửa), `studio` 360 và `booking` 360; chưa xem lại ảnh `index`.
Rejected: Tại thời điểm đó chưa có kết quả cho kiểm tra bàn phím/focus, tỉ lệ tương phản 4.5:1, DevTools Accessibility, kiểm tra tắt JavaScript trên máy nhóm, screenshot trong `screenshots/` và kết quả trong `checks/`. Nhật ký không ghi các mục này là PASS.

## 2026-11-05 — Điểm chưa thống nhất: tên stylesheet và phạm vi file
Tool: Claude (Anthropic, claude.ai).
Asked for: Bổ sung phần việc của assistant vào `AI-LOG.md` và `brief.md`.
Kept: Toàn bộ nội dung các mục và phần brief của thành viên khác (A, C) không đổi.
Changed: Khi đọc `AI-LOG.md` và `brief.md` được gửi sau, assistant ghi nhận `AGENTS.md` bản tải lên quy định `styles.css` là stylesheet chung, trong khi brief và trao đổi của nhóm xác định `style.css` là file chính thức (và chỉ xóa `styles.css` sau khi các trang chuyển xong). Ba trang assistant xuất ra đang dùng `<link rel="stylesheet" href="docs/pa2/prototype/styles.css">`. Phản hồi khi đó nêu hai phương án đồng bộ tên stylesheet và liên kết, đồng thời ghi rõ assistant chưa đối chiếu CSS thật ở nhánh `feat/gradstudio-foundation-css` mà chỉ dùng file `styles.css` được tải lên. Nội dung này được thêm vào cuối `AI-LOG.md` và Phần III của `brief.md`.
Rejected: Không sửa hay xóa các mục/phần của thành viên khác; không tự đổi tên stylesheet trong lượt này vì chưa được yêu cầu.

## 2026-11-06 — Lê Công Phúc (Thành viên B) nhờ Codex rà soát `studio.html`

- **Yêu cầu:** Kiểm tra `studio.html` theo mẫu manual check của `index.html`, sửa HTML khi thấy lỗi và bổ sung tài liệu.
- **Phát hiện:** Đối chiếu form với PA#1 cho thấy thiếu trường “Loại buổi chụp”. Nhãn “Giờ được chọn” chưa phân biệt giờ chụp với giờ trang điểm. Nút submit mở màn khách hàng nhưng chưa giải thích việc đổi vai trò ngay tại nút.
- **Đã sửa:** Bổ sung trường “Tốt nghiệp cá nhân”, đặt nhãn “Giờ bắt đầu chụp”, liên kết lời giải thích xung đột với ô giờ và ghi rõ đích đến của nút. Bỏ aria-label dư trên đoạn văn giới thiệu Thảo.
- **Kiểm chứng do Codex thực hiện:** Mở file trong Chrome, đo ba viewport, lưu ba ảnh toàn trang khi tắt JavaScript, thử cả hai đường sang booking bằng Enter và gửi HTML đã sửa đến W3C. [Kết quả và giới hạn kiểm tra](docs/pa2/checks/manualcheckstudio.md)

## 2026-11-06 — Đặng Hồng Minh (Thành viên C) rà soát, sửa lỗi W3C và kiểm thử `booking.html`
Tool: Antigravity (Google DeepMind).
Asked for: Hướng dẫn thêm ảnh, kiểm tra và sửa lỗi W3C Nu Html Checker trên `booking.html`, cập nhật `brief.md` và `PROTOTYPE.md`, chuẩn hóa bộ ảnh minh chứng responsive.
Kept: Cấu trúc 3 màn hình và dữ liệu kịch bản chuẩn GS-1024 (Nguyễn Thùy Linh, makeup Mai 13:00–14:00, chụp Tuấn 14:00–16:00, 1.800.000đ / 540.000đ / 1.260.000đ), stylesheet chung `styles.css`.
Changed:
1. Phát hiện và sửa lỗi W3C Nu Html Checker tại dòng 20 của `booking.html`: thẻ `<p>` mặc định có vai trò paragraph nên ARIA cấm gán `aria-label` trực tiếp; gỡ bỏ thuộc tính `aria-label` trên `<p class="user-profile">` (đồng bộ với `index.html` và `studio.html`), kiểm tra lại đạt 0 Errors, 0 Warnings và lưu `checks/validator-booking.png`.
2. Tạo hồ sơ kiểm thử chi tiết `checks/manualcheckbooking.md` và liên kết vào `PROTOTYPE.md`.
3. Đồng bộ bộ ảnh responsive full-page khi tắt JavaScript: `screenshots/booking-360.png`, `screenshots/booking-768.png`, `screenshots/booking-1280.png`.
4. Cập nhật `brief.md`: chuyển phần việc của Thành viên C thành Phần IV đặt sau phần Dựng lại 3 màn hình, loại bỏ các chi tiết cũ về `page3.html`.
Rejected: Không thêm `role` giả tạo để giữ `aria-label`, không dùng ảnh bên ngoài chưa xác minh bản quyền.

## 2026-11-06 — Nhóm kiểm tra lại `studio.html`

- **Người thực hiện:** Nhóm GradStudio.
- **Yêu cầu:** Kiểm tra lại các mục trong báo cáo `studio.html` sau lần kiểm chứng ban đầu.
- **Kết quả:** Nhóm xác nhận các mục kiểm tra trong [`checks/manualcheckstudio.md`](docs/pa2/checks/manualcheckstudio.md) đều PASS và cập nhật báo cáo theo kết quả đó. Kết quả này là lần kiểm tra lại của nhóm, tách biệt với lượt Codex kiểm tra được ghi ở mục trước.
- **Thông tin chưa ghi:** Thành viên thực hiện, thiết bị và công cụ dùng trong lần kiểm tra lại chưa được cung cấp.

## 2026-11-06 — Rà soát hồ sơ PA#2 và ghi chú ảnh PA#1

- **Công cụ:** Codex.
- **Yêu cầu:** Rà soát câu chữ mang tính khuyến nghị của assistant trong tài liệu; xác nhận các tài liệu phản ánh việc nhóm chủ động không nộp lại ảnh PA#1 theo hướng dẫn của giảng viên.
- **Đã rà soát/cập nhật:** `SELF_ASSESSMENT_REPORT.md`, `README.md`, `AGENTS.md`, `PROTOTYPE.md`, `brief.md`, `docs/pa1/README.md` và `docs/pa1/LINK.md`. Các ghi chú AI lịch sử được giữ trong `AI-LOG.md` và `brief.md`; câu chữ mô tả trạng thái được chuyển sang cách ghi nhận trung tính. Những liên kết ảnh PA#1 đã mất được gỡ khỏi tài liệu tham chiếu.
- **Kiểm tra:** `git diff --check` không báo lỗi định dạng. Không chạy kiểm tra giao diện hoặc W3C trong lượt này.

## 2026-11-06 — Đồng bộ tên thành viên và file HTML trong tài liệu

- **Công cụ:** Codex.
- **Yêu cầu:** Xác nhận Thành viên A là Nguyễn Anh Tuấn phụ trách `index.html`, Thành viên B là Lê Công Phúc phụ trách `studio.html`, Thành viên C là Đặng Hồng Minh phụ trách `booking.html`; rà soát cách gọi M1/M2/M3 trong tài liệu và ghi rõ tên file HTML.
- **Đã cập nhật:** Bổ sung bảng phân công trong `README.md`, `AGENTS.md`, `PROTOTYPE.md`, `brief.md` và `SELF_ASSESSMENT_REPORT.md`; thêm tên người phụ trách vào ba báo cáo kiểm tra; dùng tên file HTML trong phần mô tả hiện hành. Các prompt lịch sử được giữ nguyên và có chú giải ánh xạ Màn 1/2/3 sang file hiện tại.
- **Kiểm tra:** Chưa chạy HTML/W3C vì không sửa mã nguồn trong lượt này.

## AI-LOG.md — GradStudio PA#3

Nhật ký này chỉ ghi các tác vụ AI thuộc PA#3. Chỉ ghi kết quả kiểm thử khi có lần chạy hoặc xác nhận thực tế; phân biệt kết quả do assistant chạy với kết quả nhóm/người dùng tự kiểm tra.
## PA#3

### 2026-11-23 — Khởi tạo hạ tầng và hợp đồng API cho Ngày 1 — Tuấn

- **Công cụ:** GitHub Copilot bằng Copilot SDK trong VS Code; Node.js 24.15.0; npm 11.12.1.
- **Yêu cầu:** Làm phần Nguyễn Anh Tuấn Ngày 1 theo kế hoạch PA#3: di chuyển PA#2 vào React/Vite, cấu hình React Router và proxy API, thiết lập dữ liệu demo, tạo hợp đồng API ban đầu và tài liệu `FRONTEND.md`.
- **Đầu vào đã đọc:** [README.md](README.md), [AGENTS.md](docs/pa2/AGENTS.md), [PROTOTYPE.md](docs/pa2/PROTOTYPE.md), [PhanCongPA3.md](docs/pa3/PhanCongPA3.md), [Rubric PA#3](docs/pa3/PA3-rubric-react-front-end.pdf) và [Final project brief PA#3](docs/pa3/GradStudio-final-project-brief.pdf).
- **Đã giữ lại:** Dữ liệu chuẩn PA#2: Khách Linh, Admin Thảo, makeup artist Mai, photographer Tuấn, Phòng B, booking GS-1024, gói Tốt nghiệp Premium, tổng giá 1.800.000đ, cọc 540.000đ và còn lại 1.260.000đ.
- **Đã thay đổi:**
  - Tạo thư mục [client/](client/) bằng Vite và cài `react-router-dom`.
  - Chuyển các luồng/cảnh PA#2 thành route React cơ bản: `/`, `/studio` và `/bookings/GS-1024`.
  - Cấu hình `/api` proxy tới `http://localhost:3001` cho cả `server.proxy` và `preview.proxy` trong [client/vite.config.js](client/vite.config.js).
  - Sao chép `styles.css` và các ảnh cục bộ vào ứng dụng React.
  - Tạo hợp đồng ban đầu trong [docs/api/README.md](docs/api/README.md) và các file `01-auth.md`, `02-catalogue.md`, `03-chat.md`, `04-bookings.md`, `05-staff.md`, `06-admin.md`.
  - Tạo tài liệu [FRONTEND.md](docs/pa3/FRONTEND.md), gồm thông tin nhóm, hướng dẫn chạy, demo accounts và danh sách route ban đầu.
- **Đã kiểm chứng:** Chạy `npm run build` trong `client/` thành công và tạo `client/dist/`. Git working tree sạch sau hai commit.
- **Commit:**
  - `22a47a9` — chuyển prototype PA#2 sang React và cấu hình Vite.
  - `dc6334f` — bổ sung hợp đồng API và tài liệu frontend PA#3 Ngày 1.
- **Chưa thực hiện:** Mock server, tài nguyên `mock/data/`, `AuthContext`, `ProtectedRoute`, API integration, luồng G2–G11 hoàn chỉnh và `contract-check.mjs`. Các phần này thuộc các giai đoạn/Ngày tiếp theo trong kế hoạch.
- **Không thực hiện:** Không thêm nút demo hoặc đổi vai trò giả; không thay đổi dữ liệu mẫu, không tuyên bố booking đã thanh toán hoặc giữ chỗ; không viết mock/API implementation trong lượt Ngày 1.

### 2026-11-24 — Hoàn thiện Mock Server và Contract Checker — Ngày 2 — Tuấn

- **Công cụ:** GitHub Copilot bằng Copilot SDK trong VS Code; Node.js 24.15.0.
- **Yêu cầu:** Làm phần Nguyễn Anh Tuấn Ngày 2 theo [PhanCongPA3.md](docs/pa3/PhanCongPA3.md): hoàn thiện dữ liệu mock, server giả lập Node built-in, bốn mode vận hành và công cụ kiểm tra hợp đồng.
- **Đã thay đổi:**
  - Tạo dữ liệu mock tại [mock/data/](mock/data/) cho tài khoản, catalogue, hội thoại, booking, staff và admin.
  - Tạo [mock/server.mjs](mock/server.mjs) với các mode `normal`, `slow`, `error`, `empty`.
  - Hỗ trợ đăng nhập bằng 5 tài khoản demo, header `Authorization: Bearer`, xung đột 09:00 và dữ liệu booking `GS-1024`.
  - Tạo [tools/contract-check.mjs](tools/contract-check.mjs) để gửi các ví dụ trong `docs/api/*.md` đến mock và so sánh status code, cấu trúc field.
  - Cập nhật quy tắc PA#3 trong [AGENTS.md](docs/pa2/AGENTS.md).
  - Đồng bộ ví dụ hợp đồng chat khi 09:00 bị xung đột và sửa ví dụ upload preview.
- **Đã kiểm chứng:**
  - Mock `normal`: `node tools/contract-check.mjs --base http://localhost:3001 --repo .` đạt `PASS 100% - 0 FAIL`.
  - Mock `slow` tại port 3002: endpoint catalogue phản hồi sau khoảng 2 giây.
  - Mock `error` tại port 3004: endpoint catalogue trả HTTP 500.
  - Mock `empty` tại port 3003: catalogue trả các danh sách rỗng.
  - Smoke test login, catalogue và clash check; `git diff --check` không phát hiện lỗi định dạng.
- **Commit:** `86227f8` — bổ sung mock server và contract checker PA#3 Ngày 2.
- **Chưa thực hiện:** Chưa thêm `AuthContext`, `ProtectedRoute`, UI component loading/error/empty hoặc kết nối React với API; việc này thuộc Ngày 3 và các luồng tiếp theo.
- **Không thực hiện:** Không thêm dependency hoặc backend ngoài; mock chỉ dùng Node built-in modules và không giả thanh toán, giữ lịch hoặc đồng bộ dữ liệu thật.

### 2026-11-24 — Chỉnh quy trình nghiệm thu theo nguyên tắc contract-first

- **Công cụ:** GitHub Copilot bằng Copilot SDK trong VS Code; Node.js 24.15.0; Git.
- **Yêu cầu:** Sau khi rà lại `PhanCongPA3.md`, điều chỉnh việc triển khai để hợp đồng API được commit riêng trước các thay đổi mock tiếp theo; nâng checker cho đúng các điều kiện nghiệm thu được mô tả trong tài liệu contract-check.
- **Đã thay đổi:** Commit riêng các cập nhật hợp đồng trong `b91fdab` và `56e89a4`; sau đó mới commit đồng bộ dữ liệu/server mock và viết lại checker trong `b326226`. Checker hiện nhận HTTP và upload `curl`, so khớp tên field hai chiều, kiểm tra ví dụ có đủ trong bảng endpoint và báo khác biệt giá trị dưới dạng note khi không bật `--strict-values`.
- **Đã kiểm chứng:** `node tools/contract-check.mjs --base http://localhost:3001 --repo .` đạt `PASS 100% - 0 FAIL (22 examples, 22 endpoints)` trên mock mới khởi động. Đã kiểm tra mode `slow` (khoảng 2 giây), `empty` (các endpoint danh sách trả `[]`), `error` (HTTP 500) và xác nhận login vẫn dùng được ở mode error. `node --check` cho server/checker và `git diff --check` đều thành công.
- **Giới hạn lịch sử:** Các commit cũ `22a47a9` (React scaffold) và `86227f8` (mock ban đầu) đã tồn tại trước khi hoàn thiện contract. Không sửa/rebase/squash lịch sử vì PhanCongPA3.md cấm làm sai lệch tiến trình commit; do đó không thể khẳng định toàn bộ lịch sử từ đầu đã đúng thứ tự. Các commit chỉnh sửa trong lượt này giữ thứ tự contract rồi mới đến mock. React scaffold ban đầu chưa gọi API.

### 2026-11-24 — Đồng bộ phần Tuấn Ngày 1–2 theo thống nhất kỹ thuật

- **Công cụ:** GitHub Copilot bằng Copilot SDK trong VS Code; Node.js; Git; PowerShell.
- **Yêu cầu thực tế:** Điều chỉnh công việc Tuấn Ngày 1 và Ngày 2 theo bản thống nhất kỹ thuật mới nhất, đồng bộ với `PhanCongPA3.md` và tuân thủ contract-first.
- **Nguồn đã dùng:** [ThongNhatKyThuatPA3.md](docs/pa3/ThongNhatKyThuatPA3.md), [PhanCongPA3.md](docs/pa3/PhanCongPA3.md), các hợp đồng `docs/api/*.md`, mock hiện có và [tools/contract-check.mjs](tools/contract-check.mjs). Không sửa bản thống nhất kỹ thuật do người dùng cung cấp.
- **Đã thay đổi:**
  - Cập nhật [docs/api/README.md](docs/api/README.md), [docs/api/03-chat.md](docs/api/03-chat.md), [docs/api/04-bookings.md](docs/api/04-bookings.md), [docs/api/05-staff.md](docs/api/05-staff.md), [docs/api/06-admin.md](docs/api/06-admin.md): đầy đủ messages/proposal, trạng thái decline/agree, payment confirmation, reminders, preview photos, selectedPhotoIds và endpoint nhận ảnh.
  - Cập nhật [mock/server.mjs](mock/server.mjs) và [mock/data/bookings.json](mock/data/bookings.json), [mock/data/staff.json](mock/data/staff.json): cọc chỉ đặt lịch sau confirm thành công và kiểm tra tài nguyên; kích hoạt reminders/jobs sau đó; xác nhận thanh toán phần còn lại; lưu ảnh upload vào `previewPhotos`; giới hạn/lưu lựa chọn ảnh; chỉ cho nhận ảnh khi thanh toán đủ và có link hoàn thiện.
  - Đồng bộ lịch Tuấn Ngày 1–2 và ghi nhận lịch sử thật trong [PhanCongPA3.md](docs/pa3/PhanCongPA3.md). Không thay đổi React trong công việc này.
- **Đã kiểm chứng:** `node tools/contract-check.mjs` trên mock mới khởi động đạt `PASS 100% - 0 FAIL (35 examples, 24 endpoints)`. Có note về giá trị của job thứ hai trong mảng ví dụ mở, không có FAIL. `node --check mock/server.mjs`, parse JSON của `mock/data/*.json` và `git diff --check` thành công. Mode `slow` trả catalogue trong khoảng 2.15 giây; mode `error` cho login `200` và catalogue `500`; mode `empty` trả `[]` cho catalogue, conversations, bookings, staff jobs và admin accounts.
- **Commit của revision này:** `adce667` và `ee39dc4` (hợp đồng API) trước `cedffea` (mock). Git identity đã dùng: `Nguyen Anh Tuan <166203062+nguyenanhtuan2702@users.noreply.github.com>`.
- **Giới hạn lịch sử:** Các commit trước đó `22a47a9` (React scaffold), `86227f8` (mock ban đầu) và `b326226` (mock/checker) có trước bộ hợp đồng cập nhật theo quyết định kỹ thuật mới. Không sửa lịch sử; chỉ xác nhận đúng thứ tự cho các commit cập nhật nêu trên. Không khẳng định toàn bộ commit từ đầu đã theo thứ tự contract-first.
- **Chưa làm:** Chưa triển khai React API integration hoặc các luồng React G1–G11; đây là phần tiếp theo sau khi hợp đồng và mock được commit.

### 2026-11-24 — Đồng bộ response của thao tác nhận ảnh

- **Yêu cầu thực tế:** Làm rõ cách chỉnh khác biệt giữa response `POST /api/bookings/:id/receive` và cách diễn đạt trong bản thống nhất kỹ thuật.
- **Đã thay đổi:** Hợp đồng trong [docs/api/04-bookings.md](docs/api/04-bookings.md) và ví dụ thành công trong [docs/api/06-admin.md](docs/api/06-admin.md) hiện quy định trả trực tiếp booking đã cập nhật. [mock/server.mjs](mock/server.mjs) vẫn cập nhật conversation sang `Hoàn thành`, nhưng response chỉ là booking.
- **Đã kiểm chứng:** `node --check mock/server.mjs` thành công; mock mới khởi động và `node tools/contract-check.mjs` đạt `PASS 100% - 0 FAIL (35 examples, 24 endpoints)`.
- **Commit theo thứ tự contract-first:** `ad89267` (API contract) → `1c6eb75` (mock response).
- **Không thực hiện:** Không sửa `styles.css`, React, bản thống nhất kỹ thuật hoặc lịch sử commit cũ.

### 2026-11-24 — Rà soát hợp đồng API luồng Khách hàng & Thanh toán (Ngày 1–2) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 24.15.0.
- **Yêu cầu:** Thực hiện phần việc của Lê Công Phúc ở Ngày 1–2 theo kế hoạch PA#3 và quyết định chốt của Tech Lead: review toàn bộ hợp đồng API (`docs/api/`) và dữ liệu mẫu (`mock/data/`, `mock/server.mjs`) cho luồng Khách hàng & Thanh toán (G3, G6-Customer, G7, G9) trước khi code React.
- **Phát hiện khi review:**
  1. `GET /api/conversations` đang lược bỏ `messages` và `proposal`, khiến giao diện chat G3 và bước phản hồi đề xuất G6 không đọc được tin nhắn và đề xuất giờ từ API.
  2. Luồng thanh toán cọc 30% (G7) và 70% còn lại (G9) cần tách rõ bước khởi tạo URL thanh toán (`POST /api/bookings/:id/deposit/payment`, `POST /api/bookings/:id/payments/remaining`) với bước xác nhận kết quả từ cổng thanh toán thử nghiệm; chỉ chuyển sang `Đã đặt lịch` sau khi xác nhận thành công.
  3. Dữ liệu booking `GS-1024` thiếu schema `reminders` (thời điểm gửi, kênh gửi, người nhận, trạng thái email), `maxEditedPhotos`, `previewPhotos` và `selectedPhotoIds`; thao tác khách hàng bấm "Nhận ảnh" ở G9 cần endpoint riêng thay vì dùng chung `PATCH /api/bookings/:id` của Admin.
- **Đã thay đổi:**
  - Cập nhật hợp đồng API tại [docs/api/README.md](docs/api/README.md), [docs/api/03-chat.md](docs/api/03-chat.md), [docs/api/04-bookings.md](docs/api/04-bookings.md), [docs/api/05-staff.md](docs/api/05-staff.md) và [docs/api/06-admin.md](docs/api/06-admin.md): bổ sung `POST /api/bookings/:id/payments/confirm` và `POST /api/bookings/:id/receive`, chuẩn hóa schema `messages`, `proposal`, `reminders`, `previewPhotos`, `selectedPhotoIds` và hành vi `decline` giữ hội thoại ở trạng thái `Đang tư vấn`.
  - Cập nhật dữ liệu mẫu tại [mock/data/bookings.json](mock/data/bookings.json) và đồng bộ logic xử lý trong [mock/server.mjs](mock/server.mjs).
  - Cập nhật [FRONTEND.md](docs/pa3/FRONTEND.md) làm rõ 5 tài khoản demo ứng với 4 role đăng nhập và bảng route mục tiêu.
- **Đã kiểm chứng:** Khởi động mock server mới và chạy `node tools/contract-check.mjs --strict-values` đạt `PASS 100% - 0 FAIL (24 examples, 24 endpoints)`.

### 2026-11-25 — Review và kiểm chứng mock server theo luồng Khách hàng (Ngày 2) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 24.15.0; PowerShell; Git.
- **Yêu cầu:** Thực hiện phần việc của Lê Công Phúc ở Ngày 2 theo [PhanCongPA3.md](docs/pa3/PhanCongPA3.md): review dữ liệu mẫu và mock server cho các luồng Khách hàng & Thanh toán (G3, G6-Customer, G7, G9) sau khi đồng bộ contract mới.
- **Đã kiểm tra:**
  - Đối chiếu [mock/data/bookings.json](mock/data/bookings.json), [mock/data/conversations.json](mock/data/conversations.json), [mock/data/staff.json](mock/data/staff.json) và [mock/server.mjs](mock/server.mjs) với [docs/api/03-chat.md](docs/api/03-chat.md) và [docs/api/04-bookings.md](docs/api/04-bookings.md).
  - Kiểm tra cú pháp `node --check mock/server.mjs` và parse toàn bộ 6 file JSON trong `mock/data/` (`accounts.json`, `admin.json`, `bookings.json`, `catalogue.json`, `conversations.json`, `staff.json`) đều hợp lệ.
  - Khởi động mới mock server ở chế độ `normal` (port 3013) và chạy `node tools/contract-check.mjs`: đạt `PASS 100% - 0 FAIL (35 examples, 24 endpoints)`.
  - Kiểm tra 3 chế độ mock còn lại trên `GET /api/catalogue`: `slow` phản hồi ~2126 ms (`services=3`), `empty` trả danh sách rỗng (`services=0, packages=0`), `error` trả HTTP `500`.
  - Chạy `git diff --check` không phát hiện lỗi định dạng.
- **Kết luận:** Dữ liệu mẫu và mock server đã sẵn sàng cho giai đoạn phát triển React (Ngày 3 trở đi). Không thay đổi code React trong lượt Ngày 2.

### 2026-11-26 — Triển khai phần của Tuấn Ngày 3: core, G1 và G2

- **Công cụ:** Codex.
- **Yêu cầu thực tế:** “làm dùm tôi phần của Tuấn vào ngày 3”. Đã đối chiếu phần Tuấn Ngày 3 trong `PhanCongPA3.md` và `ThongNhatKyThuatPA3.md`.
- **Đã thay đổi:**
  - Thêm API client dùng đường dẫn `/api/...`, giải mã lỗi theo error shape của hợp đồng, và đính kèm Bearer token qua helper trong `AuthContext`.
  - Thêm `AuthContext`, hook `useAuth`, lưu phiên trong `sessionStorage`, `ProtectedRoute`, ánh xạ role tới trang chính và xử lý quay lại route được yêu cầu sau khi đăng nhập.
  - Thêm trang đăng nhập/đăng xuất cho 5 tài khoản demo thuộc 4 roles; thêm route trang chính tạm cho Staff và Superadmin để G2 có điểm đến riêng theo role.
  - Kết nối G1 với `GET /api/catalogue`; thêm trạng thái tải, lỗi có nút thử lại và dữ liệu rỗng dùng chung. Các danh sách dịch vụ, gói, extras, ảnh mẫu và đánh giá lấy từ response API.
  - Cập nhật `client/index.html`, CSS, `FRONTEND.md` và README PA#3 để mô tả đúng route và trạng thái hiện tại.
- **Giới hạn hiện tại:** Contract catalogue chỉ mô tả `photos` gồm `id` và `alt`, chưa có URL ảnh. Giao diện dùng asset cục bộ đã có cho `photo-1`, và hiển thị placeholder cho ảnh chưa có asset; không sửa hợp đồng hoặc mock trong task frontend này.
- **Kiểm tra:** Chưa chạy build, trình duyệt, contract-check hoặc kiểm tra responsive trong task này; chưa ghi nhận kết quả PASS.
- **Chưa làm:** G3–G11 ngoài nền tảng G2, trang đăng nhập test-payment và các màn Admin/booking/Staff/Superadmin nghiệp vụ vẫn cần triển khai theo phân công.

### 2026-11-26 — Điều chỉnh trang chính PA#3 để kế thừa giao diện PA#2

- **Công cụ:** Codex.
- **Yêu cầu thực tế:** Người dùng hỏi có thể dùng lại `index.html` PA#2 không và nhắc vì sao trang PA#3 chưa kế thừa giao diện đó.
- **Đã thay đổi:** Cập nhật `client/src/pages/HomePage.jsx` để kế thừa bố cục hero, nội dung giới thiệu dịch vụ, ba ảnh minh họa dịch vụ và quy trình đặt lịch từ `index.html` PA#2. Danh sách dịch vụ, gói, extras, ảnh mẫu và đánh giá vẫn được đọc từ `GET /api/catalogue`; trang không dùng bản HTML tĩnh làm entry của Vite. Không thêm lại chat mẫu PA#2 vì luồng chat thuộc phần tích hợp sau.
- **Kiểm tra:** Chưa chạy build, trình duyệt hoặc kiểm tra responsive; chưa ghi nhận kết quả PASS.

### 2026-11-26 — Khôi phục nút hỏi về gói trên trang chủ PA#3

- **Công cụ:** Codex.
- **Yêu cầu thực tế:** Người dùng nhận thấy các thẻ dịch vụ thiếu nút “Hỏi về gói này” như `index.html` PA#2.
- **Đã thay đổi:** Thêm liên kết “Hỏi về gói này” vào thẻ dịch vụ và gói chụp trong `client/src/pages/HomePage.jsx`. Liên kết cuộn tới khu vực chat, ghi nhận lựa chọn hiện tại và hiển thị thông báo rằng chat G3 chưa gửi dữ liệu đến studio; giữ điểm tích hợp để nối `CustomerChatSection` theo `ThongNhatKyThuatPA3.md`.
- **Kiểm tra:** Chưa chạy build, trình duyệt hoặc kiểm tra responsive; chưa ghi nhận kết quả PASS.

### 2026-11-26 — Tăng độ tương phản hover cho nút hỏi gói

- **Công cụ:** Codex.
- **Yêu cầu thực tế:** Làm màu nút đậm hơn rõ rệt khi rê chuột vì hiệu ứng hover hiện tại còn nhạt.
- **Đã thay đổi:** Thêm kiểu hover riêng cho nút “Hỏi về gói này” trong `client/src/styles.css`: nền nâu đậm, chữ trắng; trạng thái nhấn dùng màu nâu đậm hơn. Không đổi hover của các nút phụ khác.
- **Kiểm tra:** Chưa chạy build hoặc kiểm tra giao diện; chưa ghi nhận kết quả PASS.

### 2026-11-26 — Gom tài liệu PA#3 vào `docs/pa3/`

- **Công cụ:** Codex; PowerShell.
- **Yêu cầu thực tế:** Sắp xếp work tree để hồ sơ dự án dễ tìm và quản lý hơn.
- **Đã thay đổi:** Chuyển `PhanCongPA3.md`, `PhanCongPA3.pdf` và `ThongNhatKyThuatPA3.md` vào `docs/pa3/`; thêm `docs/pa3/README.md` làm mục lục; cập nhật liên kết trong `README.md`, `AI-LOG.md` và đường dẫn tài liệu được ghi trong `brief.md`.
- **Giữ ở thư mục gốc:** `README.md`, `FRONTEND.md`, `brief.md`, `AI-LOG.md` là hướng dẫn/hồ sơ PA#3; các trang tĩnh, stylesheet và thư mục bằng chứng PA#2 giữ nguyên đường dẫn được tài liệu PA#2 ghi nhận.
- **Kiểm tra:** Chưa chạy build hoặc contract-check; chưa ghi nhận kết quả PASS.

### 2026-11-26 — Dùng chung một nguồn ảnh giữa các milestone

- **Công cụ:** Codex; PowerShell.
- **Yêu cầu thực tế:** Tránh để các PA kế tiếp kế thừa nhiều bản sao asset có thể lệch nhau.
- **Đã thay đổi:** Chọn `client/public/assets/images/` làm nguồn ảnh dùng chung cho PA#2 và các milestone React tiếp theo. Cập nhật đường dẫn ảnh trong `index.html`, ghi chú sử dụng trong `docs/pa2/AGENTS.md`, `docs/pa2/README.md`, `docs/pa2/PROTOTYPE.md`, `docs/pa3/README.md` và `README.md`; sửa các liên kết tài liệu PA#2 theo vị trí hiện tại; xóa bản sao cũ trong `assets/` sau khi xác nhận Git blob hash của bốn ảnh hiện tại khớp bản cũ.
- **Kiểm tra:** Đã đối chiếu Git blob hash của bốn ảnh hiện tại với các blob cũ đã commit và xác nhận trùng khớp. Chưa chạy build hoặc mở lại prototype trên trình duyệt.

### 2026-11-26 — Vô hiệu hóa token mock sau logout

- **Công cụ:** Codex; Node.js.
- **Yêu cầu thực tế:** Người dùng phát hiện token Customer vẫn gọi API được sau khi `POST /api/auth/logout` trả `200`; yêu cầu sửa logic mock và checker, không chỉ frontend.
- **Đã thay đổi:** Cập nhật hợp đồng tại `docs/api/01-auth.md` để quy định thu hồi token ngay sau logout thành công và thêm ví dụ dùng lại token nhận `401`. Commit hợp đồng trước: `9e5c3d7`. Trong `mock/server.mjs`, login cấp token ngẫu nhiên theo phiên, token chưa xác thực không được seed, và logout xóa token khỏi map. Trong `tools/contract-check.mjs`, theo dõi token trong ví dụ logout, dùng lại chính token trong ví dụ tiếp theo, rồi làm mới cache sau khi xác nhận `401` để các ví dụ sau tiếp tục bằng phiên mới.
- **Đã kiểm tra:** `node --check mock/server.mjs`, `node --check tools/contract-check.mjs`; mock mới khởi động ở `normal`; `node tools/contract-check.mjs` đạt `PASS 100% - 0 FAIL (36 examples, 24 endpoints)`. Cặp ví dụ mới xác nhận logout `200` rồi GET protected `/api/bookings` bằng token cũ nhận `401`. Một ghi chú về phần tử thứ hai trong danh sách jobs vẫn là note của checker, không phải FAIL.

### 2026-11-26 — Kiểm tra authentication và API phân quyền PA#3

- **Công cụ:** Codex; Node.js 24.15.0; PowerShell; `curl.exe`.
- **Yêu cầu thực tế:** Kiểm tra trực tiếp 4 role đăng nhập và cả Mai/Tuấn; đối chiếu contract, mock, dữ liệu và checker; lập ma trận quyền 24 endpoint; kiểm tra token thiếu/sai, logout/thu hồi/relogin; điều tra `POST /api/clash-check` trả 404; kiểm tra phân công job/upload; không sửa frontend, không lộ token và không commit.
- **Đã đọc/đối chiếu:** Toàn bộ `docs/api/`, `mock/server.mjs`, `mock/data/*.json`, `tools/contract-check.mjs`, `client/src/auth/`, `client/src/api/`, `FRONTEND.md`, `docs/pa3/PhanCongPA3.md` và `docs/pa3/ThongNhatKyThuatPA3.md`.
- **Phát hiện trước sửa:** 5/5 account đăng nhập đúng role và có token riêng; 105/105 phép thử role-level trên 21 protected endpoints đúng; 44/44 request thiếu/sai token nhận `401`; logout/relogin 5/5. Tuy nhiên, clash check nhận thiếu `room`/`staff` vẫn trả `200`; `GET /api/staff/jobs` trả job của cả Mai và Tuấn cho từng người; Mai cập nhật được job của Tuấn. Contract checker ban đầu đạt `36 examples, 24 endpoints, 0 FAIL` nhưng chưa có ví dụ cho các lỗi này.
- **Đã sửa theo contract-first:** Cập nhật `docs/api/03-chat.md` để yêu cầu đủ ngày/giờ/phòng/nhân sự và thêm ví dụ `400`/`403`; cập nhật `docs/api/05-staff.md` để giới hạn danh sách và cập nhật job theo nhân viên được phân công; thêm các ví dụ logout/thu hồi cho cả năm tài khoản, lỗi token và chặn Customer/Staff/Admin ở API Superadmin-only. Sau đó sửa `mock/server.mjs` để validate đủ tài nguyên Clash Check, lọc job theo tên Staff đã đăng nhập và trả `403` khi Staff khác cập nhật job không thuộc mình. Không sửa `tools/contract-check.mjs` vì checker hiện tại đã tự thực thi được các ví dụ mới.
- **Đã kiểm tra sau sửa:** `node --check mock/server.mjs`, `node --check tools/contract-check.mjs`, parse toàn bộ JSON trong `mock/data/` và `git diff --check` đều đạt. Contract checker trên mock mới đạt `PASS 100% - 0 FAIL (54 examples, 24 endpoints)`. Ma trận lại đạt `105/105`; thiếu/sai token `44/44` trả `401`; logout/thu hồi/relogin đạt `5/5`, 10 token trong 10 lần đăng nhập là riêng biệt; clash đủ payload trả `200`, thiếu tài nguyên `400`, Staff gọi Admin-only `403`. Upload sai MIME và quá 10 MB trả `400`; upload hợp lệ trả `201` và ảnh xuất hiện trong `previewPhotos`.
- **Clash Check/Postman:** `POST /api/clash-check` tồn tại trong contract và mock, method/payload đầy đủ trên mock mới trả `200` với clash và suggestion. `GET /api/clash-check` trả `404` do sai method. Trong môi trường kiểm tra, mock không bind được cổng `3001` (`EADDRINUSE`) nhưng `curl` tới cổng này nhận connection refused; kiểm thử mock mới dùng cổng `3013`. Vì không truy cập được tiến trình đã trả 404 trong Postman, nguồn gốc chính xác của phản hồi cũ chưa xác định; không ghi giả định đó thành kết luận.
- **Phạm vi chưa xác nhận:** Contract có nêu `409` cho tình huống không còn tổ hợp tài nguyên của Clash Check nhưng fixture hiện tại chỉ có xung đột 09:00 kèm một khung giờ đề xuất; không có ví dụ đầu vào để tái hiện hết tài nguyên. Lint/build không chạy vì không sửa `client/`. Không ghi token vào log; không tạo commit.

### 2026-11-26 — Đồng bộ phân công PA#3 với cấu trúc React hiện tại

- **Công cụ:** Codex; PowerShell.
- **Yêu cầu thực tế:** Cập nhật `docs/pa3/PhanCongPA3.md` để đường dẫn và mô tả Ngày 3 khớp code mới; không đổi code chỉ để khớp đường dẫn cũ trong tài liệu.
- **Đã đối chiếu:** Cây `client/src/` hiện có `auth/AuthContext.jsx`, `auth/ProtectedRoute.jsx`, `api/apiClient.js`, `components/AsyncStates.jsx`, `pages/HomePage.jsx` và `pages/LoginPage.jsx`. `CustomerChatSection.jsx` và `StudioPage.jsx` riêng chưa có; phần Studio/Booking vẫn là placeholder trong `App.jsx`.
- **Đã thay đổi:** Cập nhật các đường dẫn core trong phân công Tuấn; phân biệt file đã có với file dự kiến trong cây React; sửa G1 và mô tả Ngày 3 để ghi nhận `HomePage.jsx` đang có, đồng thời đánh dấu chat component và Studio page extraction là việc còn lại. Ghi nhận yêu cầu vào `brief.md`.
- **Kiểm tra:** Rà lại các tên đường dẫn cũ trong `docs/pa3/PhanCongPA3.md`. Không chạy build hoặc kiểm thử ứng dụng vì chỉ sửa tài liệu.

### 2026-11-27 — Dựng khung UI luồng Khách hàng Ngày 3 (Chat, Booking, Photo Gallery) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 24.15.0; Vite 8.3.8; Oxlint 1.90.0; Google Chrome Headless (CDP).
- **Yêu cầu thực tế:** Thực hiện phần việc Ngày 3 của Lê Công Phúc theo [PhanCongPA3.md](docs/pa3/PhanCongPA3.md) và [ThongNhatKyThuatPA3.md](docs/pa3/ThongNhatKyThuatPA3.md): dựng khung giao diện phía Customer trên React scaffold hiện tại của Tuấn (Customer Chat cho G3/G6, Booking Page cho G7, Photo Gallery cho G9), kế thừa giao diện PA#2, không thiết kế lại từ đầu, không sửa các file Core/`App.jsx`/`HomePage.jsx` của Tuấn, và bàn giao danh sách file, ảnh giao diện cùng hướng dẫn tích hợp.
- **Đã tạo mới:**
  - [client/src/components/CustomerChatSection.jsx](client/src/components/CustomerChatSection.jsx): Kế thừa vùng `#chat` của `index.html` PA#2, nhận đúng interface props đã thống nhất (`defaultConversationId`, `selectedPackageName`, `packages`, `extras`), đọc trạng thái đăng nhập từ `useAuth()`, hiển thị banner hướng dẫn đăng nhập cho Visitor, khung đề xuất giờ mới G6 và form yêu cầu kiểm tra lịch G3.
  - [client/src/pages/BookingPage.jsx](client/src/pages/BookingPage.jsx): Kế thừa bố cục `booking.html` PA#2 (Lịch tuần 43, Timeline 3 mốc với 09:00 gạch ngang không khả dụng, thông tin `GS-1024`, hộp giá cọc 30% / còn lại 70%), bổ sung khu vực `reminders` cho G7 và nhúng `BookingPhotoGallery`.
  - [client/src/components/BookingPhotoGallery.jsx](client/src/components/BookingPhotoGallery.jsx): Lưới ảnh preview dùng chung asset hợp lệ trong `client/public/assets/images/`, bộ đếm chọn tối đa `maxEditedPhotos` (30 ảnh), khung thanh toán 70% còn lại và nút *Nhận ảnh hoàn thiện* cho G9.
  - [client/src/pages/TestPaymentPage.jsx](client/src/pages/TestPaymentPage.jsx): Khung cổng thanh toán thử nghiệm tại `/payments/test/:id` cho G7 và G9.
  - [client/src/api/customerEndpoints.js](client/src/api/customerEndpoints.js) và [client/src/styles/customerFlow.css](client/src/styles/customerFlow.css): Bản đồ các điểm tích hợp API Customer và CSS phạm vi riêng dùng `:root` tokens của PA#2.
  - Tài liệu bàn giao & bộ 7 ảnh minh chứng giao diện tại [docs/pa3/evidence/day3-phuc/DAY3_PHUC_HANDOFF.md](docs/pa3/evidence/day3-phuc/DAY3_PHUC_HANDOFF.md).
- **Lỗi phát hiện và đã khắc phục trong quá trình kiểm tra:**
  1. Lần chạy `npm run lint` đầu tiên báo 3 cảnh báo `react(only-export-components)` do export hằng số endpoint cùng file với React component. Đã tách toàn bộ hằng số đường dẫn sang `client/src/api/customerEndpoints.js`, chạy lại `oxlint` đạt `0 warnings, 0 errors`.
  2. Khi quan sát ảnh chụp thực tế tại `360px` và `1280px`, phát hiện nhãn `<option>` dài trong ô `<select>` kịch bản thanh toán và `placeholder` ô chat bị cắt chữ ở khung hẹp. Đã rút ngắn nhãn `<option>` thành `"Kịch bản: Thanh toán thành công / thất bại"` và đưa câu giải thích chi tiết xuống dòng `.gs-help` bên dưới, đồng thời rút ngắn placeholder thành `"Nhập tin nhắn…"` khớp `index.html` PA#2.
- **Đã kiểm chứng:**
  - `npm run lint` (`oxlint`): `Found 0 warnings and 0 errors` (19 files).
  - `npm run build` (`vite build`): thành công, tạo `client/dist/`.
  - Kiểm tra trình duyệt Chrome Headless tại `360px`, `768px`, `1280px` (với gắn kết preview tạm thời rồi khôi phục nguyên trạng `App.jsx` và `HomePage.jsx`): `scrollWidth === clientWidth` (không tràn ngang), `0` phần tử vượt cạnh phải, đúng `1` thẻ `<h1>` mỗi trang, `100%` form control có `<label>` hiển thị, và mọi nút/link/checkbox pill độc lập tại `360px` cao `>= 44px`.
- **Chưa thực hiện (theo đúng phạm vi Ngày 3):** Chưa gọi API thực tế cho G3, G6, G7, G9 (các nút hành động nghiệp vụ đang để `disabled` kèm chú thích rõ ràng, sẽ triển khai theo lịch từ ngày 27–30/11).

### 2026-11-27 — Luồng Admin, Staff và tài liệu (G4–G6, G8, G10) — Minh

- **Công cụ:** Claude (Claude Sonnet 5.5, trợ lý chạy trong môi trường đám mây); Node.js 22.23.5; Oxlint; Vite; Playwright 1.63.0 với Chromium headless; Nu Html Checker (`vnu-jar`).
- **Yêu cầu thực tế:** Làm phần việc của Minh theo `docs/pa3/PhanCongPA3.md` (nguyên văn trong `brief.md`, Prompt 13).
- **Đã giữ lại:** API client, AuthContext, `useResource`, `AsyncStates`, header/footer và stylesheet nền của nhóm; bố cục ba cột và các class của `studio.html` PA#2; dữ liệu mẫu và bốn trạng thái hội thoại.
- **Đã thay đổi:**
  - Hợp đồng rồi mới đến mock: thêm `customerId` vào hội thoại (cần cho `POST /api/bookings`); định nghĩa trường, lỗi, đổi lịch và hủy lịch cho `PATCH /api/bookings/:id`.
  - Tạo `StudioPage.jsx`, `StaffPage.jsx`, các component trong `components/studio/`, `components/staff/`, `components/workspace/` và `styles/workspace.css`.
  - Cập nhật `FRONTEND.md`, `brief.md`, `AI-LOG.md` (đổi tiêu đề phần PA#3 thành `## PA#3`, các mục bên trong hạ một cấp) và tạo bản nháp `SELF_ASSESSMENT_REPORT.md`.
- **Lỗi của assistant do kiểm tra phát hiện:**
  1. `npm run lint` báo lỗi `rules-of-hooks`: hàm điền khung giờ đề xuất bị đặt tên `useSlot` nên bị coi là React Hook. Đổi thành `fillProposal`. Lint cũng cảnh báo `only-export-components` ở `ConversationList.jsx`; chuyển hàm lọc sang `format.js`.
  2. Kịch bản trình duyệt G6: đang lọc `Đang tư vấn`, sau khi khách đồng ý và bấm cập nhật thì hội thoại đang mở biến mất cùng biểu mẫu `Tạo booking`. Sửa `StudioPage.jsx` để hội thoại đang mở được giữ khi trạng thái của nó rời bộ lọc; chạy lại kịch bản đạt.
- **Phương án không dùng:** Không viết cứng danh sách phòng/nhân sự vì API không cung cấp (dùng ô nhập); không thêm trạng thái booking mới cho việc hủy (dùng trường `cancelled`); không thêm dependency; không đưa thay đổi `App.jsx` vào commit vì file thuộc phạm vi của Tuấn.
- **Đã kiểm chứng (assistant chạy, với `App.jsx` nối tạm hai page):** `npm run lint` và `npm run build` thành công; `node tools/contract-check.mjs` trên mock mới đạt `PASS 100% - 0 FAIL (57 examples, 24 endpoints)`; kịch bản Playwright cho G4–G6, G8, G10; bốn mode `normal`, `slow`, `error`, `empty`; `/studio` và `/staff` tại 360, 768, 1280 px không cuộn ngang, một `h1`, không có control thấp hơn 44 px trong phép đo; Nu Html Checker trên HTML đã render của hai page ở ba bề rộng không báo lỗi.
- **Chưa kiểm chứng:** Thành viên nhóm chưa tự kiểm thử lại; chưa chạy luồng liên vai trò hoàn toàn qua giao diện vì G3, G7, G9 và tích hợp router chưa xong (bước của khách trong kịch bản được gọi thẳng vào API).

### 2026-11-27 — Điều chỉnh 3 điểm review trên khung UI Customer (Chat, Booking, Gallery) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 24.15.0; Oxlint 1.90.0; Vite 8.3.8; Google Chrome Headless (CDP).
- **Yêu cầu thực tế:** Phân tích và sửa 3 lỗi review trên khung giao diện Customer Ngày 3: (1) `CustomerChatSection.jsx` ưu tiên `selectedPackageName` hơn `preferredShootType` khiến khách không đổi được gói trong dropdown sau khi bấm từ Catalogue; (2) `BookingPage.jsx` dùng `remindersSample` và `scheduledAtLabel` thay vì `booking.reminders` và `reminder.scheduledAt` chuẩn contract; (3) `BookingPhotoGallery.jsx` tự chọn sẵn `photo-1` trong khi API mẫu trả `selectedPhotoIds: []`.
- **Đã thay đổi:**
  - [client/src/components/CustomerChatSection.jsx](client/src/components/CustomerChatSection.jsx): Theo dõi thay đổi của `selectedPackageName` để đồng bộ vào `preferredShootType` khi khách bấm *“Hỏi về gói này”*, đồng thời ưu tiên `preferredShootType` khi khách tự đổi lựa chọn trong `<select>` và đồng bộ nhãn `Đang hỏi về` trên đầu khung chat.
  - [client/src/pages/BookingPage.jsx](client/src/pages/BookingPage.jsx): Bỏ `remindersSample` và `scheduledAtLabel`; chuẩn hóa dữ liệu mẫu khớp contract (`reminders: []`, `selectedPhotoIds: []`, `finalFileLink: ''`), thêm `formatScheduledAt(reminder.scheduledAt)` dùng `Intl.DateTimeFormat('vi-VN')`, hiển thị `EmptyState` khi `booking.reminders` rỗng và truyền `selectedPhotoIds={booking.selectedPhotoIds}` xuống gallery.
  - [client/src/components/BookingPhotoGallery.jsx](client/src/components/BookingPhotoGallery.jsx): Đổi prop thành `selectedPhotoIds = []` (không tự chọn sẵn `photo-1`) và đồng bộ state `selectedIds` khi dữ liệu `booking.selectedPhotoIds` cập nhật.
  - Cập nhật lại 6 ảnh chụp giao diện và [DAY3_PHUC_HANDOFF.md](docs/pa3/evidence/day3-phuc/DAY3_PHUC_HANDOFF.md).
- **Đã kiểm chứng:**
  - Kiểm tra tự động trên Chrome Headless: sau khi kích hoạt `.catalogue-inquiry` rồi đổi `#req-shoot-type` sang `"Chân dung/CV"`, cả giá trị `<select>` lẫn tiêu đề chat cập nhật thành `"Chân dung/CV"`; trang `/bookings/GS-1024` hiển thị `Đã chọn: 0 / 30`, `#select-preview-photo-1.checked === false`, khối nhắc lịch hiển thị trạng thái trống cho `reminders: []`, và click chọn ảnh tăng lên `1 / 30`.
  - Responsive `360px`, `768px`, `1280px`: `horizontalOverflow: false`, `1` thẻ `<h1>`/trang, `0` control thiếu label, vùng bấm tại `360px` cao `>= 44px`.
  - `npm run lint` (`oxlint`): `Found 0 warnings and 0 errors` (35 files); `npm run build` (`vite build`) thành công.

### 2026-11-27 — Triển khai luồng G3 Ngày 4 (Chat tư vấn & Gửi yêu cầu đặt lịch) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 24.15.0; Oxlint 1.90.0; Vite 8.3.8; Google Chrome Headless (CDP).
- **Yêu cầu thực tế:** Thực hiện phần việc Ngày 4 của Lê Công Phúc theo [PhanCongPA3.md](docs/pa3/PhanCongPA3.md): hoàn thiện luồng G3 trong `CustomerChatSection.jsx` (tải hội thoại, gửi và đồng bộ tin nhắn với Admin Thảo không cần reload trang, gửi form yêu cầu đặt lịch kèm validation từng trường, hiển thị lỗi `400`/`409` đúng vị trí input và khóa nút submit khi đang gửi).
- **Đã thay đổi:**
  - [client/src/components/CustomerChatSection.jsx](client/src/components/CustomerChatSection.jsx):
    - Kết nối `GET /api/conversations` thông qua `useAuth().request`, xử lý đầy đủ `LoadingState`, `ErrorState` (kèm nút *Thử tải lại* tại chỗ) và `EmptyState` cho 4 chế độ `normal`, `slow`, `error`, `empty`; giữ chế độ xem giới thiệu cho Visitor chưa đăng nhập.
    - Bổ sung nút *Cập nhật tin nhắn* để đồng bộ phản hồi mới từ Admin Thảo mà không cần reload trang.
    - Kết nối `POST /api/conversations/:id/messages`: kiểm tra độ dài 1–2000 ký tự, khóa nút gửi (`Đang gửi…`) kèm khóa đồng bộ `useRef` chống gửi trùng, thêm tin nhắn mới trực tiếp vào danh sách và hiển thị lỗi `400` dưới ô nhập.
    - Kết nối `POST /api/conversations/:id/request`: kiểm tra từng trường (`shootType`, `preferredDate` chuẩn ISO, `preferredTime` trong khung mở cửa `08:00–20:00`), khóa nút submit (`Đang gửi yêu cầu…`) khi đang xử lý, ánh xạ `error.fields` của HTTP `400` và `409` (xung đột `09:00` do Mai bận `08:00–12:00`) ngay dưới trường tương ứng với `aria-invalid="true"` và focus tự động, đồng thời hiển thị thông báo `201 Created` nêu rõ chưa giữ lịch trước khi cọc 30%.
  - [client/src/styles/customerFlow.css](client/src/styles/customerFlow.css): Bổ sung style cho thanh thao tác tiêu đề chat (`.chat__head-actions`) và hộp thông báo kết quả/lỗi (`.chat-feedback-ok`, `.chat-feedback-error`).
  - Lập báo cáo kiểm thử và 10 ảnh chụp minh chứng tại [docs/pa3/evidence/g3/G3_TEST_REPORT.md](docs/pa3/evidence/g3/G3_TEST_REPORT.md).
- **Lỗi phát hiện và đã khắc phục:**
  - Lần chạy `oxlint` đầu tiên cảnh báo 2 quy tắc React Compiler (`react(preserve-manual-memoization)` trên `useCallback` phụ thuộc `user?.id` và `react(set-state-in-effect)` do gọi `setLoadStatus('loading')` đồng bộ trong `useEffect`). Đã chuyển hàm chọn hội thoại thành hàm thuần ngoài component và suy dẫn trạng thái `loading` từ khóa phiên `requestKey` (tương tự cơ chế `useResource.js`), giúp `oxlint` đạt `0 warnings, 0 errors`.
- **Đã kiểm chứng:**
  - Chrome Headless (nối tạm `CustomerChatSection` vào `HomePage.jsx` khi test rồi khôi phục nguyên trạng `HomePage.jsx`): 11/11 kịch bản G3 đạt PASS (Visitor guard, tải chat, gửi tin nhắn, đồng bộ tin nhắn từ Admin Thảo không reload, validation client, lỗi `400` đúng trường, xung đột `09:00` trả `409`, yêu cầu `14:00` trả `201`, khóa nút submit ở `slow` mode, `ErrorState` ở `error` mode, `EmptyState` ở `empty` mode, và responsive `360px`/`768px`/`1280px`).
  - `npm run lint` (`oxlint`): `Found 0 warnings and 0 errors` (35 files); `npm run build` thành công; `node tools/contract-check.mjs` đạt `PASS 100% - 0 FAIL (57 examples, 24 endpoints)`.
- **Chưa thực hiện (thuộc các ngày tiếp theo):** Nút *Đồng ý / Từ chối* đề xuất giờ trong chat thuộc G6-Customer (Ngày 5); kết nối `HomePage.jsx` thuộc phạm vi tích hợp của Tuấn.


### 2026-11-30 — Triển khai luồng G9 Ngày 7 (Thư viện preview, chọn tối đa 30 ảnh, thanh toán 70% & Nhận ảnh) — Phúc

- **Công cụ:** Antigravity (Google DeepMind); Node.js 22.17.1; Oxlint 1.90.0; Vite 8.3.8; Chromium Headless (Python Playwright).
- **Yêu cầu thực tế:** Thực hiện phần việc Ngày 7 của Lê Công Phúc theo [PhanCongPA3.md](docs/pa3/PhanCongPA3.md): hoàn thiện luồng G9 (hiển thị `previewPhotos` gồm ảnh Staff upload, chọn tối đa `maxEditedPhotos` = 30 ảnh, khởi tạo thanh toán 70% còn lại kèm `selectedPhotoIds`, xác nhận trên Test Payment Gateway, kiểm tra điều kiện đủ 100% + `finalFileLink` và thực hiện thao tác *Nhận ảnh hoàn thiện*).
- **Đã thay đổi:**
  - [client/src/components/BookingPhotoGallery.jsx](client/src/components/BookingPhotoGallery.jsx): Kết nối `POST /api/bookings/:id/payments/remaining` kèm `selectedPhotoIds` (chọn 1–30 ảnh, tự động khóa chọn thêm khi đạt `maxEditedPhotos`, thêm nút *Bỏ chọn tất cả*, kiểm tra điều kiện đầu vào và hiển thị lỗi `400`/`409`) và `POST /api/bookings/:id/receive` (chỉ bật khi đã thanh toán đủ 100% và có `finalFileLink`, đồng bộ trạng thái `Hoàn thành` và hiển thị link tải file hoàn thiện khi hoàn tất).
  - [client/src/pages/BookingPage.jsx](client/src/pages/BookingPage.jsx): Truyền đầy đủ trạng thái booking (`bookingStatus`, `isCancelled`, `canAct`, `packageName`, `onBookingUpdated`, `onRefreshBooking`) xuống `BookingPhotoGallery`, đồng bộ cập nhật booking ngay khi nhận ảnh thành công và làm rõ thông báo trạng thái thanh toán 70%.
  - [client/src/pages/TestPaymentPage.jsx](client/src/pages/TestPaymentPage.jsx): Giữ nguyên số tiền giao dịch đã khởi tạo trên bảng tóm tắt sau khi xác nhận thanh toán 70% thành công (`remaining` chuyển về `0đ` ở phần kết quả xác nhận) và hiển thị thông báo `409` phù hợp theo `kind`.
  - [client/src/styles/customerFlow.css](client/src/styles/customerFlow.css): Bổ sung style phạm vi riêng cho thanh công cụ thư viện, danh sách điều kiện nhận ảnh (`.g9-requirements`) và ngắt dòng URL (`.final-link-code`).
  - Lập báo cáo kiểm thử E2E và bộ 9 ảnh minh chứng tại [docs/pa3/evidence/g9/G9_TEST_REPORT.md](docs/pa3/evidence/g9/G9_TEST_REPORT.md).
- **Lỗi phát hiện và đã khắc phục trong quá trình kiểm tra:**
  - Ở `TestPaymentPage.jsx`, khi xác nhận thanh toán 70% thành công, `bookingInfo.remaining` bị cập nhật về `0` khiến dòng *Số tiền* trong tóm tắt giao dịch đổi từ `1.260.000đ` sang `0đ`. Đã tách trường `chargedAmount` để giữ đúng số tiền giao dịch trên tóm tắt trong khi vẫn hiển thị `Còn lại: 0đ` ở khung kết quả xác nhận.
- **Đã kiểm chứng:**
  - Kiểm thử E2E trên Chromium Headless với route gắn tạm trong `App.jsx` (và đã khôi phục nguyên trạng `App.jsx` sau khi test): `11/11` test case đạt PASS qua đầy đủ luồng Customer (cọc 30%) → Staff (upload preview) → Customer (kiểm tra giới hạn 30/30 ảnh, thanh toán 70% `failure`/`success`) → Admin (cập nhật `finalFileLink`) → Customer (*Nhận ảnh hoàn thiện* và xác nhận cả booking lẫn `conv-linh` chuyển `Hoàn thành`), không có lỗi console/pageerror, responsive đạt chuẩn tại `360px`/`768px`/`1280px`, và hoạt động đúng trên cả 4 chế độ mock `normal`, `slow`, `error`, `empty`.
  - `npm run lint` (`oxlint`): `Found 0 warnings and 0 errors` (35 files); `npm run build` (`vite build`): thành công; `node tools/contract-check.mjs`: `PASS 100% - 0 FAIL (57 examples, 24 endpoints)`.

### 2026-11-30 — Final QA và làm sạch hồ sơ PA#3

- **Công cụ:** Codex desktop; Playwright 1.65.1; Google Chrome 158; Node.js 24.15; Vite 8.3.8; Oxlint 1.90.0.
- **Yêu cầu:** Hoàn tất negative business tests cho payment failure, điều kiện nhận ảnh, vòng đời upload preview và điều kiện Admin lưu final link; kiểm tra HTML DOM thực tế trên 8 route cùng Loading/Error/Empty; cập nhật hai báo cáo QA. Follow-up: dọn brief.md và AI-LOG.md để chỉ giữ hồ sơ PA#3.
- **Đã thay đổi:**
  - Thêm client/tests/negative-business.mjs và lệnh npm run test:negative-business; thêm fixtures mock tạm riêng cho từng ca, không sửa seed.
  - Thêm client/tests/w3c-validation.mjs và lệnh npm run test:w3c-validation; snapshot lấy doctype từ DOM. Sửa client/src/pages/SuperadminPage.jsx để identity container dùng role="group" cùng accessible label.
  - Tạo báo cáo negative business, W3C và tổng kết QA; làm mới 11 snapshot HTML sau khi sửa doctype/ARIA.
  - Làm sạch brief.md và AI-LOG.md: bỏ các prompt/log PA#2 độc lập, chỉ giữ phần PA#3 và các nhắc PA#2 còn cần để mô tả kế thừa giao diện/dữ liệu.
- **Đã kiểm chứng:**
  - npm run test:negative-business: **7/7 PASS**, 0 FAIL; hash JSON seed trước/sau trùng nhau. Các response chính: payment failure/retry 200; receive thiếu điều kiện 409; upload trên booking hủy/hoàn tất 409; Admin cập nhật final link trước khi trả đủ 409.
  - npm run build: thành công. npm run lint: exit code 0; một warning có sẵn còn lại ở client/tests/mock-mode-regression.mjs:827 (resultFor không dùng).
  - Playwright kiểm tra Superadmin đăng nhập và tìm thấy group “Tài khoản đang đăng nhập”; 11 snapshot mới đều có <!DOCTYPE html>.
  - Lần POST Nu tự động bị HTTP 403 và trang upload tự động hiện security challenge. Sau đó người dùng tự upload 11 snapshot đã sửa lên Nu và xác nhận **11/11 PASS, 0 HTML Errors**. Warnings/Info không được cung cấp; không chụp thêm ảnh validator theo yêu cầu.
  - Không chạy lại toàn bộ 114 test hồi quy; báo cáo cũ được giữ nguyên. Không thay đổi business logic hoặc dữ liệu seed.
- **Báo cáo:** docs/pa3/evidence/negative-business/NEGATIVE_BUSINESS_TEST_REPORT.md, docs/pa3/evidence/w3c/W3C_VALIDATION_REPORT.md, docs/pa3/evidence/FINAL_QA_SUMMARY.md.

### 2026-11-30 — Audit và cleanup cấu trúc repository PA#3

- **Công cụ:** Codex desktop; Node.js 24.15.0; npm; Oxlint; Vite; Playwright/Chrome headless.
- **Yêu cầu:** Audit file/reference/dependency/evidence; bỏ tài sản thật sự dư thừa; đánh dấu tài liệu PA#2 là archive; đồng bộ README, FRONTEND, brief, AI log, self-assessment và AGENTS; kiểm tra lại mà không đổi business logic.
- **Đã audit:** Working tree sạch ở `main`, 263 file tracked. Đã rà import, đường dẫn local, tài liệu PA#2/PA#3, thư mục evidence, package/lockfile và cấu hình. Không xóa HTML/CSS PA#2, ảnh dùng chung, `docs/pa2`, `checks/`, `screenshots/`, docs API, mock, test, evidence, dependency hoặc `.git/`.
- **Đã thay đổi:**
  - Xóa `client/src/assets/hero.png`, `react.svg`, `vite.svg` sau khi xác nhận không có import/reference. Giữ `client/public/icons.svg` để review vì sprite không có tham chiếu nhưng mục đích chưa rõ.
  - Tạo root `AGENTS.md` PA#3; gắn nhãn archive và chuyển hướng sang hướng dẫn hiện hành trong `docs/pa2/`; thay `client/README.md` mặc định Vite bằng hướng dẫn PA#3.
  - Cập nhật README, FRONTEND, self-assessment, docs index và QA reports; thêm prompt cleanup vào `brief.md`; tạo `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` và ghi danh sách ba asset trước khi xóa.
  - Giữ prototype HTML/CSS PA#2 ở root làm căn cứ kế thừa; không tạo ZIP mới.
- **Đã kiểm chứng:**
  - `npm run lint`: exit 0; còn warning `resultFor` không dùng tại `client/tests/mock-mode-regression.mjs:827`.
  - `npm run build`: PASS; tạo mới `client/dist/`.
  - `node --check mock/server.mjs`, bốn test runner và contract checker: PASS.
  - `npm run test:mock-modes`: 114 case, 113 PASS, 0 FAIL, 1 BLOCKED do truy cập validator tự động 403/502; routes/roles và modes ứng dụng được kiểm tra.
  - `npm run test:negative-business`: 7/7 PASS; seed unchanged.
  - `node tools/contract-check.mjs --base http://127.0.0.1:3002`: PASS 100%, 57 ví dụ/24 endpoint. Port 3001 đã được sử dụng nên mock test chạy riêng tại 3002.
  - Markdown links: 25 file, không có relative target thiếu; local targets trong HTML prototype và Vite entry đều tồn tại. Responsive report cũ giữ nguyên (21 PASS); không rerun vì không sửa CSS. W3C snapshots giữ nguyên để bảo toàn manual result; người dùng xác nhận 11/11 PASS, 0 Errors.
- **Giới hạn/điểm review:** Warnings/Info W3C không được cung cấp; native OS file picker chưa mở thủ công; chưa có thư mục report riêng cho G4–G8/G10; purpose của `client/public/icons.svg` chưa xác định. Chi tiết phân loại và kết quả ở `docs/pa3/REPOSITORY_CLEANUP_REPORT.md`.

### 2026-12-01 — Đối chiếu rubric và cập nhật hồ sơ nộp PA#3

- **Công cụ:** Codex desktop; đọc rubric PDF PA#3 trong repository.
- **Yêu cầu:** Xác minh có cần báo cáo riêng cho từng G không; cập nhật cleanup report về lịch sử PA#2/PA#3 trong AI log và chỉ duy trì một file tự đánh giá theo rubric.
- **Đã thay đổi:** Đối chiếu phần `What you hand in` và `How to submit` của rubric: AI-LOG giữ các mục PA#2 phía trên rồi thêm `## PA#3`; hồ sơ nộp cần một `SELF_ASSESSMENT_REPORT.md` gồm 9 tiêu chí, điểm nhóm tự chấm, minh chứng và phần ngắn về việc chưa hoàn thành. Cập nhật `docs/pa3/REPOSITORY_CLEANUP_REPORT.md`, index bằng chứng PA#3 và ghi chú trong self-assessment. Các báo cáo theo G hiện có được giữ làm minh chứng bổ sung.
- **Không làm:** Không tạo báo cáo tổng hợp G1–G11 hoặc báo cáo riêng cho từng G; không tự quyết định điểm thay nhóm. Bản mẫu Classroom không có trong working tree, nên đối chiếu theo trường thông tin rubric nêu rõ.
- **Đã xác minh:** Rubric không yêu cầu báo cáo kiểm thử riêng theo G; AI-LOG hiện giữ lịch sử PA#2 phía trên và các mục PA#3 bên dưới.

### 2026-12-10 — Cài môi trường và hướng dẫn chạy PA#3

- **Công cụ:** Codex desktop; Node.js 24.15.0; npm 11.12.1; Vite 8.3.8.
- **Yêu cầu:** Đọc hồ sơ PA#3, cài môi trường cần thiết và hướng dẫn nhóm chạy ứng dụng; yêu cầu nguyên văn được lưu ở Prompt 20 trong `brief.md`.
- **Đã thay đổi:** Cài dependency trong `client/` bằng `npm ci` theo lockfile; tạo `client/dist/` bằng build. Ghi nhận không có sửa đổi package, source, contract, mock hay seed; cập nhật `brief.md` và `AI-LOG.md` để lưu yêu cầu và kết quả task này.
- **Đã kiểm chứng:** `npm ls --depth=0` thành công; `npm run build` thành công; chạy `node tools/contract-check.mjs` trên mock `normal` vừa khởi động đạt **57/57 ví dụ, 24 endpoint, 0 FAIL**.
- **Ghi chú lần chạy:** Lần gọi checker từ một phiên lệnh tách biệt không kết nối được tới mock trong môi trường thực thi; chạy lại checker cùng phiên vừa khởi động mock đã PASS. Lần `npm ci` đầu bị npm thoát lỗi nội bộ khi môi trường chưa cho phép truy cập registry; lần chạy lại có quyền tải package hoàn tất với 30 gói.
- **Cách chạy:** Hai terminal PowerShell: tại repo chạy `node mock/server.mjs`; terminal khác vào `client/`, chạy `npm ci` lần đầu rồi `npm run dev`, mở URL Vite in ra. Chi tiết các mode, demo accounts, build/preview và checker đã có trong `README.md` và `FRONTEND.md`.

## PA#4

Mỗi tác vụ giao trợ lý là một mục: **Tool**, **Request**, **Changed**, **Rejected**, **Checked** (PhanCongPA4 §5.4). Sau mỗi bước trợ lý sửa code đều chạy `git diff -- server/test`.

### 2026-12-10 — Ngày 1: T1, T10 (01/02/README), T2 khung server, T3 seed, phần lõi T4 (login/logout) — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; Node.js 24.15.0 cục bộ (package yêu cầu Node ≥ 22.9); PostgreSQL 17 trong Docker (`postgres:17`, có sẵn trên máy).
- **Request:** Prompt 1 trong `brief.md` — đọc rubric, brief, `PhanCongPA4.md`, `ThongNhatKyThuatPA4.md` và làm việc Ngày 1 của Tuấn.
- **Changed (theo thứ tự commit):**
  - `38336a2` thêm hồ sơ `docs/pa4/`; `b8f0fac` `.gitignore` chặn `.env`, `*.env`, `marking.env`, thư mục upload.
  - `db60bc7` `AGENTS.md` viết lại cho server (stack + danh sách *never*), `brief.md` thay bằng brief PA#4 (Prompt khung + Prompt 1).
  - `3410f07` `docs(api)`: `README.md` (endpoint `PUT …/selection`, `GET …/photos/:photoId/file`, chuyển thanh toán sang `07-payments.md`, mã `INVALID_SIGNATURE`/`PAYLOAD_TOO_LARGE`, thứ tự kiểm tra, tập trạng thái đóng, id xác định), `01-auth.md` (JWT HS256/`jti`/`exp`, trường phải là string, một câu `401`, ví dụ S1, `customer2`/`staff3`), `02-catalogue.md` (6 gói, extras giá 0, ảnh mẫu có `url`) — mỗi file có dòng `## Changes`.
  - `9165668` `server/package.json` + lock + `.env.example` (đã kiểm `npm view <gói> scripts`: không gói nào có install script).
  - `daa750e` **test(S2) đỏ** → `8810b35` **scaffold** (config, clock, db, http, auth middleware, app.js mount mọi router, stub đúng chữ ký cho Minh/Phúc, `test/helpers.js`, test APP error shape) → S2 xanh.
  - `21748f4` **test(seed) đỏ** → `f8d6a17` sửa truy vấn snapshot của test (xem lỗi 3) → **feat(seed)** `aa067ef`.
  - `89b9e73` **test(auth) đỏ** → `b78e905` **feat(auth)** login/logout.
  - `b60a21b` khung `BACKEND.md` (Team, How to run, Demo accounts) + `tools/contract-check.mjs` đọc demo accounts từ `BACKEND.md` trước `FRONTEND.md`.
  - `2935e20` fix `.gitignore` (xem lỗi 1). `docs/pa4/CHANGELOG-NOI-BO.md` ghi các điểm Phúc/Minh cần biết.
- **Lỗi trợ lý đã làm và cách bắt được:**
  1. `.gitignore` do trợ lý viết có dòng `uploads/` không neo gốc nên chặn luôn `server/src/uploads/`; commit scaffold thiếu `uploads/routes.js`, `uploads/repo.js`. Máy dev vẫn xanh vì file có trên đĩa. **Bắt bằng:** chạy `npm ci --ignore-scripts` + `npm test` trên một `git worktree` sạch của `HEAD` → 13/15 test đỏ với `ERR_MODULE_NOT_FOUND …/src/uploads/routes.js`. **Đã yêu cầu sửa:** neo mẫu thành `/uploads/`, `/server/uploads/`, commit file bị sót (`2935e20`); chạy lại bản sạch 15/15; `git status --ignored server` chỉ còn `server/.env`.
  2. Test `S2` (trợ lý viết, đã commit đỏ) có regex "ký JWT bằng chuỗi literal" quá rộng: bắt nhầm `jwt.sign(…, { algorithm: 'HS256' })`. **Bắt bằng:** lần chạy `npm test` đầu sau scaffold đỏ ở `src/auth/jwt.js`. **Xử lý:** không sửa test đã commit; đưa tùy chọn ký/verify ra hằng `SIGN_OPTIONS`/`VERIFY_OPTIONS` trong `jwt.js` (code tương đương).
  3. Test `SEED` (đã commit đỏ) dùng `ORDER BY 1, 2` cho mọi bảng, PostgreSQL từ chối với bảng một cột `rooms`. **Bắt bằng:** lần chạy sau khi nạp dữ liệu seed báo `ORDER BY position 2 is not in select list`. **Xử lý:** commit riêng `test(seed): order snapshot rows by the whole row` chỉ đổi câu `ORDER BY t::text`, **không đổi assert nào**; đã chạy lại trên code chưa có dữ liệu seed để xác nhận test vẫn đỏ 0/4 trước khi commit `feat(seed)`.
- **Rejected:** không có thay đổi test nào ngoài lỗi 3 (đã nêu lý do, giữ nguyên điều kiện kiểm). `git diff -- server/test` trước mỗi commit `feat`/`chore` đều rỗng. Không làm sẵn CORS allow-list trong scaffold để test S3 (T7) còn viết trước được; không làm catalogue/admin (T5, Ngày 2) và ma trận `403` theo vai trò (cần endpoint thật, Ngày 2).
- **Checked:**
  - Mỗi test mới chạy **đỏ đúng lý do** trước commit: S2 (chưa có `server.js`), SEED 0/4 (seedData rỗng), AUTH 0/5 (chưa có route login/logout, lỗi assert status).
  - `npm test` trên `gradstudio_test`: **15/15 pass** (APP 3, AUTH 5, S2 3, SEED 4), ~7 s.
  - Bản sạch (`git worktree` của `HEAD`): `npm ci --ignore-scripts` OK, `npm test` 15/15.
  - `npm run seed` hai lần trên DB dev: 7 users, bookings `GS-1001,GS-1002,GS-1003`; `npm start` → `GradStudio API listening on port 3001`; `npm run reminders` → `0 sent, 0 failed` (stub của Phúc).
  - `node tools/contract-check.mjs --only 01-auth.md` trên seed mới: **23/23 ví dụ PASS**. `02-catalogue.md` còn `404` vì endpoint catalogue là T5 Ngày 2. Các dòng `endpoint has no example` khi chạy `--only` là kiểm kê README, sẽ hết khi các file khác có ví dụ.
  - Rà S1/S2: `grep` không có `process.env` ngoài `src/config.js`, không có `query(\`…${…}\`)`; `git log -p --all` không có chuỗi kết nối có mật khẩu, `JWT_SECRET=`/`VNP_HASH_SECRET=` có giá trị, hay file `.env`/`marking.env`.
- **Chưa làm (đúng lịch):** T4 phần còn lại (ma trận `403` theo vai trò khi có endpoint), `AuthImage` và T5 (Ngày 2); T6 upload S5 (Ngày 3); T7–T12. `marking.env` chờ Phúc chuyển.

### 2026-12-10 — Sắp xếp lại thư mục gốc cho PA#4 — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5.
- **Request:** Prompt 2 trong `brief.md` — cất file PA#2/PA#3 khỏi thư mục gốc để người chấm và trợ lý không nhầm với bài PA#4.
- **Changed (theo thứ tự commit):**
  - `d455210` ghi kế hoạch dời vào mục 6 của `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` **trước** khi dời (đúng `AGENTS.md`).
  - `337de34` `git mv`, không xóa file nào: prototype `index.html`, `studio.html`, `booking.html`, `styles.css` → `docs/pa2/prototype/`; `checks/`, `screenshots/` → `docs/pa2/`; `FRONTEND.md`, `SELF_ASSESSMENT_REPORT.md` (PA#3) → `docs/pa3/`; `README.md` PA#3 → `docs/pa3/README-goc-PA3.md`. Một script tạm viết lại 30 liên kết tương đối trong 7 file để vẫn trỏ đúng (ảnh của prototype đổi thành `../../../client/public/assets/images/…`); thêm nhãn lưu trữ cho file dời; `tools/contract-check.mjs` dự phòng đọc `docs/pa3/FRONTEND.md`.
  - `dcdd432` `README.md` mới cho PA#4, khung `SELF_ASSESSMENT_REPORT.md` PA#4 (10 tiêu chí rubric, chưa chấm), `AGENTS.md` ghi rõ gốc giữ gì và lưu trữ ở đâu, `client/README.md` và `docs/pa4/CHANGELOG-NOI-BO.md` theo đường dẫn mới.
- **Rejected:** không có. Không thay đổi `server/`, `client/src`, `mock/`, `docs/api/`, test hay seed (`git diff -- server/test` rỗng). Không sửa nội dung lịch sử của `AI-LOG.md`, chỉ đổi đích 5 liên kết trỏ tới file đã dời.
- **Checked:**
  - Kiểm tra liên kết tương đối (markdown + `src`/`href` HTML, bỏ qua snapshot W3C dùng đường dẫn tuyệt đối): **không thêm liên kết gãy nào**; 4 liên kết gãy còn lại có từ trước (`/src/main.jsx` của Vite, `...` trong `docs/pa2/AGENTS.md`, `index.html` trong một đoạn trích mã ở `manualcheckbooking.md`).
  - `npm test` trên `gradstudio_test`: 15/15 pass. `npm run seed` + `npm start` + `contract-check --only 01-auth.md`: 23/23 ví dụ PASS (tài khoản đọc từ `BACKEND.md`).
  - `client`: `npm run lint` exit 0 (1 cảnh báo `resultFor` có từ PA#3), `npm run build` OK.
- **Chưa làm:** điểm và minh chứng trong `SELF_ASSESSMENT_REPORT.md` (T12, Ngày 6–7); chưa mở `docs/pa2/prototype/index.html` trên trình duyệt (chỉ kiểm đường dẫn ảnh tồn tại).

### 2026-12-10 — Làm sớm giai đoạn A: T5 catalogue/admin, ma trận 403, S3 CORS, S5 upload, T8 client, BACKEND.md — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 trong Docker (`gradstudio-pg17`); khung xem trước của app để thử client với API thật.
- **Request:** Prompt 5 trong `brief.md` — lên kế hoạch phần nào của Tuấn làm trước được không cần chờ, rồi "oke làm lun đi".
- **Changed (theo thứ tự commit):**
  - `8facb71` `docs(api)` `06-admin.md`: tạo Admin chỉ Superadmin, `role` trong body → `400`, e-mail/tên trùng → `409` kèm `fields`, mật khẩu 8–72; settings có giờ cuối tuần (thiếu khi PUT = giữ nguyên), nhắc 1–168 giờ, bỏ ví dụ `409`. Hai dòng `## Changes`.
  - `1e26488` `chore(server)`: `VNP_URL` mẫu → `sandbox.vnpaytest.vn` (theo e-mail VNPay của Phúc) ở `config.js`, `.env.example`, `test/helpers.js`, TN §1.3.
  - `5bc0a2e` **test(admin) đỏ** 0/8 (CAT 2, ADMIN 6) → `da418d5` **feat(admin)**: cột `position` cho catalogue, `admin/repo` + `admin/routes` (zod, `withTx`, `SELECT … FOR UPDATE` cho settings, `23505` → `409`), tùy chọn `message` cho `validate()` → 8/8.
  - `d8ea98e` **test(auth)** ma trận `403` cho endpoint Superadmin (4 test).
  - `1134c4b` **test(S3) đỏ** 2/5 → `2526a78` **feat(S3)** `corsExactOrigin` trong `app.js` (không gói `cors`, không `*`, `Vary: Origin`, preflight chỉ cho origin cấu hình) → 5/5.
  - `46fd4c0` `docs(api)` đoạn upload của `05-staff.md` + endpoint `GET …/photos/:photoId/file`, fixture `docs/api/fixtures/html-named-photo.jpg`.
  - `a5dd288` **test(S5) đỏ** 0/6 → `9d54d6b` **feat(S5)**: `uploads/sniff.js` (byte đầu), `uploads/storage.js` (UUID, cờ `wx`), `uploads/repo.js` (`isAssignedStaff` chỉ đọc `jobs`), `uploads/routes.js` (multer `limits`, `413`, xóa file nếu lỗi, phục vụ `image/*`) → 6/6.
  - `ae2f29c` `fix(tools)`: `contract-check --only` mượn ví dụ đăng nhập của file khác.
  - `965a1f4` `feat(T8)` client: `401` → xóa phiên, về `/login` kèm thông báo; `describeApiError`; `AuthImage.jsx`; Superadmin giờ cuối tuần; Home 6 gói theo người; `PreviewUploadForm` hiện bản lưu qua `AuthImage`.
  - Commit tài liệu: `BACKEND.md` §4, §6, §7, hàng S1–S5 của §5; `CHANGELOG-NOI-BO.md`; mục này và Prompt 5.
- **Lỗi trợ lý đã làm và cách bắt được:**
  1. Test `AUTH-roles` **xanh ngay** khi viết (code `requireRole` đã có từ Ngày 1), nên không chứng minh được test bắt lỗi. **Xử lý:** thử đột biến — tạm bỏ `requireRole` ở `admin/routes.js` và phép so role trong `requireAuth` → 0/4 đỏ; khôi phục bằng `git checkout`, ghi vào thông điệp commit `d8ea98e`.
  2. `contract-check --only 06-admin.md` báo mọi ví dụ có `{{token:…}}` là "no sign-in request example" vì file đó không có ví dụ login. Không sửa contract để né; sửa công cụ (`ae2f29c`) và giữ nguyên hành vi khi chạy toàn bộ.
  3. Bản client đầu tiên hiện lỗi `409` "E-mail đã được dùng…" **hai lần** (dưới ô Email và cuối form). **Bắt bằng:** thử trên trình duyệt với API thật. **Sửa:** khi server trả `fields` thì chỉ hiện dưới trường.
- **Rejected:** không có thay đổi test nào ngoài các test mới của Tuấn; `git diff -- server/test` rỗng trước mỗi commit `feat`. Không sửa file của Phúc/Minh (`StaffPage.jsx`, `BookingPhotoGallery.jsx` vẫn dùng `<img>` — đã ghi CHANGELOG-NOI-BO để hai bạn đổi sang `AuthImage`). Không gắn route `/thanh-toan/ket-qua` khi chưa có `PaymentResultPage.jsx`.
- **Checked:**
  - Mỗi test mới đỏ đúng lý do trước `feat` (CAT/ADMIN 0/8 do `404`, S3 2/5, S5 0/6 do `404`), trừ AUTH-roles (xem lỗi 1).
  - `npm test` trên `gradstudio_test`: **48/49 pass**. Test đỏ duy nhất là của Phúc: `R4 deposit confirmed after slot was taken…` (`R4-deposit-booking.test.js:148`, `200 !== 409`), chờ `checkSlot` thật của Minh (điểm chờ W2), không thuộc phần Tuấn.
  - S2 lịch sử: `git log --all --name-only` không có `.env`/`marking.env`; so giá trị thật của `JWT_SECRET`, `VNP_HASH_SECRET`, `VNP_TMN_CODE`, mật khẩu DB với toàn bộ `git log -p --all`: 0 lần xuất hiện (không in giá trị ra).
  - `contract-check --only` trên seed mới: `01-auth` 23 PASS, `02-catalogue` 1 PASS, `06-admin` 14 PASS (mọi ví dụ của Tuấn), `05-staff` 10 PASS (mọi ví dụ upload/file). FAIL còn lại là `PATCH`/`receive` của Minh và `/api/staff/jobs` của Phúc (chưa làm), cùng dòng kiểm kê README.
  - Client với API thật (seed mới): trang chủ 6 gói đúng giá/người; Superadmin tải giờ cuối tuần, chặn giờ đóng ≤ giờ mở, lưu được; e-mail trùng → `409` hiện một lần; token hỏng → về `/login` kèm thông báo; `AuthImage` hiện ảnh vừa upload (blob), hiện ô "chưa tải được ảnh" cho ảnh booking khác (`403`), ảnh `/assets` hiện thẳng. `npm run lint` (1 cảnh báo cũ `resultFor` của PA#3), `npm run build` OK.
- **Chưa làm / chưa kiểm:** form upload chưa thử qua giao diện `StaffPage` vì `/api/staff/jobs` (Phúc) chưa có — đã thử `AuthImage` và API upload trực tiếp; chưa chạy `test:*` PA#3 của client (chạy với mock). Giai đoạn B: ma trận S1/S4 trên endpoint của Phúc/Minh, route `/thanh-toan/ket-qua`, thử `marking.env` với cổng thật.

### 2026-12-10 — Ngày 1: Môi trường cục bộ, contract `07-payments` & `05-staff` (jobs), test đỏ R8 & R4 — Phúc

- **Tool:** Antigravity (Google DeepMind, model Gemini 4 Neon (High)); Node.js `v22.17.1`; Docker Desktop (`postgres:17-alpine`, `axllent/mailpit`).
- **Request:** Prompt 3 trong `brief.md` — chuẩn bị môi trường Ngày 1, cập nhật contract phần của Phúc và viết test đỏ R8/R4 trước khi code.
- **Changed (theo thứ tự commit):**
  - Cục bộ (không commit, đã nằm trong `.gitignore`): cài `server/node_modules` bằng `npm ci --ignore-scripts`; dựng container `gradstudio-pg17` (`127.0.0.1:55432`, 2 DB `gradstudio` & `gradstudio_test`) và `gradstudio-mailpit` (`1025`/`8025`); tạo khung `server/.env` và `marking.env` để Phúc tự dán khóa VNPay Sandbox.
  - `791f182` `docs(api)`: tạo `docs/api/07-payments.md` cho luồng VNPay sandbox (`deposit/payment`, `payments/confirm`), `PUT /selection`, `payments/remaining`, `receive` với ví dụ chạy độc lập trên seed `GS-1001/1002/1003`.
  - `600a01e` `docs(api)`: cập nhật đoạn jobs của `docs/api/05-staff.md` (3 trạng thái `Chưa bắt đầu`/`Đang làm`/`Hoàn thành`, `bookingStatus`/`locked`/`lockReason`, quy tắc khóa, ví dụ trên seed `GS-1001`/`GS-1002`), giữ nguyên đoạn upload của Tuấn.
  - `182a7fe` `docs(api)`: sửa cú pháp mở object `{…,...}` và định dạng JSON 1 dòng trong `07-payments.md` và `05-staff.md` cho khớp `tools/contract-check.mjs`.
  - `a8cc56b` `test(R8)`: tạo `server/test/helpers/vnpay.js` (HMAC-SHA512 chuẩn VNPay) và `server/test/R8-payments.test.js` (7 test: R3 tiền từ server + từ chối `amount`/`scenario`, R8 từ chối chữ ký sai/thiếu/sai TmnCode/sai tiền, idempotent 2 lần, thất bại vẫn giữ booking + thử lại được, quá hạn ghi `received_late`, 2 tab song song, S4 khách khác nhận 403).
  - `3b01828` `test(R4)`: tạo `server/test/R4-deposit-booking.test.js` (4 test: cọc GS-1024 tạo 3 việc + nhắc 13:00, cọc booking không makeup tạo 2 việc, cọc xong bị chiếm lịch giữ `Chờ cọc 30%` + `Đã nhận cọc, chờ đổi giờ` + 409, cọc thất bại không tạo việc/nhắc).
- **Lỗi / sự cố phát hiện trong lượt làm:**
  1. Trong bản đầu `07-payments.md`, cú pháp đại diện mở object viết thành `{"…":true,...}` thay vì `{…,...}` (và có 2 khối JSON ngắt dòng trước `}`). **Bắt bằng:** đọc đối chiếu `parseLooseJson` trong `tools/contract-check.mjs` → sửa ngay ở `182a7fe`.
  2. Lần pull `postgres:17` đầu lỗi `input/output error` do ổ `C:` chỉ còn `0.27 GB` trống khiến blob containerd lỗi (`exec format error`). Sau khi giải phóng ổ `C:` lên `6.33 GB`, chuyển sang `postgres:17-alpine` chạy ổn định.
- **Rejected:** Không sửa file ngoài phạm vi của Phúc (`server/src/app.js`, `bookings/`, `conversations/`, `uploads/`, đoạn upload trong `05-staff.md`); không sửa test hay seed của Tuấn; không đưa `server/.env` hay `marking.env` vào Git.
- **Checked:**
  - `npm ci --ignore-scripts` (104 packages, 0 vulnerabilities).
  - Trước khi thêm test mới: `npm test` trên `gradstudio_test` đạt **15/15 PASS**; `npm run seed` trên `gradstudio` thành công.
  - Sau khi thêm test `R8` và `R4`: `npm test` trên `gradstudio_test` chạy **26 test: 15 PASS (test nền), 11 FAIL (7 test R8/R3/S4 + 4 test R4 đều đỏ đúng lý do `404 !== 200/403`, không lỗi cú pháp/import)**.

### 2026-12-10 — Ngày 2: VNPay HMAC-SHA512, thanh toán cọc/confirm (R8) & hàm dùng chung jobs/reminders (TN §5.2) — Phúc

- **Tool:** Antigravity (Google DeepMind, model Gemini 4 Neon (High)); Node.js `v22.17.1`; PostgreSQL 17 (`gradstudio-pg17`).
- **Request:** Prompt 4 trong `brief.md` — triển khai phần việc Ngày 2 của Phúc để làm xanh test R8 và giao các hàm dùng chung TN §5.2 cho Minh.
- **Changed (theo thứ tự commit):**
  - `e9eaabf` `feat(R8)`: tạo `server/src/payments/vnpay.js` (ký & xác minh `HMAC-SHA512` + `timingSafeEqual`, `vnp_TmnCode`, `vnp_ExpireDate` `+07:00`, `toGatewayAmount`); cập nhật `server/src/payments/{repo,service,routes}.js` cho `POST /api/bookings/:id/deposit/payment`, `POST /api/bookings/:id/payments/confirm`, `assertNoPendingPayment`, `listForBooking`, `getPendingForBooking`, `listLateForBooking` (lazy-expire quá hạn, `received_late`, idempotent `alreadyProcessed`, khóa giao dịch trả `409` ngoài `withTx` để không rollback `received_late` và `Đã nhận cọc, chờ đổi giờ`, chặn 2 tab song song qua unique index `payments_one_pending` / `23505`).
  - `c7115a7` `feat(R4)`: tạo `server/src/jobs/repo.js` & `server/src/reminders/repo.js`; cập nhật `server/src/jobs/service.js` (`createForBooking`, `syncSchedule`, `lockForBooking`) và `server/src/reminders/service.js` (`createFor`, `rebuildFor`, `cancelFor`, `listForBooking`).
- **Lỗi phát hiện trong lượt làm:**
  - Trong bản nháp đầu của `server/src/payments/routes.js`, đã đọc `req.valid.params.id` thay vì `req.params.id` (trong khi middleware `checkIds('id')` ở `server/src/http/ids.js` kiểm `req.params` và không ghi vào `req.valid.params`). **Bắt bằng:** rà soát lại `server/src/http/ids.js` trước khi chạy test → sửa về `req.params.id` trước khi chạy `npm test`.
- **Rejected:** `git diff -- server/test` hoàn toàn rỗng (không sửa bất kỳ test nào). Không sửa `server/src/app.js`, `config.js`, `bookings/`, `scheduling/`; giữ nguyên `runDueReminders()` stub để viết test đỏ `R9` trước vào Ngày 3.
- **Checked:**
  - `npm test` trên `gradstudio_test` (tuần tự): **25/26 PASS, 1/26 FAIL**:
    - `APP`, `AUTH`, `S2`, `SEED`: **15/15 PASS** (xác nhận không đọc `process.env` ngoài `config.js`).
    - `R8-payments.test.js` (`R3`, `R8`, `S4`): **7/7 PASS**.
    - `R4-deposit-booking.test.js`: **3/4 PASS**; 1 test còn đỏ (`R4 deposit confirmed after slot was taken...`, `200 !== 409`) đúng như dự kiến ở điểm chờ **W2** do stub `scheduling/engine.js` của Minh đang trả `{ ok: true }`.


### 2026-12-10 — Tích hợp Minh/Phúc: booking state và payment view

- **Tool:** Codex (ChatGPT Work Mode); giữ Git identity Codex hiện có, không giả danh thành viên nhóm.
- **Request:** Prompt 5 trong `brief.md` — sửa số dư sau trả đủ, chốt cập nhật hội thoại khi nhận ảnh và thống nhất dữ liệu payments cho booking view; đọc `AGENTS.md`, rubric, brief và tài liệu `docs/pa4/`.
- **Changed:**
  - Contract commit `c12ebad` trước code: `docs/api/04-bookings.md`, ghi chú handoff trong `07-payments.md`, TN §5.2 và `CHANGELOG-NOI-BO.md` chốt giữ `listForBooking` trả mảng, ghép bằng các helper sẵn có, phân quyền từng trường và transaction hoàn thành hội thoại.
  - Test commit `ddd5df1` trước code: thêm `R6-booking-payment-integration.test.js` (9 test, PostgreSQL thật; HTTP login và confirm/start thanh toán thật). Trước sửa code: **1 PASS, 8 FAIL** đúng vì `remaining_due` vẫn 1260000, hội thoại vẫn `Đã chốt lịch`, view chưa có các trường payment. Không tính các lần thử môi trường lỗi kết nối/thư mục tạm là bằng chứng test đỏ.
  - `bookings/repo.setState`: CASE đặt `remaining_due=0` chỉ khi truyền `Đã thanh toán đủ`; các cập nhật khác giữ số tiền. Khi truyền `status='Hoàn thành'` và booking tồn tại, cập nhật đúng hội thoại liên kết bằng cùng `db`; caller dùng `withTx`. Hủy không đổi hội thoại; id không tồn tại trả `null`.
  - `bookings/view.toView`: `payments` giữ mảng; `pendingPayment` chỉ cho chủ booking (có `null` khi không có giao dịch); `lateReceived` chỉ Admin; thông tin cọc/lý do chờ đổi giờ suy từ trạng thái booking, không tính khoản nhận sau hạn. Giữ nguyên các trường PA#3.
- **Rejected:** Không thay đổi test cũ, seed, `app.js`, module `payments`, `fulfilment`, `conversations` hay `scheduling`; không nới assert, skip/only/todo. `git diff -- server/test` sau commit test và sau sửa code rỗng. Không thêm dependency hoặc biến môi trường vào dự án; không commit credential. Không sửa công cụ contract-check để che lỗi có sẵn.
- **Checked:**
  - `npm ci --ignore-scripts`: thành công, 104 packages.
  - Test tích hợp mới: **9/9 PASS** trên PostgreSQL **17.9**; xác nhận cùng transaction cập nhật booking/hội thoại và rollback cùng nhau; trả đủ persist 0 và gửi lại confirm vẫn 0; giữ tiền khi đổi trạng thái khác; quyền xem URL và khoản nhận sau hạn.
  - `npm test` tuần tự trên DB riêng, **Node 22.22.0 + PostgreSQL 17.9: 34/35 PASS**, không skip. Kết quả cũng là 34/35 trên Node 24.24.0. Một lỗi còn lại là test R4 cũ `deposit confirmed after slot was taken...` (`200 !== 409`) do `scheduling.checkSlot` còn stub `{ok:true}`, đã có trong changelog Ngày 2 của Phúc; không sửa ngoài phạm vi.
  - DB dev riêng: `npm run seed` + `npm start` thành công trước mỗi contract file. `contract-check --only 01-auth.md`: **23/23 HTTP examples PASS**, nhưng exit 1 vì kiểm kê toàn README báo 20 endpoint không có ví dụ trong file được chọn. `--only 04-bookings.md` và `07-payments.md` không chạy được request có placeholder do checker chỉ tìm login example trong file được chọn (`no sign-in request example`), tổng lần lượt 34/41 lỗi gồm kiểm kê. Không tuyên bố contract-check xanh.
  - `git diff --check` sạch; test S2 của suite xác nhận chỉ `src/config.js` đọc env, không có secret fallback. Không đổi schema hay chữ ký hàm dùng chung.
- **Giới hạn bàn giao:** `/receive` vẫn là scaffold của Phúc, chưa có kiểm thử HTTP receive thành công. Phần hoàn thành hội thoại được kiểm bằng writer dùng chung trên DB thật; Phúc cần gọi `setState(db,id,{status:'Hoàn thành'})` trong transaction sau kiểm chủ sở hữu + trạng thái + đủ tiền + link. `GET /bookings` và conversations cũng vẫn scaffold, nên kiểm view trực tiếp; view không thay thế kiểm quyền tại route. Chưa thử gateway sandbox thật, không build lại client vì không đổi client. Commit cục bộ theo thứ tự docs → test → code, chưa push.


### 2026-12-10 — Bổ sung HTTP receipt sau review: hoàn thành booking và hội thoại

- **Tool:** Codex (ChatGPT Work Mode).
- **Request:** Prompt 6 trong `brief.md` — review chỉ ra writer đã có nhưng `/receive` vẫn là router rỗng; bổ sung tích hợp HTTP và kiểm thử thành công thực tế.
- **Changed:**
  - Fetch `origin/main` xác nhận commit review `50e41d6` có cùng cây nội dung với kết quả lượt trước; tạo nhánh `fix/booking-receive` từ commit này, giữ nguyên lịch sử cũ.
  - `5fe56f3` `docs(api)`: ghi rõ body vắng/`{}`, không có query, thiếu/sai quyền/booking/điều kiện, link trắng, `409` khi nhận lại hoặc đua request, transaction và response trực tiếp là booking.
  - `4a70d95` `test(R6)`: thêm `R6-receive.test.js` (6 test HTTP thật, không mock repository). Trước code **0/6 PASS**, đỏ đúng vì route chưa tồn tại trả `404` thay cho `200/409/403/400/500`; mỗi test đều có nhánh HTTP `200` phải đạt sau khi triển khai.
  - `fulfilment/routes.js`: thêm `POST /:id/receive`, `requireRole('customer')`, kiểm id/body/query bằng helper hiện có, gọi `receivePhotos` và trả booking trực tiếp.
  - `fulfilment/service.js`: `withTx` + `getById(...,{forUpdate:true})`; kiểm chủ sở hữu, booking `Đã đặt lịch`, đã trả đủ và link không trắng; gọi đúng `setState(db,id,{status:'Hoàn thành'})` để đồng bộ hội thoại. Dựng `toView` trong cùng transaction. Không viết UPDATE booking/conversation riêng.
- **Rejected:** Giữ nguyên test cũ, `app.js`, shared repo/view, schema và seed; không thêm dependency/biến env. `git diff -- server/test` sau commit test và sau code rỗng. Không nới assert hoặc che lỗi R4 có sẵn. Patch giao kèm không chứa metadata tác giả hay `Co-authored-by`; không sửa lại lịch sử để thay danh tính commit.
- **Checked:**
  - Node **22.22.0**, PostgreSQL **17.9**; `npm ci --ignore-scripts` thành công (104 packages).
  - **6/6 test HTTP receipt PASS**: `200` đồng bộ đúng booking/hội thoại và giữ nguyên booking khác; lặp `409`; thiếu tiền/link/trạng thái hợp lệ `409`; không token `401`; khách khác/Admin/staff/superadmin `403`; không có booking `404`; input sai `400`; hai request đồng thời nhận `[200,409]`.
  - Test rollback cài trigger PostgreSQL tạm trong DB test để buộc UPDATE conversations thất bại: HTTP `500` có error shape chung, không lộ chi tiết; booking và hội thoại đều rollback. Bỏ trigger rồi cùng test gọi lại được `200`.
  - `npm test`: **40/41 PASS**, không skip. Một lỗi R4 cũ vẫn là `checkSlot` stub (`200 !== 409`), cùng blocker đã ghi ở các lượt trước; tất cả 15 test tích hợp booking/payment và HTTP receipt đều pass.
  - `npm run seed` + `npm start` trên DB dev riêng thành công. `contract-check --only 07-payments.md` vẫn bị giới hạn có sẵn: không tìm login example khi file được chọn không chứa ví dụ đăng nhập, cùng lỗi kiểm kê endpoint toàn README; không tuyên bố checker xanh. Các trường hợp receipt `403/409` và luồng `200` được kiểm bằng HTTP trong test mới.
  - `git diff --check` sạch. Không đổi client, không thử gateway sandbox thật; không push.
- **Sửa thiếu sót được review chỉ ra:** trước lượt này chỉ có bằng chứng repository, không có HTTP receive thành công. Lượt này bổ sung route thật và test HTTP qua app mount hiện có, bao gồm lỗi ghi conversation và transaction rollback.
- **Giới hạn còn lại:** Admin PATCH link, GET conversations/bookings và selection/remaining-payment start vẫn scaffold của phần việc khác; test sắp xếp final link bằng SQL trên seed `GS-1002`, không tuyên bố đã kiểm toàn bộ UI hay API thêm link của Admin.


### 2026-12-10–11 — Phần Minh: hội thoại, lịch, booking, client và tài liệu

> **Ghi chú kiểm chứng ngày 13/12/2026:** phần này là nhật ký tác vụ trước. Lịch sử origin được fetch đầy đủ hiện đưa contract, 4 file test mới và implementation vào cùng commit `e611471`; các câu “commit đỏ rồi sửa” và số liệu trong nhật ký này không tự chứng minh được chuỗi commit test-first trên origin. Xem mục “Audit commit PA4 e611471” ở cuối file để biết bằng chứng và giới hạn đã kiểm tra. Không diễn giải ghi chú này thành kết luận rằng test chưa từng được chạy trước code trong một workspace khác.

- **Tool:** Codex (ChatGPT Work Mode), Git identity Codex hiện có; Node 22.22.0, PostgreSQL 17.9. Không giả danh thành viên nhóm.
- **Request:** Prompt 7 trong brief.md; triển khai trọn phần 3.2, thay cho lượt review đang dở khi người dùng chuyển nhiệm vụ.
- **Changed (theo thứ tự thực hiện, không xây lại lịch sử):**
  - Client: StudioPage/forms giữ layout/CSS, nối API thật, proposal thay thế, gói/số người/staff/editor, filter/sort booking, payment/late receipt, server reason; customer current/ID/thread mới, package/headcount/extras và superseded. useWorkspaceRequest xử lý 401. Một dòng ProtectedRoute (file của Tuấn) truyền notice để không mất thông báo khi redirect; đã giải thích trong tiến trình, cần Tuấn đọc khi ghép. Không sửa app.js, AuthContext/apiClient, server config/catalogue/admin/upload hay module Phúc.
  - docs/pa4/fragments/minh.md: mô hình dữ liệu, khóa, bảng Rule→file→test→request, hướng dẫn kiểm và điểm phụ thuộc; brief/AI-LOG/changelog cập nhật ngay cuối tác vụ.
- **Lỗi trợ lý được bắt và sửa:**
  1. Bản đầu sendRequest so ngày/giờ với request cũ thay vì giờ Admin mới đề xuất. Khách từng xin 13:00, agree proposal 14:00 rồi gửi lại 13:00 vẫn giữ agreed; chọn gói cho agreement legacy chưa có package cũng không supersede. Bắt bằng 2 test R2-request-revision mới, thấy `agreed !== superseded`; commit đỏ rồi sửa điều kiện so trực tiếp proposal và thay package. Cả 2 test xanh, test cũ không thay.
  2. Bản đầu hook 401 navigate trước logout, rồi thử await logout/flush navigation, đều làm LoginRoute/ProtectedRoute mất notice. Functional DOM assert `Login must show expiry notice` bắt lỗi dù URL /login và session đã xóa. Sửa bằng giữ notice trên location trước logout và cho ProtectedRoute truyền notice; giữ nguyên assert và kiểm lại toàn luồng, xanh. Chỉ sửa một dòng hỗ trợ ở file auth, không đổi quyền.
  3. Một lệnh ghi client ban đầu chạy nhầm cwd client nhưng dùng path client/src nên không ghi file; bắt ngay từ FileNotFoundError và chạy lại ở repo root. Không có file sai được commit. UI harness ban đầu chưa chọn conv-linh nên đang mở thread seed đã có booking và nút proposal bị khóa đúng; sửa bước chọn Linh trong harness, không bỏ assert nút phải enabled.
- **Rejected:** Không sửa test cũ, seed/schema, app.js, runtime config, payment/job/reminder/fulfilment modules hay accounts/settings contract. `git diff -- server/test` sau mỗi commit code rỗng; diff từ base chỉ thêm 4 file test mới. Không skip/only/todo. Không thêm dependency/biến env vào project. Không sửa checker để che lỗi inventory. Không đưa catalogue mock/fallback vào production, không đổi ảnh/CSS/design system hoặc commit client/dist của phần đóng gói Tuấn. Không rewrite history/force push; chưa push.
- **Checked:**
  - Node 22.22.0 + PostgreSQL 17.9; server npm ci --ignore-scripts đã thành công từ nền; client npm ci --ignore-scripts thành công (30 packages). npm test trên DB test riêng tuần tự: **68/68 PASS**, không skip; 27 test mới + 41 test nền, R4 blocker cũ nay xanh. Offline, ~13 giây.
  - Contract trên DB dev riêng, seed và npm start lại trước từng file, dùng --strict-values: **03: 8/8 HTTP examples PASS**, **04: 7/7 PASS**, **đoạn PATCH/receive 06: 7/7 PASS**. Tổng 22/22 ví dụ phần Minh. Checker vẫn exit 1 vì --only kiểm kê toàn README: 03 có 19 inventory failures, 04 có 21; 06 có 19 inventory + 7 HTTP 404 thuộc accounts/settings của Tuấn. Không tuyên bố checker toàn dự án xanh.
  - Client npm run lint exit 0, chỉ cảnh báo resultFor không dùng có sẵn trong tests/mock-mode-regression.mjs; npm run build thành công, 59 modules. Không sửa cảnh báo/test PA#3 để làm xanh.
  - Functional DOM dùng bundle build thật + JSDOM, HTTP auth/conversation/clash/booking/PATCH và PostgreSQL thật: render 2 vai trò; kiểm clash và dùng gợi ý; proposal → customer agree → admin create đúng tiền; hủy và filter server; customer current mở thread mới gửi package/headcount; 401 xóa session + login notice. Tất cả nhóm kiểm tra PASS. **Chỉ catalogue dùng fixture từ seed** vì module Tuấn còn stub; không coi đây là kiểm toàn production hay browser/layout.
  - Playwright không có browser binary; thử tải Chromium bị CDN trả 403. Không bỏ qua kiểm chức năng: dùng DOM như trên, nhưng chưa xác minh responsive/keyboard layout trong Chromium thật. Không thêm jsdom/Playwright dependency vào project: công cụ tạm ở scratch, project lock không đổi.
  - git diff --check sạch; test S2 tiếp tục pass (env chỉ config, không secret fallback). Không gọi gateway thật, không gửi mail hay thông báo ra ngoài.
- **Giới hạn bàn giao:** catalogue production và accounts/settings/upload của Tuấn, selection/remaining-payment start/jobs/reminder sending của Phúc còn scaffold ở base. Catalogue thiếu làm Studio hiện lỗi/thử lại danh sách gói; không tuyên bố UI production chạy trọn G1–G11. ProtectedRoute có một dòng tích hợp notice cần Tuấn review. Minh fragment mô tả đầy đủ những phần đã làm và điểm chờ còn lại.

### 2026-12-11 — Giải quyết xung đột merge hai phía

- **Tool:** Copilot SDK trong VS Code.
- **Request:** Xử lý các conflict markers còn lại trong `brief.md` và `client/src/auth/ProtectedRoute.jsx`.
- **Changed:**
  - Giữ đồng thời nội dung Prompt 5–7 của Minh và phần Prompt 5 của Tuấn; phần Tuấn được đổi thành Prompt 8 để tránh trùng số thứ tự.
  - ProtectedRoute giữ cả thông báo 401 từ `sessionNotice` và thông báo được truyền qua `location.state.authExpiredNotice`, với `sessionNotice` ưu tiên trước.
  - Không thay đổi nội dung nghiệp vụ hoặc test trong lượt giải quyết này.
- **Checked:** Không còn marker `<<<<<<<`, `=======`, `>>>>>>>` trong hai file; `git diff --check` không báo lỗi whitespace.
- **Rejected:** Không xóa nội dung prompt của một phía; không thêm commit hoặc commit merge trong lượt xử lý này.

### 2026-12-11 — Rà S1/S4, R4 và ảnh Booking Gallery — Tuấn

- **Tool:** Codex (ChatGPT Work Mode); kiểm lại sau đó bằng Claude Code (desktop, Claude Opus 5.5).
- **Request:** Prompt 9 trong `brief.md` — rà phạm vi S1/S4 hội thoại/lịch/booking, lỗi R4 lịch bị chiếm sau khi nhận cọc, tích hợp `AuthImage` trong Booking Gallery; làm phần sẵn sàng và để phần phụ thuộc thành viên khác chờ.
- **Changed:**
  - `BookingPhotoGallery.jsx` dùng `AuthImage` cho ảnh preview, để ảnh `/api/...` được tải kèm token; CSS giữ ảnh và trạng thái đang tải/lỗi trong khung gallery 3:2.
  - Ghi prompt và kết quả task này vào hồ sơ PA#4.
  - `BookingPhotoGallery.jsx` và `customerFlow.css` là file của Phúc (PhanCongPA4 §2): Tuấn sửa vì Gallery phải dùng `AuthImage` mới hiện được ảnh upload; đã ghi vào `docs/pa4/CHANGELOG-NOI-BO.md` để Phúc biết, không đổi gì khác trong file.
  - S1/S4 và R4 đã có implementation/test trong commit pull mới: whitelist filter/sort và ownership cho conversations/bookings (`R2-conversations-bookings.test.js`), kiểm quyền/input clash check (`R1-scheduling.test.js`), các kiểm tra PATCH (`R7-booking-changes.test.js`), receive ownership (`R6-receive.test.js`), và recheck slot sau khi cọc (`bookings/service.js`, `R4-deposit-booking.test.js`). Không sửa những file này trong lượt hiện tại.
- **Rejected:** Không sửa/bỏ qua/nới test; `git diff -- server/test` rỗng sau thay đổi. Không đổi contract, backend, seed, quyền sở hữu hay module đang chờ Phúc (Staff jobs và PaymentResultPage).
- **Checked:**
  - `client`: `npm run lint` exit 0; còn một cảnh báo có sẵn về `resultFor` không dùng trong `tests/mock-mode-regression.mjs`. `npm run build` thành công (61 modules).
  - `git diff --check` sạch.
  - Lần chạy đầu bằng Codex không xác minh được server: PostgreSQL tại `127.0.0.1:55432` từ chối kết nối vì Docker chưa chạy (5/91 pass, 86 lỗi kết nối).
  - **Kiểm lại (Claude Code, 11/12):** bật Docker + `gradstudio-pg17`; trong `server/`: `npm ci --ignore-scripts` rồi `npm test` trên `gradstudio_test` → **91/91 pass** (gồm R4 "lịch bị chiếm sau khi nhận cọc", R1, R2, R6, R7). `git diff -- server/test` rỗng; các file test mới của Minh chỉ thêm dòng, không sửa test cũ.
  - `contract-check --only` từng file trên seed mới: `01-auth`, `02-catalogue`, `03-chat`, `04-bookings`, `06-admin` không còn ví dụ FAIL; `05-staff` còn 8 FAIL (`/api/staff/jobs` → 404) và `07-payments` còn 9 FAIL (`PUT …/selection`, `POST …/payments/remaining` → 404) — endpoint của Phúc chưa làm.
  - Trình duyệt với API thật: `tuan` upload một JPEG vào `GS-1001`, `customer2` mở `/bookings/GS-1001` → ảnh upload hiện qua `AuthImage` (`blob:`), 3 ảnh mẫu `/assets` hiện bình thường, khung 3:2 giữ đúng.
- **Giới hạn còn lại:** Chờ Phúc hoàn tất Staff jobs, `selection`, `payments/remaining` và PaymentResultPage. Chưa xem trạng thái lỗi của `AuthImage` trong Gallery trên giao diện (đã kiểm ở component riêng ngày 10/12).

### 2026-12-12 — Ngày 3: Staff Jobs (`G8`), Email nhắc lịch (`R9`) & `PaymentResultPage.jsx` — Phúc

- **Tool:** Antigravity (Google DeepMind, model Gemini 4 Neon (High)); Node.js `v22.17.1`; PostgreSQL 17 (`gradstudio-pg17`) + Mailpit (`gradstudio-mailpit`).
- **Request:** Prompt 10 trong `brief.md` — kéo `origin/main` mới nhất (đã có `checkSlot` của Minh và `AuthImage` của Tuấn), làm phần Ngày 3 của Phúc theo quy trình TDD Đỏ → Xanh và bàn giao `PaymentResultPage.jsx` cho Tuấn.
- **Changed (theo thứ tự commit):**
  - `4279b6f` `test(G8)`: thêm `server/test/G8-staff-jobs.test.js` (4 test: `GET /api/staff/jobs` chỉ trả việc của người gọi kèm `bookingStatus`/`locked`/`lockReason`; `PATCH` chuyển 3 trạng thái theo thứ tự bất kỳ; đủ luật khóa `409` cho `Đã hủy`, `Hoàn thành`, đã trả 70%, đang có khoản 70% chờ còn hạn [B9.1], chỉnh ảnh trước 70%, `finalFileLink`; `S4` cross-staff 403 `"Nhân viên không được phân công công việc này."` và role khác 403). Chạy trước code: **0/4 PASS** (đỏ đúng lý do `404`).
  - `b20e991` `feat(G8)`: triển khai `server/src/jobs/{repo,service,routes}.js` (dùng `expireStalePending` + `findPending` từ `payments/repo.js` để kiểm khoản 70% còn hạn theo giờ `+07:00`). `G8-staff-jobs.test.js`: **4/4 PASS**.
  - `4b47361` `test(R9)`: thêm `server/test/R9-reminders.test.js` (6 test với SMTP giả bằng `node:net`: gửi thư đến hạn có mã/ngày/giờ/phòng + chạy lại không gửi thêm; nhắc tương lai giữ nguyên; booking hủy không gửi; `rebuildFor` superseding nhắc `Chờ gửi` và gửi thêm khi nhắc cũ `Đã gửi`; lỗi SMTP ghi `Gửi lỗi` không tự thử lại; CLI `src/reminders/cli.js` thoát 0 và in `Reminders: 1 sent, 0 failed.`). Chạy trước code: **1/6 PASS, 5/6 FAIL** (đỏ vì stub trả `{ sent: 0, failed: 0 }`).
  - `2df67cb` `feat(R9)`: thêm `server/src/reminders/mailer.js` (`nodemailer` đọc `config.smtp`) và triển khai `claimDueReminders`/`markReminderSent`/`markReminderFailed` (`appNow()`, `FOR UPDATE OF r SKIP LOCKED`, `realNow()` cho `sent_at`) trong `server/src/reminders/{repo,service}.js`. `R9-reminders.test.js`: **6/6 PASS**.
  - `242708b` `feat(client)`: tạo `client/src/pages/PaymentResultPage.jsx` (`export default`) đọc query `vnp_*`, trích mã booking từ `vnp_OrderInfo`, gọi `POST /api/bookings/:id/payments/confirm` một lần (chống gọi lặp StrictMode) và hiện kết quả/lỗi kèm nút quay về booking.
- **Lưu ý thiết kế/kỹ thuật đã áp dụng để tránh lỗi:**
  - Trong `R9-reminders.test.js`, trì hoãn `import('../src/reminders/service.js')` sang sau `startApp({ env: { SMTP_PORT } })` trong `before()` để `src/config.js` đọc đúng cổng SMTP giả của từng file test (vì ES module static import chạy trước `before()`).
  - Trong `PaymentResultPage.jsx`, dùng `useRef` lưu khóa `bookingId|vnp_TxnRef|vnp_SecureHash` để tránh React StrictMode gọi `confirm` hai lần khi render dev.
- **Rejected:** `git diff -- server/test` rỗng sau mọi commit `feat`. Không sửa `server/src/app.js`, `config.js`, `fulfilment/*` (Minh đã nối `receive`), `client/src/App.jsx` (chờ Tuấn gắn route), hay test/file của Minh và Tuấn.
- **Checked:**
  - `npm test` trên `gradstudio_test` (tuần tự, offline): **101/101 PASS, 0 FAIL, 0 SKIP** (~50 s), gồm đủ `ADMIN`, `APP`, `AUTH`, `CAT`, `G8` (4/4), `R1`, `R2`, `R3`, `R4` (4/4 — xanh sau khi Minh giao `checkSlot`), `R6`, `R7`, `R8` (7/7), `R9` (6/6), `S2`, `S3`, `S5`, `SEED`.
  - Mailpit smoke test trên `gradstudio` (`npm run seed` → `npm run reminders` → `npm run reminders`): lần 1 `Reminders: 1 sent, 0 failed.` (nhận đúng 1 thư `GS-1001` cho `customer2@gradstudio.test` trong Mailpit `http://127.0.0.1:8025`); lần 2 `Reminders: 0 sent, 0 failed.`.
  - `client`: `npm run lint` exit 0 (còn 1 cảnh báo `resultFor` có sẵn từ PA#3), `npm run build` exit 0 (61 modules).

### 2026-12-13 — Hoàn tất N4: test S1, route kết quả VNPay, sửa quay lại sau đăng nhập — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 (Docker), khung xem trước của app.
- **Request:** Prompt 11 trong `brief.md`.
- **Changed (theo thứ tự commit):**
  - `c14e68c` **test(S1)** `server/test/S1-injection.test.js` (3 test): login với e-mail/mật khẩu chứa SQL; mọi route có `:id`/`:photoId` (booking GET/PATCH, conversations, deposit, confirm, receive, staff jobs, upload, file) với `' OR '1'='1`, `'; DROP TABLE users; --`, khoảng trắng, id 65 ký tự → `400`; `?status=`/`?sort=` của bookings và conversations chỉ nhận giá trị trong danh sách. Mỗi test có request thành công và kiểm số dòng 6 bảng không đổi.
  - `24d06f2` **feat(T8)** `App.jsx` route `/thanh-toan/ket-qua` (khách hàng) → `PaymentResultPage`; gỡ route/import `TestPaymentPage`; `roles.js` thêm đường dẫn này và chuyển `pathAfterLogin()` vào đây; `LoginRoute` dùng chung hàm đó.
  - Commit tài liệu: hàng S1 trong `BACKEND.md` §5, `CHANGELOG-NOI-BO.md` mục 13/12, Prompt 11, mục này.
- **Lỗi trợ lý / điểm phải sửa:**
  1. Test S1 **xanh ngay** (code đã dùng `$1` và `checkIds` từ trước). Thử đột biến, khôi phục bằng `git checkout` sau mỗi lần: `checkIds` không làm gì → test `:id` đỏ; `?status=`/`?sort=` thành chuỗi tự do → test danh sách đỏ; câu login nối chuỗi e-mail → **lần đầu test vẫn xanh** (`'--` và `'||'` vẫn cho câu SQL hợp lệ). Thêm e-mail `o'brien@gradstudio.test` (một dấu nháy lẻ) **trước khi commit test lần đầu** → đột biến login đỏ.
  2. Khi thử route mới trên trình duyệt thấy lỗi có từ trước: đăng nhập xong luôn về trang chủ thay vì trang cũ. Ghi lại `history.replaceState` thì thấy `LoginPage` chuyển đúng trang nhưng `<Navigate>` của `LoginRoute` render trước (điều hướng của router chạy dạng transition) và thay về trang chủ. Sửa bằng một hàm chọn đích dùng chung.
- **Rejected:** không sửa file của Phúc: `PaymentResultPage.jsx` (kẹt "Đang xác minh" ở chế độ dev do StrictMode) và `BookingPage.jsx` (còn gửi `scenario` và dùng `navigate()` sang cổng) — ghi vào CHANGELOG-NOI-BO để Phúc sửa. Không xóa `TestPaymentPage.jsx`. `git diff -- server/test` rỗng trước commit `feat`.
- **Checked:**
  - `npm test` trên `gradstudio_test`: **104/104 pass** (101 cũ + 3 S1).
  - Trình duyệt, seed mới: chưa đăng nhập mở `/bookings/GS-1003` → `/login` → đăng nhập `customer2` → về `/bookings/GS-1003`. Chưa đăng nhập mở `/thanh-toan/ket-qua?vnp_…` (kết quả ký bằng `test/helpers/vnpay.js` cho khoản cọc GS-1003) → `/login` → đăng nhập → về trang kết quả, đủ `vnp_*`, `confirm` được gửi. `confirm` trả `400 INVALID_SIGNATURE` vì `server/.env` trên máy Tuấn chưa có `VNP_TMN_CODE`/`VNP_HASH_SECRET` (đúng hành vi; cần chép từ `marking.env`).
  - `client`: lint (1 cảnh báo cũ `resultFor`), build OK.
- **Chưa kiểm / ghi nhận:** một lần server dev thoát với mã `3221226505` (`0xC0000409`) sau khoảng 1 phút khi đang thử; khởi động lại chạy ổn hơn 2 phút, chưa tái hiện được. Chưa thử cổng sandbox thật (N5, cần `server/.env` có thông tin VNPay). S1 cho `selection`/`remaining` thêm khi Phúc làm xong.

### 2026-12-13 — Sửa lỗi StrictMode ở `PaymentResultPage.jsx` và luồng cọc VNPay ở `BookingPage.jsx` — Phúc

- **Tool:** Antigravity (Google DeepMind, model Gemini 4 Neon (High)).
- **Request:** Prompt 12 trong `brief.md` — sửa lỗi `PaymentResultPage.jsx` kẹt trạng thái `"Đang xác minh chữ ký VNPay"` khi chạy `npm run dev` và sửa `BookingPage.jsx` hết gửi `scenario` / hết dùng `navigate()` cho URL cổng VNPay.
- **Lỗi trợ lý ở lượt trước đã được bắt trong kiểm thử thật (`npm run dev`) và cách sửa:**
  1. **`PaymentResultPage.jsx` kẹt `"Đang xác minh"` dưới React StrictMode (`npm run dev`):** Bản trước dùng `confirmedKeyRef` để chặn gọi lại ở lần chạy `useEffect` thứ 2 của StrictMode, nhưng lần dọn dẹp (cleanup) của lần mount 1 đã đặt `active = false` nên bỏ qua `.then/.catch/.finally` của promise đầu tiên, còn lần mount 2 lại `return` sớm nên `isConfirming` kẹt mãi ở `true`. **Cách sửa:** đổi sang `pendingConfirmRef = useRef({ key: '', promise: null })` để tái sử dụng chính promise đang chạy (hoặc đã xong) ở lần mount 2 — vẫn chỉ gửi **1** HTTP `POST /api/bookings/:id/payments/confirm` nhưng lần mount hiển thị nhận đủ kết quả và tắt `isConfirming`.
  2. **`BookingPage.jsx` còn luồng PA#3 khi bắt đầu cọc:** Gửi `{ scenario: depositScenario }` (bị server `400 VALIDATION_ERROR` vì schema `.strict()`) và gọi `navigate(session.gatewayUrl)` của React Router thay vì chuyển hướng trình duyệt sang URL ngoài VNPay. **Cách sửa:** bỏ `<select>` `depositScenario`, gửi `{}` cho `POST /api/bookings/:id/deposit/payment`, chuyển hướng bằng `window.location.assign(session.gatewayUrl)`, dùng `describeApiError` hiển thị lỗi server, hỗ trợ nút `"Tiếp tục giao dịch đang chờ"` (`booking.pendingPayment`) và thông báo `"Đã nhận cọc … nhưng lịch vừa bị trùng"` (`booking.depositReceived` / `slotNotice`).
- **Changed:** `1323b7c` `fix(client)`: cập nhật `client/src/pages/PaymentResultPage.jsx` và `client/src/pages/BookingPage.jsx`.
- **Rejected:** Không sửa `App.jsx`, `TestPaymentPage.jsx`, `server/src/*` hay `server/test/*` (`git diff -- server/test` rỗng).
- **Checked:**
  - `client`: `npm run lint` thoát `0` (**0 errors**, 2 warnings: `resultFor` có sẵn từ PA#3 và `react(set-state-in-effect)` tại `setIsConfirming(true)` trong `PaymentResultPage.jsx`); `npm run build` thành công (61 modules, 450 ms).
  - Chưa mở trình duyệt kiểm tra thủ công lại sau khi sửa.

### 2026-12-13 — Ngày 4: Chọn ảnh (`R5`), Thanh toán 70% (`R6`) & Cập nhật Client (`BookingPhotoGallery`, `StaffPage`, `JobCard`) — Phúc

- **Tool:** Antigravity (Google DeepMind, model Gemini 4 Neon (High)); Node.js `v22.17.1`; PostgreSQL 17 (`gradstudio-pg17`).
- **Request:** Prompt 13 trong `brief.md` — hoàn thiện phần việc Ngày 4 của Phúc theo quy trình TDD Đỏ → Xanh và nối giao diện cho thư viện ảnh + việc nhân viên.
- **Changed (theo thứ tự commit):**
  - `fe05257` `test(R5)`: thêm `server/test/R5-R6-fulfilment.test.js` (5 test: `R5` chọn ảnh rỗng/trùng/vượt `maxEditedPhotos` 31 ảnh/ảnh booking khác → `400`, lưu nhiều lần OK và khóa khi đã trả 70%/hủy/chưa cọc → `409`; `R6` thanh toán 70% từ chối `amount`/`scenario` → `400`, cần việc chụp `Hoàn thành` + có ảnh chọn, chặn 2 tab song song → `[200, 409]`, xác nhận 70% xong đặt `remaining=0` + khóa chọn ảnh + khóa việc chụp & mở khóa việc chỉnh ảnh; `S4` `linh` chạm booking `customer2` → `403`). Chạy trước code: **0/5 PASS** (đỏ đúng lý do `404`).
  - `4da1541` `feat(R5)`: thêm `saveSelectionInTx`, `savePhotoSelection` và route `PUT /api/bookings/:id/selection` trong `server/src/fulfilment/{service,routes}.js`, giữ nguyên `POST /:id/receive` đã có.
  - `e258b19` `feat(R6)`: thêm `startRemainingPayment` và route `POST /api/bookings/:id/payments/remaining` trong `server/src/payments/{service,routes}.js` (hỗ trợ lưu `selectedPhotoIds` tùy chọn, kiểm việc `Chụp ảnh` `Hoàn thành`, kiểm `booking_selection`, chống 2 tab song song qua `payments_one_pending` / `23505`). `R5-R6-fulfilment.test.js` + `R6-receive.test.js` (tuần tự): **11/11 PASS**.
  - `8bac288` `feat(client)`:
    - `client/src/api/customerEndpoints.js`: thêm `savePhotoSelection`.
    - `client/src/pages/BookingPage.jsx` & `client/src/components/BookingPhotoGallery.jsx`: giữ nguyên `<AuthImage>` Tuấn đã gắn; gỡ `remainingScenario` và `navigate()`; thêm nút **"Lưu danh sách ảnh đã chọn"** (`PUT /selection`), thanh toán 70% chuyển hướng VNPay qua `window.location.assign()`, nút **"Tiếp tục giao dịch 70% đang chờ"** từ `booking.pendingPayment`, hiện lỗi server bằng `describeApiError`.
    - `client/src/pages/StaffPage.jsx` & `client/src/components/staff/JobCard.jsx`: dùng `<AuthImage>` cho ảnh vừa tải lên (bỏ `URL.createObjectURL`), chỉ hiện form upload cho booking `Đã đặt lịch`, đổi sang 3 trạng thái việc (`Chưa bắt đầu`, `Đang làm`, `Hoàn thành`), khóa select/nút kèm `job.lockReason` và nhãn `Booking đã hủy`.
- **Sự cố phát hiện trong quá trình kiểm thử:**
  - Lần chạy `node --test test/R5-R6-fulfilment.test.js test/R6-receive.test.js` thiếu cờ `--test-concurrency=1` nên 2 file chạy song song trên cùng DB `gradstudio_test` gây deadlock khi `resetDb()`. Chạy lại đúng cờ tuần tự (`--test-concurrency=1`) → **11/11 PASS**.
  - Lần chạy `npm test` toàn bộ lần đầu bị ngắt giữa chừng ở test 62 do container Docker tạm tắt (`ECONNREFUSED 127.0.0.1:55432`); bật lại container và chạy lại toàn bộ → **109/109 PASS**.
- **Rejected:** `git diff -- server/test` rỗng sau mọi commit `feat`. Không sửa `server/src/app.js`, `config.js`, `bookings/*`, `client/src/App.jsx` hay bất kỳ test/file nào của Minh và Tuấn.
- **Checked:**
  - `npm test` trên `gradstudio_test` (tuần tự, offline): **109/109 PASS, 0 FAIL, 0 SKIP** (~42.4 s).
  - `node tools/contract-check.mjs --only 05-staff.md` (trên seed mới): **18/18 ví dụ HTTP PASS** (8 jobs + 10 upload/file).
  - `node tools/contract-check.mjs --only 07-payments.md` (trên seed mới): **19/19 ví dụ HTTP PASS** (`deposit/payment`, `confirm`, `selection`, `payments/remaining`, `receive`). *(Cả 2 lượt `--only` đều chỉ còn các dòng `FAIL docs/api/README.md endpoint has no example` của những file khác ngoài `--only`, đúng thiết kế của `contract-check.mjs`.)*
  - `client`: `npm run lint` thoát `0` (0 errors, 2 warnings có sẵn), `npm run build` thành công (61 modules, 338 ms).

### 2026-12-13 — Hướng dẫn chạy, kết thúc merge, T9 rà soát chéo và S1 cho selection/remaining — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 (Docker).
- **Request:** Prompt 14 và 15 trong `brief.md`.
- **Changed:**
  - `2de3873` **docs(pa4)** `docs/pa4/HUONG-DAN-CHAY.md`: lệnh PowerShell để bật PostgreSQL, chạy test trên `gradstudio_test`, seed, API, client, gọi API tay, contract-check, nhắc lịch, VNPay, xử lý lỗi.
  - `fcbb438` commit merge: `git pull` trước đó dừng ở trạng thái "All conflicts fixed but you are still merging". Hai bên không sửa trùng file; bản gộp = bản của Phúc + file hướng dẫn; AI-LOG/brief giữ đủ mục của cả hai.
  - `6e6e440` **test(S1)** thêm `PUT /api/bookings/:id/selection` và `POST /api/bookings/:id/payments/remaining` vào test id đường dẫn.
  - CHANGELOG-NOI-BO mục T9, Prompt 14–15, mục này.
- **Lỗi trợ lý / điểm phải sửa:**
  1. Bản nháp hướng dẫn ghi lệnh `--test-name-pattern="^S5"` trên cả thư mục test; khi chạy thử lệnh **treo** (file không còn test được chọn vẫn giữ server SMTP giả). Đổi sang lọc theo tên file `"test/S*.test.js"` (21/21).
  2. Lần chạy test đầu trên bản merge báo 104 fail — do Docker đang tắt, không phải do merge. Bật Docker, chạy lại 109/109 rồi mới commit merge.
  3. Test S1 mới **xanh ngay** vì route đã có `checkIds`. Đột biến: bỏ `checkIds('id')` ở từng route (file của Phúc, chỉ tạm thời, khôi phục bằng `git checkout`) → test đỏ với `404 NOT_FOUND` thay vì `400`.
- **Rejected:** không sửa `PaymentResultPage.jsx` của Phúc vì cảnh báo lint `set-state-in-effect` (chỉ ghi CHANGELOG). Không sửa file nào ngoài phạm vi; `git diff -- server/test` chỉ có 2 dòng thêm được yêu cầu.
- **Checked:**
  - T9: không SQL nối chuỗi dữ liệu request; `process.env` chỉ trong `config.js`; giá trị bí mật thật không có trong lịch sử git (`git log --all -S`, không in giá trị); không gói có install script.
  - Contract-check 7 file (seed lại trước mỗi file): 97 PASS, 0 FAIL.
  - `npm test` 109/109 trên `gradstudio_test`; client build OK.
- **Chưa kiểm:** Mailpit trong hướng dẫn (chưa tải image). Một lần API nền tắt không rõ lý do khi chạy thử hướng dẫn; theo dõi lại 2 phút không tái hiện.

### 2026-12-13 — Sửa cảnh báo lint `set-state-in-effect` ở `PaymentResultPage.jsx` — Phúc

- **Tool:** Antigravity IDE.
- **Request:** Prompt 16 trong `brief.md`.
- **Changed:**
  - `eeceda6` **fix(client)** `client/src/pages/PaymentResultPage.jsx`: thay 3 state `isConfirming`/`confirmResult`/`confirmError` bằng một state `outcome` gắn theo `requestKey` (`{ key, result, error }`), suy xuất `matchedOutcome`, `confirmResult`, `confirmError` và `isConfirming = Boolean(canConfirm && !matchedOutcome)` khi render; trong `useEffect` giữ nguyên `pendingConfirmRef` cho React StrictMode và chỉ gọi `setOutcome(...)` bên trong `.then(...)` / `.catch(...)` (không còn gọi `setState` đồng bộ trong thân `useEffect`).
- **Rejected:** Không có. `git diff -- server/test` rỗng; không sửa `App.jsx`, file server hay file của Minh/Tuấn.
- **Checked:**
  - `cd client; npm run lint` (`oxlint`): thoát `0`, `Found 1 warning and 0 errors.` (42 files, 134ms) — hết cảnh báo tại `PaymentResultPage.jsx`, chỉ còn 1 warning `resultFor` có sẵn ở `tests/mock-mode-regression.mjs`.
  - `cd client; npm run build` (`vite build`): thành công, `61 modules transformed`, `482ms`.
- **Chưa kiểm:** Chưa chạy lại `npm test` phía server vì sửa đổi chỉ nằm trong `client/src/pages/PaymentResultPage.jsx`.


### 2026-12-13 — Kiểm tra thứ tự commit PA#4 e611471 — Minh

- **Tool:** Codex (ChatGPT Work Mode), Git CLI; chỉ đọc lịch sử và cập nhật tài liệu.
- **Request:** Prompt 17 trong `brief.md` — xác minh thứ tự contract → test đỏ → implementation của `e611471`, tìm commit gốc trên các nhánh origin và ghi trung thực bằng chứng còn thiếu; không viết lại lịch sử hoặc thay đổi chức năng.
- **Nguồn và phạm vi:** `https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo.git`, snapshot `origin/main = ecf3fe022d02e4979a45767454991ab26a83aa0f`. Đã đọc `AGENTS.md`, `PhanCongPA4.md` §5.1–5.4, TN §5–6. Không truy cập repo cá nhân hoặc giả định lịch sử ở đó là lịch sử origin.
- **Checked — lịch sử đầy đủ và refs:**
  - Clone ban đầu shallow. Đã chạy `git fetch --unshallow origin '+refs/heads/*:refs/remotes/origin/*' --tags`; `git rev-parse --is-shallow-repository` sau fetch trả `false`.
  - `git ls-remote --heads --tags origin` có hai nhánh: `main` → `ecf3fe022d02e4979a45767454991ab26a83aa0f`; `feat/gradstudio-foundation-css` → `d70b4d902b478dc205ed00b08b128f099a183fea`. Không có tag được quảng bá.
  - `git ls-remote origin 'refs/pull/*/head'` có PR #1 head `d70b4d902b478dc205ed00b08b128f099a183fea`, trùng tip nhánh foundation đã tải, không phải một chuỗi PA#4 khác.
  - Snapshot có 163 commit reachable khi duyệt `--all`. Nhánh foundation không có `server/` hoặc `docs/api/` ở tip. Không tìm thấy chuỗi docs/test/code PA#4 tách riêng của phần `e611471` trên các refs đã tải.
- **Checked — commit đích:**
  - Commit `e611471cfccec3ce84daf6a64263912030137fd6`, parent duy nhất `9c69efb763bfb2f4bab917a41a838bc535c0618d`, subject `feat: implement conversations, clash checks and booking management`.
  - So với parent: **33 file**, **1528 dòng thêm / 1461 dòng xóa**, đồng thời có các nhóm sau:

| Nhóm | Số file | File/phạm vi trong chính e611471 |
|---|---:|---|
| Contract | 3 | `docs/api/03-chat.md`, `04-bookings.md`, `06-admin.md` (modified) |
| Test mới | 4 | `server/test/R1-scheduling.test.js`, `R2-conversations-bookings.test.js`, `R2-request-revision.test.js`, `R7-booking-changes.test.js` (added) |
| Implementation server | 13 | `server/src/bookings/{locks,repo,routes,service,view}.js`; `conversations/{repo,routes,service}.js`; `scheduling/{engine,hours,routes,suggest,validation}.js` (added/modified) |
| Client | 9 | `client/src/auth/ProtectedRoute.jsx`, `components/CustomerChatSection.jsx`, `components/studio/{BookingForm,BookingManager,ChatPanel,SchedulePanel}.jsx`, `components/workspace/{useApiList,useWorkspaceRequest}.js`, `pages/StudioPage.jsx` |
| Nhật ký/bàn giao | 4 | `AI-LOG.md`, `brief.md`, `docs/pa4/CHANGELOG-NOI-BO.md`, `docs/pa4/fragments/minh.md` |

- **Checked — trước/sau và commit gốc:**
  - `git log --all --diff-filter=A --name-status -- <4 file test>`: cả bốn chỉ xuất hiện lần đầu tại `e611471`. `git log --all -- <4 file test>` cũng chỉ có commit này tại snapshot đã kiểm tra.
  - `git show e611471^:server/src/scheduling/engine.js` còn stub `return { ok: true }`; `bookings/routes.js` và `conversations/routes.js` ở parent còn router rỗng. Code triển khai và test mới được đưa vào cùng bước Git, không có trạng thái trung gian đã commit gồm các test này nhưng chưa có implementation.
  - Contract 03/04/06 có lịch sử PA#3 và các thay đổi PA#4 khác trước đó; điều này **không** chứng minh các thay đổi contract trong chính `e611471` đã được commit trước implementation của nó.
  - Tra các hash từng được ghi nhận trong phiên làm việc trước (`02b1441`, `711f0d1`, `93c61ca`, `1bfa064`, `e525f59`, `5f5edf9`, `a20f226`, `888ea96`, `55fdcef`, `3291855`, `fca99cb`) bằng `git rev-parse --verify <hash>^{commit}`: không có commit tương ứng trong clone sau khi tải đầy đủ refs công khai của origin. Tra subject tương ứng trong `git log --all` cũng không tìm thấy chuỗi gốc. Không dẫn các hash này làm bằng chứng Git đã tồn tại trên origin.
- **Kết luận về bằng chứng:** lịch sử origin xác nhận contract/test/implementation **được đưa vào chung commit**, nên chưa chứng minh được quy trình `docs(api)` → `test` (đỏ) → `feat/fix` (xanh) cho nhóm thay đổi này. Không thể suy ra từ đó rằng tác giả chưa từng viết/chạy test trước code trong môi trường khác. Tác vụ này **không chạy test**, không tái tạo bản code trung gian và không xác nhận lại số liệu đỏ/xanh trong nhật ký cũ. Một lần chạy test xanh ở HEAD chỉ chứng minh trạng thái hiện tại, không chứng minh thứ tự phát triển trước đây.
- **Changed:** thêm ghi chú kiểm chứng ở mục 10–11/12 và mục audit này; ghi đúng prompt trong `brief.md`. Đây là đính chính về mức bằng chứng, không sửa các kết quả cũ thành một quy trình Git chưa được xác minh.
- **Rejected:** không rebase/reset/amend/force-push/squash hoặc viết lại lịch sử; không đổi author/committer/timestamp; không chia lại code đã xong thành commit giả lập test-first; không sửa source, contract API, schema, seed, test/assert hoặc thêm skip/only/todo. Không sửa lỗi deadlock trong tác vụ audit này. Không gửi thông báo bên ngoài hoặc push.
- **Quy trình cho các sửa lỗi sau:** nếu contract thực sự cần đổi thì commit contract trước; viết test hồi quy có request phải thành công; chạy trên code chưa sửa và giữ kết quả đỏ đúng nguyên nhân; commit test; sửa implementation; chạy test mới và suite liên quan/toàn bộ theo phạm vi; commit code sau khi xanh. Ghi base hash, test hash, fix hash, lệnh chạy và kết quả thực tế vào AI-LOG ngay sau tác vụ; kiểm `git diff -- server/test` sau sửa code để phát hiện việc nới test. Không áp dụng quy trình này hồi tố để giả lập bằng chứng của `e611471`.
- **Giới hạn không thể khắc phục bằng audit:** không thể phục hồi bằng chứng test-first của phần cũ chỉ bằng commit tài liệu hoặc việc tách lại commit hiện tại. Nếu tìm được nhánh/bundle/commit gốc có thật từ người giữ workspace cũ thì phải kiểm lại khả năng đọc commit, quan hệ tổ tiên và log chạy test trước khi bổ sung kết luận. Việc không thấy trên refs công khai không chứng minh các object không reachable hoặc nhánh riêng chưa push không tồn tại.
- **Validation:** `git diff --check` và kiểm phạm vi diff; chỉ `AI-LOG.md` và `brief.md` thay đổi. Các kết quả Git ở trên được đọc trực tiếp trong lượt audit, không lấy số test trước đây làm bằng chứng đỏ/xanh mới.

### 2026-12-13 — Sửa deadlock giữa chat và tạo booking — Minh

- **Tool:** ChatGPT Work Mode.
- **Phạm vi:** Bảo đảm chat và tạo booking hợp lệ trên cùng hội thoại không deadlock; chỉ sửa phần hội thoại/booking được giao.
- **Chỉ dẫn triển khai:** Prompt 18 trong brief.md là chỉ dẫn do trợ lý soạn; không ghi lại hoặc giả làm yêu cầu nguyên văn.
- **Contract:** Bổ sung Changes ở docs/api/03-chat.md và 04-bookings.md trước test và code; không đổi schema/endpoint.
- **Trạng thái kiểm tra:** Chưa thêm/chạy regression mới tại commit tài liệu này. Kết quả đỏ/xanh sẽ ghi sau từng lần chạy thực tế.

- **Nền áp dụng điều chỉnh:** 84553ea. Giữ nguyên audit đã có và Prompt 17; ba chỉ dẫn mới dùng số 18–20. Đây là chuyển chuỗi bản sửa đã triển khai trước sang nền chỉ khác tài liệu, không viết lại commit đã chia sẻ hoặc nhận các test cũ là vừa phát triển mới. Bằng chứng đỏ/xanh dưới đây là kết quả thật của lượt triển khai gốc; code/test giữ nguyên.

- **Đỏ (R2, trước code):** `cd server && node --test --test-concurrency=1 test/R2-chat-booking-concurrency.test.js` → 0/1 pass, 1 fail; agreement 200, create 201, chat thực tế 500 thay vì 200; log PostgreSQL `40P01`. Điều phối sau khóa thật qua driver pg, không giả dữ liệu. Commit test ở trạng thái đỏ, chưa sửa production.
- **Changed:** conversations/repo.js dùng khóa NO KEY UPDATE cho định tuyến khách; chữ ký hàm và quyền truy cập giữ nguyên.
- **Rejected:** Không bắt/nuốt deadlock, không bỏ khóa theo khách, không sửa assert để xanh; không sửa modules ngoài phạm vi.
- **Xanh (R2):** Cùng test mới cộng R2-conversations-bookings và R2-request-revision → **13/13 pass**, không skip. `FOR NO KEY UPDATE` giữ tuần tự hóa các yêu cầu cùng khách nhưng tương thích `KEY SHARE` của FK khi tạo booking. `git diff -- server/test` rỗng sau sửa; test đỏ được giữ nguyên.

### 2026-12-13 — Đồng bộ hội thoại `current` giữa hiển thị và gửi tin — Minh

- **Tool:** ChatGPT Work Mode; chỉ dẫn triển khai do trợ lý soạn tại Prompt 19, không phải yêu cầu nguyên văn.
- **Contract trước:** GET dùng thứ tự tin nhắn như current; thao tác trên UI ghim thread đang hiển thị để tránh đổi đích khi thread khác có tin mới. Chưa thêm test/code ở commit này.
- **Phạm vi:** docs/api/03-chat.md, conversations/repo.js, CustomerChatSection và test mới; giữ API shape/ownership/status filter.
- **Đỏ trước code:** `cd server && node --test --test-concurrency=1 test/R2-current-display.test.js` → 0/1 pass: danh sách chọn conv-100 thay vì conv-101 sau proposal. `cd client && npm run test:pa4` → 0/2 pass: cả chat và request trả conv-100 thay vì thread B/conv-101 đang hiển thị; các request thiết lập trạng thái đều thành công qua HTTP thật.
- **Hạ tầng test:** Thêm jsdom 29.0.1 (devDependency client, khóa phiên bản/lockfile) và script test:pa4. Đã kiểm scripts của package: không có preinstall/install/postinstall; cài bằng --ignore-scripts thành công. Vite build trong bộ nhớ, không mock API, không sửa server dependency/seed/schema. Hoàn thiện teardown đợi refresh xong trước khi đóng pool, chạy đỏ lại cùng assert; không ghi lỗi teardown thành lỗi chức năng.
- **Changed:** SQL list theo tin mới nhất giống current; CustomerChatSection gửi id của thread đang hiển thị (current khi chưa có thread).
- **Rejected:** Không thêm timestamp/field API để che lệch thứ tự, không mở rộng quyền customer, không sửa test đã commit.
- **Xanh:** R2-current-display + concurrency + conversations-bookings + request-revision → **14/14 pass**. `cd client && npm run test:pa4` → **2/2 pass**, chat 200 và request 201 cùng lưu vào B đang xem dù A mới có tin. Danh sách và current cùng chọn thời điểm tin nhắn, không thêm field; client ghim id hiển thị, vẫn dùng current khi chưa có thread. `git diff -- server/test client/tests` rỗng sau sửa code; giữ nguyên test đỏ.

### 2026-12-13 — Đồng bộ gói và số người khi tạo booking — Minh

- **Tool:** ChatGPT Work Mode; Prompt 20 là chỉ dẫn triển khai do trợ lý soạn, không phải yêu cầu nguyên văn.
- **Contract trước:** Làm rõ request.packageId sau proposal và việc form đồng bộ theo gói/headcount đã thay đổi; proposal response và kiểm giá phía server giữ nguyên. Chưa thêm test/code ở commit này.
- **Phạm vi:** SchedulePanel, StudioPage, test DOM mới; không chỉnh test cũ, seed, giá hay helper form dùng chung chỉ để che lỗi.
- **Đỏ trước code:** `cd client && node --test --test-concurrency=1 tests/pa4-booking-package.test.mjs` → **0/2 pass**. Test 1: request 201, proposal 200, server đã lưu portrait nhưng form giữ premium. Test 2: refresh không đổi request giữ draft 11 đúng, sau request headcount=12 (201, proposal vẫn agreed/id cũ) form vẫn 11 thay vì 12. Không lỗi kết nối/404, không sửa assert hay test cũ.

- **Changed:** SchedulePanel chuyển packageId đã gửi thành công cho callback; StudioPage đồng bộ request.packageId và remount form khi proposal/package/headcount thực sự đổi. Refresh không đổi dữ liệu nguồn giữ draft; không sửa BookingForm/useSubmitForm hoặc validation giá/409 phía server.
- **Xanh:** `cd client && npm run test:pa4` → **4/4 pass**, gồm hai test current trước đó và hai test booking-package/headcount mới. Portrait tạo 201 với total/deposit/remaining 690000/207000/483000; 12 người tạo 201 với 4200000/1260000/2940000. Pending vẫn khóa tạo booking; nhân sự makeup null với gói không makeup.
- **Rejected:** Không sửa/bỏ/nới test cũ hoặc test đỏ đã commit, không sửa seed/schema/giá/status để xanh, không đưa mock vào production. `git diff -- server/test client/tests` rỗng sau mỗi lần sửa code; đối chiếu các file regression với commit thêm test cũng rỗng.

#### Xác minh cuối cho ba bản sửa

- Môi trường: Node **22.22.0**, PostgreSQL **17.9**, DB test riêng `pa4_fixes_test`; DB contract riêng `pa4_fixes_contract`. Không dùng DB phát triển và không lưu .env/bí mật vào file/commit.
- Server `npm ci --ignore-scripts` thành công; `npm test` → **111/111 pass**, không skip/cancel/todo, khoảng 28 giây. Hai file test server mới chỉ được thêm, các test cũ không đổi.
- Client `npm ci --ignore-scripts` sau thay lockfile thành công (68 packages); test:pa4 **4/4 pass**; lint exit 0, còn cảnh báo có sẵn resultFor không dùng ở tests/mock-mode-regression.mjs:827; build thành công (61 modules). Không thêm package có preinstall/install/postinstall; fsevents optional có sẵn trong lock nền không đổi.
- Contract: trước mỗi file đều `npm run seed`, `npm start` mới trên DB contract riêng; `--strict-values --only` 03-chat **8/8**, 04-bookings **7/7**, 06-admin **21/21** HTTP examples pass. Checker từng file vẫn exit 1 vì kiểm toàn inventory README ngoài file được chọn (19/21/19 lỗi inventory); không có lỗi ví dụ HTTP. Không sửa checker để che giới hạn này.
- `git diff --check` sạch. Không sửa app.js, payment/fulfilment/jobs/reminders, auth, schema/seed hoặc các lời khẳng định quy trình cũ. Không rebase/reset/amend/force-push; chín commit mới được tạo theo thứ tự docs → test chạy đỏ đúng lý do → code chạy xanh, không chia lại code đã xong để dựng lịch sử.
- Chuỗi commit gốc: deadlock `9323002 → cbf8ce7 → 7ceb168`; current `cadc674 → 12cbc79 → 71dda77`; gói/số người `05ef67f → 44bc704 → commit code chứa mục này`. Khi git am, hash có thể khác vì committer/date tại máy áp dụng; các thay đổi/test và thứ tự vẫn giữ nguyên.
- Giới hạn: DOM chạy bundle React với HTTP/PostgreSQL thật, không coi là kiểm Chromium/responsive/keyboard layout. Build local đã kiểm; client/dist thuộc phần đóng gói chung, không thêm generated assets vào patch. Chưa gọi gateway thật hoặc gửi thư ra ngoài; chưa push.
- Các Prompt 18–20 là chỉ dẫn được trợ lý soạn trước khi triển khai từng phần, được gắn nhãn rõ; không thay thế hay giả làm yêu cầu nguyên văn của người dùng. Chúng không chứa địa chỉ repo. Không tự nhận đã đáp ứng toàn bộ tiêu chí brief nguyên văn của rubric khi thiếu nội dung đó.

### 2026-12-13 — Chuẩn hóa brief và tiêu đề AI-LOG — Minh

- **Tool:** ChatGPT Work Mode.
- **Request:** Định dạng Prompt 17–20 theo mẫu công cụ, yêu cầu và phạm vi; bổ sung tên Minh vào tựa đề nhật ký tương ứng; chuẩn bị patch trên nền 84553ea gồm cả ba bản sửa chức năng.
- **Changed:** brief.md dùng tựa đề có Minh, yêu cầu dạng trích dẫn và khối phạm vi theo mẫu; tựa đề audit và ba bản sửa trong AI-LOG nêu công việc, kết thúc bằng — Minh. Bỏ dòng địa chỉ/phạm vi repo ở Prompt 17; giữ nguyên yêu cầu thật của mục này. Giữ nhãn chỉ dẫn do trợ lý soạn, không biến chúng thành yêu cầu nguyên văn.
- **Rejected:** Không đổi công cụ đã sử dụng thành Claude Code theo ví dụ; không sửa số liệu kiểm thử, nguồn gốc prompt, code, test hoặc kết luận/bằng chứng kiểm chứng lịch sử trong audit/Prompt 17.
- **Checked:** Kiểm định dạng bốn mục, nguồn gốc prompt và phạm vi diff; git diff --check sạch, git diff -- server/test client/tests rỗng. Chỉ sửa tài liệu nên không chạy lại test/build; không nhận kết quả cũ là vừa chạy mới.

### 2026-12-14 — Ngày 5: Dọn `BookingPage`, hồi quy 111/111, thử VNPay sandbox thật (30% & 70%), Mailpit R9 & fragment `BACKEND.md` — Phúc

- **Tool:** Antigravity IDE; PostgreSQL 17 (`gradstudio-pg17`), Mailpit (`gradstudio-mailpit`), cổng VNPay sandbox (`https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`).
- **Request:** Prompt 21 trong `brief.md`.
- **Changed:**
  - `ed9e367` **fix(client)** `client/src/pages/BookingPage.jsx`: đọc `makeupArtist`/`photographer`/`editor` từ `booking.assignments`, ẩn mục makeup khi booking không có makeup, hiển thị `headcount` và `unitPrice` cho gói theo người, chỉ hiện dòng từ chối `09:00` ở `GS-1024`, đổi câu ghi chú nhắc lịch từ "API mock" sang SMTP thật và xử lý đủ 3 trạng thái (`Đã gửi`, `Chờ gửi`, `Gửi lỗi`).
  - `0447638` **docs(pa4)** `docs/pa4/fragments/phuc.md`: viết fragment đầy đủ cho `BACKEND.md` §4 (bảng `payments`/`jobs`/`reminders`/`booking_selection` và cơ chế khóa), §5 (bảng quy tắc `R3` cổng, `R4`–`R6`, `R8`–`R9`, `G8`, `S4` phần Phúc), §8 (*Payments and reminders* + kết quả sandbox thật) và §9–10.
- **Sự cố & khắc phục trong quá trình chuẩn bị môi trường:**
  1. Trong Windows PowerShell 5.1, chạy `npm run preview -- --port 4173 --strictPort` khiến PowerShell nuốt dấu `--` nên `vite preview` hiểu `4173` là thư mục và báo lỗi thiếu `4173/dist`. Khắc phục bằng `node ./node_modules/vite/bin/vite.js preview --port 4173 --strictPort`.
  2. Máy/phiên IDE khởi động lại giữa giờ làm dừng Docker Desktop và 2 tiến trình nền (`:3001`, `:4173`), dẫn tới người dùng chưa truy cập được trang; đã bật lại Docker, `gradstudio-pg17`, `gradstudio-mailpit`, API (`:3001`) và client preview (`:4173`) rồi kiểm tra HTTP `200` cả 3 đầu vào trước khi thử VNPay sandbox.
- **Rejected:** `git diff -- server/test` rỗng; không sửa `server/src/app.js`, `client/src/App.jsx` hay bất kỳ file nào của Minh/Tuấn.
- **Checked:**
  - `client`: `npm run lint` (`oxlint`) → `Found 1 warning and 0 errors.` (`45 files`, 120ms, chỉ còn 1 warning `resultFor` có sẵn ở `tests/mock-mode-regression.mjs`); `npm run build` → `61 modules transformed`, `333ms`.
  - `server`: `npm ci --ignore-scripts` → thành công (104 packages, 0 vulnerabilities); `npm test` trên `gradstudio_test` (tuần tự, offline) → **111/111 PASS, 0 FAIL, 0 SKIP** (`46.8s`).
  - `marking.env` vs `server/.env`: `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL` (`https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`), `VNP_RETURN_URL` (`http://localhost:4173/thanh-toan/ket-qua`) đều **khớp**; `git check-ignore server/.env marking.env` bỏ qua cả hai.
  - `contract-check` (trên seed mới trước mỗi file): `05-staff.md` → **18/18 ví dụ HTTP PASS** (`0` FAIL của file); `07-payments.md` → **19/19 ví dụ HTTP PASS** (`0` FAIL của file).
  - Mailpit R9 (`http://127.0.0.1:8025`): chạy `npm run reminders` lần 1 → `Reminders: 1 sent, 0 failed.` (`customer2@gradstudio.test`, `GS-1001`, `23/10/2026`, `makeup 09:00–10:00`/`chụp 10:00–12:00`, `Phòng A`); lần 2 → `Reminders: 0 sent, 0 failed.` (idempotent).
  - **VNPay sandbox thật (`http://localhost:4173` + `:3001` + `sandbox.vnpaytest.vn`, thẻ test NCB):**
    - Cọc 30% `GS-1003` (`pay09bdb8f7bf0d`, `207.000đ`): `/thanh-toan/ket-qua` xác nhận thành công; kiểm tra trực tiếp PostgreSQL: `bookings` cập nhật `Đã đặt lịch` / `Đã cọc 30%` (`remaining_due = 483000`), `payments` ghi `Đã thanh toán` (`received_late = f`), sinh `job-1003-photo`, `job-1003-edit` và `rem-1003-24h`.
    - Nhân viên `tuan` trên `/staff` cập nhật `job-1001-photo` sang `Hoàn thành` (và `job-1001-edit` hiển thị khóa `"Khách chưa thanh toán 70% còn lại."`).
    - Thanh toán 70% `GS-1001` (`pay09482a835772`, `1.260.000đ`): lưu chọn `photo-1001-1`, `photo-1001-2` trong `booking_selection`, trả VNPay sandbox thành công → `/thanh-toan/ket-qua` xác nhận, PostgreSQL ghi `GS-1001` `Đã thanh toán đủ` (`remaining_due = 0`), `payments` ghi `Đã thanh toán`.

### 2026-12-14 — Chạy thử T11 trên bản build, sửa giao diện và ghép T12 `BACKEND.md` — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 (Docker); trình duyệt trong app.
- **Request:** Prompt 22 trong `brief.md`.
- **Changed:**
  - `e9a9786` **fix(T11)** client (file của Tuấn): trang `/bookings` "Lịch chụp của tôi" (`MyBookingsPage.jsx`, route trong `App.jsx`, quyền trong `auth/roles.js`); link menu và trang chủ trỏ `/bookings` thay vì `GS-1024`; bỏ chữ PA#3/mock ở `SiteChrome`, `LoginPage`, trang 404; `AuthContext` chỉ hết phiên khi `401` đến từ token hiện tại (đăng xuất xong một request cũ trả `401` không còn hiện "phiên hết hạn").
  - `BACKEND.md` đủ 10 mục; CHANGELOG-NOI-BO mục 14/12; Prompt 22; mục này.
- **Lỗi trợ lý / điểm phải sửa:**
  1. Lần đầu chạy kiểm R1–R8 báo mọi request FAIL "account is missing": thư mục nháp thiếu `BACKEND.md` (checker đọc bảng tài khoản từ đó). Chép vào rồi chạy lại.
  2. Bản nháp ghi sai dạng trả lời của `agree` (`{"id":…}`) và của PATCH trùng lịch (thiếu `fields`): checker báo FAIL, sửa theo câu trả lời thật trong contract.
  3. Bản nháp §9 viết B1.1 và B3.1 theo trí nhớ, không khớp TN §2.5/§2.10; đối chiếu lại và sửa. Ghi chú tác giả commit của Minh thiếu tên `Đặng Hông Minh`; kiểm `git log` rồi bổ sung.
- **Rejected:** không sửa `BookingPage.jsx`, `BookingPhotoGallery.jsx`, `PaymentResultPage.jsx` (Phúc) và component chat (Minh) dù thấy lỗi — ghi vào CHANGELOG-NOI-BO. Không nhập thẻ VNPay thay người dùng. `git diff -- server/test`: rỗng.
- **Checked:**
  - `npm ci --ignore-scripts`; `npm test` **111/111** trên `gradstudio_test`. Contract-check 7 file, seed lại trước mỗi file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, 0 FAIL.
  - Client `npm ci`, lint (1 cảnh báo cũ `resultFor`), build OK trước và sau khi sửa.
  - G1–G11 trên bản build: đạt (chi tiết trong CHANGELOG-NOI-BO). Khởi động lại không seed: Admin mới, cài đặt nhắc 48 giờ, GS-1024 `Hoàn thành`, GS-1003 `Đã hủy` còn nguyên. Đổi `JWT_SECRET`: về `/login` kèm thông báo.
  - Request kiểm tay trong `BACKEND.md` §5.1 (R1–R8, S1, S3, S4): mỗi nhóm chạy trên seed + server mới bằng `contract-check --strict-values`, **0 FAIL** (R1 4, R2 3, R3 5, R4 6, R5 5, R6 9, R7 4, R8 4, S1 3, S3 1, S4 4 PASS). S2: khởi động không có `JWT_SECRET` → thông báo và exit 1; lịch sử git không có file `.env`/`marking.env`.
- **Chưa kiểm:** thanh toán bằng thẻ NCB thật trong T11 này (kết quả trả về được ký bằng helper test; Phúc đã trả thật hôm 14/12, xem mục của Phúc). Một lần đăng nhập lại rơi về `/` thay vì trang cũ, không tái hiện được. Link bài PO ở `BACKEND.md` §9 chưa có.

### 2026-12-14 — Rubric cập nhật, thay `tools/contract-check.mjs` bằng bản chính thức và chạy lại — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 (Docker).
- **Request:** Prompt 23 trong `brief.md`.
- **Changed:**
  - `25883bc` **chore(tools)** `tools/contract-check.mjs` = công cụ chính thức của môn. File thầy gửi là `.docx` đổi đuôi `.mjs`; trợ lý lấy chữ theo từng đoạn của `word/document.xml`, kiểm `node --check`, so từng chữ với bản PDF (chỉ khác các chỗ `<…>` PDF làm mất), đọc mã trước khi chạy: chỉ dùng `node:fs`, `node:path`, chỉ `fetch` tới `--base`.
  - CHANGELOG-NOI-BO mục 14/12 (tối), Prompt 23, mục này.
- **Lỗi trợ lý / điểm phải sửa:**
  1. Trước đó trợ lý đã báo "contract-check 0 FAIL" nhiều lần mà không kiểm `tools/contract-check.mjs` có phải bản chính thức không; lần này so với PDF mới thấy đó là bản nhóm tự viết (`86227f8`). Từ nay kiểm bằng bản chính thức.
  2. Trợ lý đọc PDF và kết luận không dựng lại được mã; người dùng cho biết file gốc là `.mjs` bị trình duyệt đổi đuôi. Mở ra thì thấy là file Word (zip `word/document.xml`), lấy được nguyên dòng.
  3. Lần chạy toàn bộ không seed lại báo 69 FAIL (`401` sau ví dụ logout của 01, trạng thái dồn qua file) — không phải lỗi server; cách chấm là seed lại trước từng file. Chỉ dùng lần chạy đó để đọc dòng kiểm kê endpoint.
- **Rejected:** không dán mã từ Word bằng tay (dễ đổi dấu nháy thành nháy cong). Không sửa contract/test/seed. `git diff -- server/test`: rỗng.
- **Checked:**
  - Rubric mới so từng chữ với bản cũ: chỉ đổi hạn nộp sang 22:00 23/12/2026.
  - Công cụ chính thức, seed + start lại trước mỗi file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, 0 FAIL, exit 0; `every endpoint in the table has an example (26/26)`.
  - `BACKEND.md` §5.1 R1–R8, S1, S3, S4 bằng công cụ chính thức `--strict-values`, mỗi nhóm trên seed mới: 0 FAIL.
- **Chưa kiểm:** máy này chạy Node 24.15 (máy chấm `node:22-slim`); R8 in xong 4/4 PASS rồi Node trên Windows thoát với lỗi libuv `UV_HANDLE_CLOSING` (exit 127), chưa thử trên Linux/Node 22.

### 2026-12-14 — Soạn prompt sửa giao diện thông báo đề xuất đã được thay — Minh

- **Tool:** ChatGPT Work Mode.
- **Request:** Chuẩn bị chỉ dẫn triển khai giao diện nhận biết đề xuất cũ bằng ngày và khung giờ, ghi vào brief.md và AI-LOG.md theo mẫu đã thống nhất.
- **Changed:** Thêm Prompt 24 — Minh vào brief.md trên nền dc3f155084e0fc87c15170844bfa2598d35ef907; dùng nội dung do trợ lý soạn, không chép câu nhắn của người dùng. Chỉ rõ mẫu thông báo, dùng date/shoot của chính đề xuất superseded, giữ proposalId cho key/request, xử lý thiếu dữ liệu và trình tự tài liệu → test đỏ → code xanh cho lần triển khai sau.
- **Rejected:** Không dùng lại số Prompt 21–23 đã có; không ghi chỉ dẫn tự soạn là yêu cầu nguyên văn, không đưa địa chỉ/phạm vi repo vào mục mới. Không sửa UI, backend, contract, schema, seed hoặc test trong tác vụ chuẩn bị tài liệu này; không nhận đã sửa lỗi hoặc đã chạy test đỏ/xanh.
- **Checked:** Đọc AGENTS.md, phần test/brief/nhật ký/lịch sử trong rubric tại commit đích, TN §2.2, dữ liệu proposal trong docs/api/03-chat.md và nhánh superseded của CustomerChatSection.jsx. Kiểm số thứ tự, tên Minh ở tiêu đề, khối Markdown, git diff --check và phạm vi chỉ gồm brief.md, AI-LOG.md; git diff -- server/test client/tests rỗng. Không chạy test/build vì chưa sửa code.
- **Trạng thái:** Hoàn thành bước chuẩn bị prompt; kết quả triển khai và bằng chứng đỏ/xanh được ghi ở mục sửa giao diện bên dưới.

### 2026-12-14 — Sửa giao diện thông báo đề xuất đã được thay — Minh

- **Tool:** ChatGPT Work Mode.
- **Request:** Triển khai Prompt 24 trên nền dc3f155084e0fc87c15170844bfa2598d35ef907; thông báo dùng ngày/khung giờ của từng đề xuất cũ, giữ định danh cho key/request và hành vi phản hồi.
- **Tài liệu trước:** Commit docs(pa4) chuẩn bị Prompt 24 có trước test/code. Không đổi endpoint/schema/response nên không sửa docs/api.
- **Changed ở bước test:** Chỉ thêm client/tests/pa4-superseded-notice.test.mjs; hai đề xuất cũ khác ngày cùng giờ và đề xuất mới khác lịch được tạo qua API thật. Test riêng kiểm superseded trả 409, latest pending đồng ý qua UI trả 200. Fixture đọc riêng chỉ lược bỏ dữ liệu date/shoot để kiểm fallback, không áp dụng vào luồng chính hoặc thay seed/schema.
- **Đỏ trước code:** Node 22.22.0/PostgreSQL 17.9, DB test riêng superseded_ui_test; `cd client && node --test --test-concurrency=1 tests/pa4-superseded-notice.test.mjs` → **1/3 pass, 2 fail**. Lỗi thật: notice vẫn là "Đề xuất proposal-linh (14:00–16:00)..." thay vì có ngày; fallback còn fixture-time. Test hành vi phản hồi pass. Setup proposal 200, list 200 và agree 200/409 đúng; không đỏ vì thiếu endpoint/kết nối. Chưa sửa production tại commit test này.
- **Rejected ở bước test:** Không đổi test/helper cũ, không mock HTTP/SQL cho luồng chính, không thêm dependency/backend/API/seed hoặc sửa contract để qua test.

- **Changed ở bước code:** Chỉ CustomerChatSection.jsx: thêm helper cục bộ ghép phần shoot/date của từng proposal superseded, dùng formatDate hiện có và câu chung khi thiếu cả hai. proposalId tiếp tục là React key và định danh request; không đưa ID vào thông báo. Không đổi helper chung, CSS/layout, backend hay API.
- **Xanh:** `cd client && npm run test:pa4` → **7/7 pass**, không skip/cancel/todo, khoảng 9,5 giây. Ba test mới pass: hai ngày cũ cùng giờ không nhầm với lịch mới; superseded không được đồng ý (409), pending được đồng ý qua UI (200); fixture thiếu date/shoot, null/chuỗi rỗng không lộ ID/undefined/Invalid Date và dùng fallback đúng. Bốn test DOM cũ về current và gói/headcount cũng pass.
- **Checked thêm:** server và client npm ci --ignore-scripts thành công, không thay lock/dependency. Client npm run lint exit 0, còn cảnh báo resultFor không dùng có sẵn tại tests/mock-mode-regression.mjs:827; npm run build thành công (62 modules). git diff --check sạch. git diff -- server/test client/tests rỗng sau sửa code; nội dung test mới đối chiếu với commit test đỏ không đổi.
- **Rejected ở bước code:** Không sửa/nới/bỏ assert hoặc helper test cũ, không xóa lịch sử, không fallback bằng proposalId, không dùng date/shoot của proposal đang hiệu lực. Không thêm dependency, schema, seed, contract hay sửa server để làm test xanh; không viết lại lịch sử, không thêm Co-authored-by, chưa push.
- **Giới hạn:** Test chạy bundle React trong DOM với HTTP/PostgreSQL thật; fixture đọc thiếu dữ liệu được tách riêng. Chưa kiểm browser/responsive/keyboard thực. Không chạy lại toàn bộ server/contract vì thay đổi production chỉ là câu hiển thị client. Không đưa client/dist vào patch; khi tích hợp cần build lại client.
- **Trạng thái triển khai:** Hoàn thành yêu cầu UI và kiểm tra được giao trên nền dc3f155. Trình tự commit: docs(pa4) `03bf568` → test(R2) đỏ `fef83f6` → commit fix(R2) chứa kết quả xanh này.

### 2026-12-14 — Sửa review trước T11: `PaymentResultPage`, bỏ mặc định `GS-1024` và khớp 404 ở `07-payments.md` — Phúc

- **Tool:** Antigravity IDE; Node.js `v22.17.1`, PostgreSQL 17 (`gradstudio-pg17`).
- **Request:** Prompt 25 trong `brief.md`.
- **Changed (theo thứ tự `docs(api)` → `fix(client)` → `docs(pa4)`):**
  - `b9d61ef` **docs(api)** `docs/api/07-payments.md`: sửa ví dụ `404 Not Found` của `POST /api/bookings/GS-9999/deposit/payment` từ `"Không tìm thấy tài nguyên."` sang `"Không tìm thấy booking."` khớp `server/src/payments/service.js`, bổ sung dòng ghi nhận trong `## Changes`.
  - `39e8cf8` **fix(client)**:
    - `client/src/pages/PaymentResultPage.jsx`: chuẩn hóa `remainingAmount` và chỉ hiển thị đoạn `· Còn lại: ...` khi `remainingAmount > 0` và chưa `Đã thanh toán đủ` (ẩn dòng còn lại khi đã trả đủ 70%); đổi nút dự phòng khi thiếu `bookingId` sang `/bookings`.
    - `client/src/pages/BookingPage.jsx`: bỏ `DEFAULT_BOOKING_ID = 'GS-1024'`, bỏ nhánh hiển thị cứng `GS-1024` trên timeline và lịch tuần giả `24/10`; khi thiếu `:id` hiển thị `EmptyState` dẫn về `/bookings`; thêm liên kết tới `/bookings` ở thanh điều hướng cuối trang.
    - `client/src/components/BookingPhotoGallery.jsx`: bỏ prop mặc định `bookingId = 'GS-1024'`, `maxEditedPhotos = 30`, `remainingAmount = 1260000` (đổi sang `''` / `0`), kiểm tra `bookingId` trước khi gọi API.
- **Rejected:** `git diff -- server/test` và `git diff -- server/src` đều rỗng. Không sửa `App.jsx` hay file của Minh/Tuấn.
- **Checked:**
  - `client`: `cd client; npm run lint` (`oxlint`) → thoát `0`, `Found 1 warning and 0 errors.` (`46 files`, `123ms`, chỉ còn 1 warning `resultFor` có sẵn ở `tests/mock-mode-regression.mjs`); `npm run build` → `62 modules transformed`, `309ms`.
  - `node tools/contract-check.mjs --only 07-payments.md --strict-values` (công cụ chính thức, trên DB dev mới `npm run seed`): **19/19 PASS, 0 FAIL**, thoát `0` (khớp luôn ví dụ `404` mới `"Không tìm thấy booking."`).
  - `git diff -- server/test`: rỗng; `git diff --check`: sạch.
- **Chưa kiểm:** Chưa mở lại trình duyệt xem giao diện `/bookings/:id` và `/thanh-toan/ket-qua` sau sửa (sẽ được Tuấn kiểm trọn luồng ở lượt T11 chính thức trên `client/dist`).

### 2026-12-15 — Kiểm phần sửa của Phúc và Minh, bản nháp tự đánh giá — Tuấn

- **Tool:** Claude Code (desktop), model Claude Opus 5.5; PostgreSQL 17 (Docker); trình duyệt trong app.
- **Request:** Prompt 26 trong `brief.md`.
- **Changed:**
  - `SELF_ASSESSMENT_REPORT.md`: bảng 10 tiêu chí với điểm đề xuất (tổng 90) và minh chứng (file, tên test, check trong `BACKEND.md`, commit), mục "Những gì chưa làm được".
  - `docs/pa4/PhanCongPA4.md`: hạn mới 23/12/2026, ghi chú lịch N6–N7 cũ cần chốt lại.
  - CHANGELOG-NOI-BO 15/12, Prompt 26, mục này.
- **Lỗi trợ lý / điểm phải sửa:**
  1. Bản nháp bảng tự chấm ghi `AUTH-roles.test.js` chứng minh "`role` trong body → `400`"; đối chiếu tên test thật thì việc đó nằm ở `AUTH-jwt` (login) và `ADMIN-accounts-settings` (tạo Admin). Đã sửa minh chứng theo tên test.
  2. Khi rà minh chứng tiêu chí 7, trợ lý đối chiếu commit thêm từng file test (`git log --diff-filter=A`) thay vì chấm theo trí nhớ: thấy `R1-scheduling`, `R7-booking-changes`, `R2-conversations-bookings`, `R2-request-revision` vào cùng commit với code (`e611471`, đã có trong mục kiểm tra của Minh 13/12) nên hạ điểm tiêu chí 7 và 10.
- **Rejected:** không sửa client của Phúc/Minh dù thấy thẻ đề xuất in ngày dạng ISO (ghi CHANGELOG). Không viết lại lịch sử để tách `e611471`. `git diff -- server/test`: rỗng.
- **Checked:**
  - Diff `1fdee65..HEAD`: không đụng `server/`; Phúc `docs(api)` trước `fix(client)`; Minh `test` trước `fix`.
  - Server `npm ci --ignore-scripts`, `npm test` 111/111 (≈132 s) trên `gradstudio_test`.
  - Client `npm ci --ignore-scripts`, lint 0 lỗi (1 cảnh báo cũ), build 62 modules, `npm run test:pa4` 7/7.
  - Contract-check chính thức, seed + start lại trước từng file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, 0 FAIL.
  - Trình duyệt (bản build 4173 + API 3001, trạng thái tạo qua API): kết quả 70% `GS-1001` hiện "Đã đặt lịch · Đã thanh toán đủ", không còn "Còn lại:" trống; linh thấy "Đề xuất chụp 14:00–16:00 ngày Thứ Bảy, 24/10/2026 đã được thay bằng đề xuất mới.".
- **Chưa kiểm:** kết quả 70% trong lần xem này dùng kết quả ký bằng `server/test/helpers/vnpay.js`, không phải thẻ thật. Chưa chạy trên Node 22 (máy đang Node 24.15).

### 2026-12-15 — T11 chính thức: chạy tay G1–G11 với VNPay sandbox (thẻ NCB) — Tuấn

- **Tool:** none cho phần chạy (Tuấn tự bấm trên trình duyệt, tự nhập thẻ thử NCB). Kịch bản do Claude Code (Opus 5.5) soạn, Prompt 27 trong `brief.md`.
- **Request:** chạy trọn luồng trên `client/dist` (cổng 4173) + API thật như người chấm, trả bằng cổng VNPay sandbox thật.
- **Checked (Tuấn xác nhận):** G1–G11 theo kịch bản đều đạt; G7 cọc 540.000đ và G9 70% 1.260.000đ trả thật bằng thẻ NCB trên trang VNPay sandbox, quay về `/thanh-toan/ket-qua` thành công; tải ảnh lên được.
- **Hai chỗ người chạy vấp, không phải lỗi:**
  1. Gõ giờ make-up `9:00–10:00` → "Nhập HH:MM–HH:MM hợp lệ." dưới ô và "Dữ liệu không hợp lệ." (contract yêu cầu `HH:MM` hai chữ số; gõ `09:00–10:00` là đúng).
  2. Tạo booking với "Gói Tốt nghiệp Nhóm" (180 phút, không make-up) cho đề xuất 13:00–14:00 / 14:00–16:00 → server từ chối "Lịch không hợp lệ."; chọn "Gói Tốt nghiệp Premium" (120 phút, có make-up, 1.800.000đ) thì tạo được.
- **Rejected:** trợ lý đề xuất hiện lý do theo từng ô (`fields`) của server trong `SchedulePanel.jsx`/`BookingManager.jsx` (của Minh) thay cho câu chung; nhóm quyết định **không sửa** vì dòng lỗi dưới ô đã đủ rõ. Không có thay đổi code; `git diff -- server/test` rỗng.
- **Chưa kiểm / giới hạn:** Tuấn chạy `npm run seed` ngay sau đó nên không còn mã giao dịch `pay…` và trạng thái cuối của GS-1024 trong DB để dẫn chứng; không chụp ảnh. Đổi `JWT_SECRET`: Tuấn xác nhận đã làm và đạt (trang về `/login` kèm thông báo). Khởi động lại: Tuấn chạy lại `npm start` nhưng **có seed lại** trước đó, nên lần này **không** chứng minh được dữ liệu còn sau khi khởi động lại không seed; bằng chứng cho bước đó chỉ có ở lần chạy thử 14/12 (mục AI-LOG 14/12).

### 2026-12-15 — Link PO, bản sạch trên Node 22, build lại `client/dist` — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; Docker image `node:22-slim` (giống máy chấm), PostgreSQL 17 (Docker).
- **Request:** Prompt 28 trong `brief.md`.
- **Changed:**
  - `BACKEND.md` §9: 23 dòng "_link to add_" → link bài PO trong nhóm môn học (bỏ tham số theo dõi `?rdid=…` của Facebook) — commit `190dc47`.
  - `SELF_ASSESSMENT_REPORT.md`: ghi kết quả bản sạch; Prompt 28, mục này, CHANGELOG.
  - `client/dist` build lại từ `main` (62 modules); thư mục này bị `.gitignore` nên không vào commit, chép tay vào zip.
- **Checked (bản sạch = `git clone` repo ở `190dc47`, `server/.env` chép từ máy, chạy trong `node:22-slim` v22.24.0, npm 10.9.9):**
  - `npm ci --ignore-scripts` exit 0.
  - `npm test` trên `gradstudio_test`: 111/111, 35 giây.
  - `npm run seed` OK; contract-check chính thức `--only` từng file, seed + khởi động server mới trước mỗi file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, 0 FAIL.
- **Lỗi trợ lý / chạy lại:**
  1. Lần 1 gắn thư mục Windows vào container và nối DB qua `host.docker.internal`: Node đọc `node_modules` qua lớp chia sẻ thư mục rất chậm (test đầu 26–41 s, cả bộ 14 phút), nên test `S2 the server starts with JWT_SECRET…` hết 20 s chờ và đỏ (110/111); contract-check chạy thiếu `--repo` nên báo "docs/api/ not found". Không phải lỗi code: chép bản sạch vào ổ riêng của container thì 111/111 trong 35 s. **Không sửa test** để nới thời gian chờ.
  2. Lần 2 script dừng `npm start` bằng `kill` chỉ tắt `npm`, tiến trình node còn chạy nên từ file 02 server mới báo `EADDRINUSE` và các file dùng lại server cũ (DB vẫn seed lại). Đã chạy lại phần contract-check, khởi động `node src/server.js` trực tiếp cho từng file, log mỗi lần đều "listening on port 3001".
- **Rejected:** không sửa code, test, contract hay seed. `git diff -- server/test`: rỗng.
- **Chưa kiểm:** client chưa chạy trên Node 22 (build bằng Node 24.15 trên máy; `client/dist` là file tĩnh). Chưa thử đúng lệnh `docker` của máy chấm (không có trong tài liệu).

### 2026-12-15 — Đối chiếu rubric/tool tải về, chấm lại tự đánh giá theo template — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; `pdftotext`, Python `difflib`.
- **Request:** Prompt 29 trong `brief.md`.
- **Checked:**
  - Rubric tải về 15/12 so với `docs/pa4/PA4-rubric-express-back-end.pdf`: khác byte nhưng chữ giống hệt từng từ.
  - `contract-check.pdf` tải về là mã nguồn của tool in ra PDF: so theo token với `tools/contract-check.mjs` có 33 chỗ khác, tất cả do PDF hiển thị sai (`—` → `--`, `…` → `...`, mất `→` và `<file.md>`/`<name>`); không có khác biệt về code.
  - Mọi hash commit, tên test và file dẫn trong `SELF_ASSESSMENT_REPORT.md` đều có trong repo (`git cat-file -e`, `grep` tên test).
- **Changed:**
  - `SELF_ASSESSMENT_REPORT.md` viết lại theo template của môn (Submitted by, Total I claim, bảng Criterion/Max/I claim/Evidence, What I did not manage, What I would do differently), bằng tiếng Anh như rubric: **89/100**, sau đó nhóm nâng tiêu chí 7 lên 8 và tiêu chí 10 lên 4 (chỉ `e611471` sai thứ tự, các lần sau của Minh đều test đỏ trước) → **91/100**. So với bản nháp 90: tiêu chí 9 hạ 9 → 8 (mục kiểm tra của Minh 13/12 cho thấy các mục cũ về `e611471` ghi thứ tự đỏ/xanh mà lịch sử không có).
  - `brief.md`: bỏ khối "Phạm vi trợ lý tự rút ra" ở Prompt 26 vì rubric yêu cầu brief là đúng những gì đã gửi, không phải tóm tắt viết sau; thêm Prompt 29.
- **Rejected:** không xóa các mục PA#2/PA#3 trong `AI-LOG.md` — rubric ghi rõ "add a `## PA#4` heading and log under it; keep the earlier entries above". `brief.md` đã chỉ có PA#4 (brief PA#3 nằm trong lịch sử, `4669479` trở về trước). Không sửa code, test, contract, seed; `git diff -- server/test` rỗng.
- **Chưa kiểm:** điểm là ước lượng của nhóm; cả nhóm đọc lại trước khi đặt tên zip `23120184-23120330-24120090_91.zip`.

### 2026-12-15 — Tạo thư mục nộp bài và zip thử — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; `robocopy`, `tar.exe`, Docker `node:22-slim`.
- **Request:** Prompt 30 trong `brief.md`.
- **Changed (ngoài repo):** `D:\nop-bai-PA4\` gồm `23120184-23120330-24120090_91.zip` (repo ở `81c09e8`, có `.git` và `client/dist` build lại), `marking.env` để đính kèm riêng, và bản chép để xem. Trong repo chỉ thêm Prompt 30 và mục này.
- **Lỗi trợ lý:** lệnh chép `robocopy /XD node_modules uploads .claude` bỏ theo **tên**, nên bỏ luôn thư mục code `server/src/uploads/` chứ không chỉ ảnh ở `uploads/` gốc. Bắt được vì `git status` trong bản chép báo ` D server/src/uploads/repo.js`, ` D server/src/uploads/routes.js`; đã chép bù trước khi nén, `git status` sạch. Lần nén sau phải bỏ `uploads` bằng đường dẫn đầy đủ (`/XD D:\gradstudio-pa2-repo\uploads`).
- **Checked:**
  - Danh sách file trong zip: có `.git/HEAD`, `client/dist/index.html`, `server/src/uploads/routes.js`, `server/package-lock.json`, `SELF_ASSESSMENT_REPORT.md`, `server/.env.example`; không có `node_modules/`, `.env`, `marking.env`, `uploads/` gốc, `.claude/`. `marking.env` chỉ có `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL` (không in giá trị).
  - Giải nén zip ra chỗ khác: `git fsck` không lỗi (chỉ có object treo), `git status` sạch.
  - Chạy như máy chấm trong `node:22-slim` v22.24.0: chép `.env.example` → `.env`, `JWT_SECRET` ngẫu nhiên, nối `marking.env`; `npm ci --ignore-scripts` OK, `npm test` 111/111, contract-check chính thức 7 file (seed + khởi động lại server mỗi file) 0 FAIL.
- **Rejected:** không đưa `server/.env`, `marking.env` hay ảnh upload vào zip. Không sửa code, test, contract, seed; `git diff -- server/test` rỗng.
- **Chưa kiểm / còn lại:** zip ở `D:\nop-bai-PA4` dừng ở `81c09e8`, chưa có mục log này; Tuấn tự nén lại lần cuối trước khi nộp.

## PA#5

### 2026-12-15 — Dựng khung PA#5: rubric, `HARNESS.md`, `checks/`, kế hoạch, cập nhật `AGENTS.md` — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; `pdftotext`.
- **Request:** Prompt 1 trong `docs/pa5/brief.md`.
- **Changed:**
  - `f7980b6`: `docs/pa5/PA5-rubric-harness-and-ai-dossier.pdf` — bản cập nhật (hạn 30/12). Hai bản trong Downloads khác nhau ở hạn nộp và câu về PA#6; chọn bản có "(1)" vì chữ là bản mới.
  - `31beb8b`: `HARNESS.md` (7 mục theo rubric, điền sẵn những gì lịch sử đã có: 10 commit của `AGENTS.md`, các gate hiện có và commit thêm chúng, 7 sự cố ứng viên từ AI-LOG kèm commit đã kiểm tồn tại), `checks/README.md`, `docs/pa5/PhanCongPA5.md` (rubric tóm tắt, hiện trạng, phân công, mốc), `docs/pa5/SELF_ASSESSMENT_REPORT.md` (khung).
  - `8d5ae66`: `AGENTS.md` — nguồn PA#5; ba dòng NEVER (không sửa mục AI-LOG đã nộp, không làm yếu gate khi không ghi lý do, không gộp thay đổi harness vào commit tính năng); `HARNESS.md`, `checks/`, `.github/workflows/` vào danh sách file gốc. Commit riêng, lý do trong message, dòng timeline trong `HARNESS.md` §4.
  - `docs/pa5/brief.md`: prompt PA#5 ghi ở đây để `brief.md` gốc vẫn chỉ là brief PA#4.
- **Checked:** mọi hash nêu trong `HARNESS.md` mở được (`git cat-file -e`); repo hiện **không có** CI, formatter, linter cho server, hook — ghi vào `PhanCongPA5.md` §2 làm việc gấp.
- **Rejected:**
  - Không dời `SELF_ASSESSMENT_REPORT.md`, `brief.md`, `BACKEND.md` của PA#4 sang `docs/pa4/` lúc này: PA#4 còn nộp đến 23/12 và zip PA#4 cần chúng ở gốc.
  - Không dựng CI, formatter, linter trong lượt này: mỗi gate là phần việc (và commit) của người được giao.
  - Không sửa chữ các mục AI-LOG PA#2–PA#4: rubric PA#5 so với các zip đã nộp.
  - Không đề xuất tạo lần CI đỏ giả; lần đỏ phải là lỗi thật.
- **Chưa kiểm:** cột "dòng nào, vì sao" của 9 commit `AGENTS.md` cũ và các sự cố ứng viên chưa đối chiếu diff; để người phụ trách điền.

### 2026-12-15 — Dời hồ sơ PA#4 khỏi thư mục gốc — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5.
- **Request:** Prompt 2 trong `docs/pa5/brief.md`.
- **Changed:**
  - `4c5a99b`: `git mv` `SELF_ASSESSMENT_REPORT.md` (PA#4) → `docs/pa4/SELF_ASSESSMENT_REPORT.md`, `brief.md` → `docs/pa4/brief.md`, khung tự đánh giá PA#5 `docs/pa5/` → gốc; ghi `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` §7; sửa link trong `README.md`, `docs/pa5/PhanCongPA5.md`, `docs/pa5/brief.md`.
  - `9565be8`: `AGENTS.md` bước 5 (prompt vào `docs/pa5/brief.md`, log dưới `## PA#5`) và dòng file gốc; dòng timeline `38b3968`.
  - Tag cục bộ `pa4-submitted` ở `39c7a80` (commit đã nén zip PA#4) để nén lại PA#4 nếu cần; chưa push tag.
- **Rejected:** không dời `BACKEND.md`: `tools/contract-check.mjs` đọc bảng "Demo accounts" ở `BACKEND.md` tại gốc repo, dời đi thì gate contract-check hỏng. Không sửa nội dung hai file PA#4 đã dời (bản đã nộp) và không sửa các mục AI-LOG PA#4 còn ghi "Prompt N trong `brief.md`".
- **Checked:** `git log --follow -- docs/pa4/brief.md` còn đủ 49 commit; contract-check chính thức sau khi dời: 01-auth 23 PASS, 04-bookings 7 PASS, 0 FAIL. `git diff -- server/test` rỗng.

### 2026-12-15 — CI, `HARNESS.md` §2–§4, lệnh gate và luật mới trong `AGENTS.md` — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; Docker (`node:22-slim`, `postgres:17`).
- **Request:** Prompt 3 trong `docs/pa5/brief.md` (phần của Tuấn trong `docs/pa5/PhanCongPA5.md` §3; phần chốt cuối — tag `final`, `checks/gates-final.txt`, `checks/ci-runs.png`, zip — để 28–29/12).
- **Changed:**
  - `ba2cc1e` `ci:` `.github/workflows/ci.yml` — job `server` (`npm ci --ignore-scripts`, `npm test`) và job `client` (`npm ci --ignore-scripts` cho server và client, `npm run lint`, `npm run build`, `npm run test:pa4`), Node 22, service `postgres:17`, mỗi push và pull request. Không có bí mật: mật khẩu DB chỉ dùng trong container của job; test tự tạo `JWT_SECRET` và giá trị VNPay thử.
  - `4c9ff6c` `AGENTS.md`: lệnh gate của client; "thêm gate thì sửa cả `AGENTS.md`, `HARNESS.md` §3, `ci.yml`".
  - `180e31b` `AGENTS.md`: không loại trừ đường dẫn chỉ theo tên khi tên đó cũng là thư mục code — từ sự cố B (`2935e20`, 10/12) lặp lại hôm nay với `robocopy`.
  - `HARNESS.md` §2 (mỗi gate: lệnh, nơi chạy, commit thêm, lần đỏ), §3 (cách chạy từ bản clone mới), §4 (14 dòng timeline đọc từ `git log --follow -p -- AGENTS.md`), dòng luật của sự cố B ở §5.
- **Lỗi trợ lý / điểm phải sửa:** lần đầu liệt kê lịch sử rules file bằng `git log -- AGENTS.md` (không `--follow`) thì thiếu `44d248b` và `5f36e04` (git rút gọn lịch sử); với `--follow` thì một số diff lại thuộc bản PA#2/PA#3 khác. Đối chiếu từng commit bằng `git show <hash> -- AGENTS.md` trước khi ghi timeline.
- **Checked:**
  - Chạy đúng các bước của `ci.yml` trên bản `git clone` mới, trong `node:22-slim` + `postgres:17` trống riêng: server `npm test` 111/111; client lint exit 0 (1 cảnh báo cũ `resultFor`), build OK, `test:pa4` 7/7. **Chưa chạy trên GitHub** (cần push).
  - Mọi commit nêu trong `HARNESS.md` §2–§5 mở được (`git cat-file -e`).
- **Rejected:** không tạo lần CI đỏ giả để có ảnh; không đặt formatter, server linter (phần của Phúc, Minh); không đoán lý do của các commit `AGENTS.md` PA#2 — để `TODO(Tuấn): confirm`. `git diff -- server/test` rỗng.

### 2026-12-15 — CI chạy lần đầu trên GitHub; lý do các dòng timeline cũ — Tuấn

- **Tool:** Claude Code (desktop), Claude Opus 5.5; `gh`.
- **Request:** Prompt 4 trong `docs/pa5/brief.md`.
- **Checked:** Tuấn push `0f4e692..7797bf6`; workflow `gates` chạy lần đầu, run `49537218822`: job `server` xanh (46 s), job `client` xanh (34 s). Cảnh báo: `actions/checkout@v4`, `setup-node@v4` dùng Node 20 đã cũ; cảnh báo lint `resultFor` có từ PA#3.
- **Changed:** `HARNESS.md` §4 — năm dòng PA#2/PA#3 thay "TODO(Tuấn): confirm" bằng điều lịch sử cho thấy: `e1ca74d` và `31c856a` dẫn mục AI-LOG cùng ngày có nhắc `AGENTS.md`; `44d248b`, `5f36e04` ghi "reason not recorded"; `e5a395d` dẫn mục audit PA#3 tạo rules file.
- **Lỗi trợ lý:** lượt trước trợ lý ghi dòng "không tắt lint rule" của `e5a395d` là do lần lint đỏ `useSlot` của Minh — đó là suy đoán, AI-LOG không nói vậy. Đã gỡ. Tiêu chí 1 vẫn có ≥ 2 dòng truy được (`180e31b` ← sự cố B, `86227f8` ← mục AI-LOG 24/11).
- **Rejected:** không bịa lý do cho các commit Tuấn không còn nhớ. `git diff -- server/test` rỗng.


### 2026-12-15 — Khảo sát và chốt phạm vi PA#5 — Minh

- **Tool:** ChatGPT Work Mode; Git, pdftotext, Oxlint.
- **Request:** Prompt 5 trong docs/pa5/brief.md; tiếp tục phần của Minh trên HEAD mới nhất sau khi người dùng duyệt kế hoạch và yêu cầu tạo patch, không tạo commit/push.
- **Changed:** Bổ sung các yêu cầu đã duyệt thành Prompt 5–8 trong brief PA#5, dùng nhãn Yêu cầu nguyên văn; bỏ các ghi chú duyệt bản thảo khỏi phần mới. Làm trên nền 16e93716e511295917d1c79870b0ce0ad033e244, giữ nguyên toàn bộ nội dung cũ của brief và AI-LOG.
- **Checked:** Đọc AGENTS.md, rubric/PhanCongPA5, HARNESS, checks, workflow và lịch sử. CI đã có hai job server/client, nên chỉ thêm gate server lint vào job hiện có. Ba cảnh báo ban đầu nằm trong errorHandler.js của Tuấn và jobs/service.js của Phúc; chỉ thực hiện các đổi tên tham số cơ học đúng phạm vi đã nêu khi duyệt.
- **Rejected:** Không dựng lại CI, làm formatter/hook hoặc phần nộp cuối của thành viên khác. Không sửa nội dung PA#2–PA#4, không bổ sung nguồn gốc/câu nói nguyên văn giả cho lời nhắn cũ, không nhận việc chuẩn bị trước đây là kết quả triển khai.

### 2026-12-15 — Thêm linter server và xử lý cảnh báo — Minh

- **Tool:** ChatGPT Work Mode; Oxlint 1.94.0; Node 22.22.0, PostgreSQL 17.9.
- **Request:** Prompt 6 trong docs/pa5/brief.md.
- **Changed:** Thêm devDependency oxlint 1.94.0 và lockfile tương ứng; server/.oxlintrc.json dùng Node globals; npm run lint = oxlint --deny-warnings src test. Đổi next → _next trong errorHandler, db/bookingId → _db/_bookingId trong lockForBooking. Giữ nguyên thân hàm, error handler đủ bốn tham số và helper jobs đủ hai tham số; không đổi hành vi hoặc chữ ký gọi từ module khác.
- **Checked:** Kiểm npm metadata và lock entries mới không có install script; các dependency cũ giữ nguyên. Chạy linter mới trước sửa source: exit 1 với ba cảnh báo unused-vars có thật. Sau đổi tên: cùng lệnh exit 0. Bản clone mới cài npm ci --ignore-scripts thành công, lint pass và server npm test 111/111 pass; output ở checks/minh-pa5. Không dùng lỗi cố tình chèn để làm bằng chứng đỏ.
- **Rejected:** Không tắt luật, thêm eslint-disable, thay argsIgnorePattern, bỏ thư mục khỏi gate hoặc sửa/nới test. Tên tham số bắt đầu bằng _ dùng quy ước mặc định của linter cho tham số cần giữ trong API nhưng không dùng, không phải cấu hình bỏ qua lỗi. Không đổi schema, seed, contract, client source hoặc nghiệp vụ jobs.

### 2026-12-15 — Tích hợp gate server vào CI và tài liệu — Minh

- **Tool:** ChatGPT Work Mode; PyYAML, Git, npm.
- **Request:** Prompt 7 trong docs/pa5/brief.md.
- **Changed:** ci.yml thêm npm run lint sau cài server và trước npm test; AGENTS.md và HARNESS §2–4 cùng ghi đúng lệnh. Dòng gate/timeline mới ghi là thay đổi chưa commit, không bịa hash. Hướng dẫn chạy gate dùng subshell để chạy liên tiếp từ gốc mà không kẹt ở thư mục của lệnh trước. Thêm checks/minh-pa5 để lưu bằng chứng local, không thay checks/gates-final.txt hay ci-runs.png của bước final.
- **Checked:** Parse YAML và so với nền: giữ triggers push/pull_request, Node 22, PostgreSQL service và toàn bộ job client; server chạy install → lint → test, không có continue-on-error hoặc if bỏ qua gate. Clone trực tiếp từ nguồn chính vào thư mục mới, checkout nền rồi áp dụng patch; chạy đủ năm gate: server lint exit 0, test 111/111; client lint exit 0 (một warning resultFor cũ), build thành công, test:pa4 7/7. Cả hai npm ci --ignore-scripts thành công. Đây là bản clone của nền cộng patch, không phải commit chứa các thay đổi mới; log ở checks/minh-pa5/local-gates.txt.
- **Lỗi trong quá trình kiểm tra:** Lần clone đầu từ checkout local cũ không có object của commit nền, nên checkout/gate chưa chạy được. Không tính lần thiết lập hỏng đó là pass; tạo lại clone từ nguồn chính rồi mới áp dụng patch và chạy toàn bộ. Một lần sửa AGENTS bằng apply_patch dùng dòng ngữ cảnh không đầy đủ bị từ chối trước khi ghi; kiểm diff xác nhận không sửa dở rồi áp dụng lại đúng dòng.
- **Rejected:** Không thêm formatter, sửa gate client, giả run CI đỏ/xanh hay đẩy code để lấy ảnh. Không đổi test, rule hoặc exit policy để xanh. Theo chỉ định không có commit/push/tag mới, nên không nhận đã đáp ứng lịch sử tách riêng hoặc đã có run Actions cho server linter mới; không dùng run CI cũ để thay bằng chứng này.

### 2026-12-15 — Kiểm chứng sự cố và hoàn thiện self-review — Minh

- **Tool:** ChatGPT Work Mode; Git; node:test + HTTP/PostgreSQL thật cho kiểm lại F.
- **Request:** Prompt 8 trong docs/pa5/brief.md.
- **Changed:** Hoàn thiện các dòng A, D, F, H của Minh trong HARNESS §5, thêm A2 là sự cố ARIA riêng có diff sửa rõ. Bổ sung dòng trách nhiệm PA#5 của Minh ở §1 và đóng góp cá nhân ở §7; giữ nguyên phần sự cố/human gates của Tuấn, Phúc.
- **Checked:** Mở và kiểm quan hệ tổ tiên của mọi hash dẫn thêm. A: 54872a2 có snapshot sau sửa nhưng cha chỉ là placeholder, không có diff gỡ ba lỗi; ghi giới hạn. A2: e3bad4c gỡ aria-label khỏi paragraph của booking.html, có minh chứng cũ; không nhận vừa chạy lại Nu Checker. D: e611471 đưa test R2-request-revision và code vào cùng commit; không kể có commit đỏ riêng. H: a2c37ba đã có fillProposal; f12bfb0 ghi lỗi useSlot/rules-of-hooks trong AI-LOG, không có trạng thái useSlot đã commit hay raw log đỏ cũ; không nhận là CI lỗi hoặc tự gán lý do thêm luật.
- **Checked — F:** Dùng worktree tách biệt tại 1684d7f và 08f9f23, DB test riêng, giữ nguyên test concurrency và runtime dependency entries. Chạy kiểm lại ngày 15/12: test tại 1684d7f đỏ 0/1, HTTP 500/PostgreSQL 40P01; tại 08f9f23 xanh 1/1. Diff test giữa hai commit rỗng. Lưu output và exit code ở checks/minh-pa5/f-history-red.txt, f-history-green.txt; đây là chạy kiểm lại hôm nay, không tạo bằng chứng giả cho ngày cũ.
- **Rejected:** Không viết lại lịch sử/nhật ký đã nộp, bịa hash, raw output, trạng thái lỗi hoặc nguyên nhân đổi luật. Không tự sửa phần TODO của thành viên khác, ghi quyết định thay cả nhóm, chấm điểm hoặc tạo tag final. Không sửa test/helper, app.js, seed hoặc contract.
- **Giới hạn và bàn giao:** Patch hoàn thành phần linter/tích hợp local và hồ sơ của Minh trong phạm vi duyệt. Các giới hạn chứng cứ lịch sử được giữ rõ trong HARNESS; CI mới chưa chạy vì không push. Formatter, minh chứng final và các mục chung còn thuộc người được phân công. Bằng chứng local chuẩn hóa khoảng trắng cuối dòng, giữ nguyên thông báo/exit code. Kiểm git diff --check, diff test rỗng và giữ nguyên toàn bộ nhật ký nền; không tạo commit mới. Bản giao là git diff để dùng với git apply, không phải chuỗi git am.

### 2026-12-15 — Chuyển bản bàn giao PA#5 sang git am — Minh

- **Tool:** ChatGPT Work Mode; Git.
- **Request:** Prompt 9 trong docs/pa5/brief.md. Chỉ đạo mới cho phép tạo commit phục vụ git am, thay cho chỉ đạo không tạo commit ở lượt bàn giao git apply trước; không push.
- **Changed:** Chuẩn bị tám commit riêng: brief; cấu hình gate server; sửa ba tên tham số; workflow; AGENTS.md; bằng chứng local; HARNESS.md; AI-LOG.md. Tác giả/committer dùng Đặng Hồng Minh <danghongminh1603@gmail.com>, không có Co-authored-by. Không amend/rebase/reset hoặc sửa ngày/tác giả của commit đã tồn tại.
- **Checked:** Commit chỉ thêm gate còn nguyên code nền và chạy lint exit 1 với ba cảnh báo thật; tree sau sửa chạy cùng lệnh exit 0. Source, lockfile, config và workflow giữ nguyên nội dung đã kiểm bằng clone mới ở lượt trước: server 111/111, client DOM 7/7, lint/build pass. Không nhận các số liệu cũ là một lần chạy toàn bộ mới.
- **Ghi nhận thời điểm:** Tám commit này được tạo lúc chuẩn bị bản bàn giao hiện tại, sau khi code và kết quả local đã có trong working tree. Việc tách bàn giao không phục hồi bằng chứng commit đúng thời điểm phát triển còn thiếu và không tự bảo đảm điểm lịch sử của rubric. Bốn mục Minh ở trên mô tả lượt git apply trước; chỉ đạo và cách giao mới được ghi ở mục này, không sửa lời kể cũ thành một lịch sử khác.
- **Rejected:** Không sửa production/test hoặc làm yếu gate chỉ để đổi định dạng patch; không tạo run CI, ảnh, tag final hay push. Các commit lịch sử gốc được giữ nguyên. HARNESS dùng biểu thức tra commit theo message cho các commit bàn giao mới, vì hash sau git am có thể khác; không điền một hash không tồn tại trên máy nhận.
- **Bàn giao:** File mail patch được kiểm bằng git am trên nền sạch và so tree với bản đã kiểm thử; chỉ dùng git am khi bắt đầu từ nền đã nêu. Nhật ký có commit riêng, không gộp với thay đổi code/gate/rules.
