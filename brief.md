# Brief — GradStudio PA#3

Tài liệu này chỉ lưu prompt và đầu vào thuộc cột mốc PA#3 theo thứ tự thời gian. Các nhắc đến PA#2 bên dưới chỉ còn khi prompt PA#3 nói rõ việc kế thừa giao diện hoặc dữ liệu làm nền.

## Prompt 1 — PROMPT ĐIỀU CHỈNH CÔNG VIỆC TUẤN NGÀY 1–2 THEO THỐNG NHẤT KỸ THUẬT PA#3 (24/11/2026)

### Yêu cầu thực tế

> Hieen tại đã thống nhất tui cần bạn điều chỉnh lại những việc của Tuấn ngày 1 và ngày 2 để khớp với file thống nhất kỹ thuật đồng thời chỉnh lại đồng bộ với file phân công pa3.md nhớ làm việc theo đúng quy tắc **NGUYÊN TẮC SỐNG CÒN ĐỂ ĐẠT ĐIỂM TỐI ĐA (TIÊU CHÍ 5: 15 ĐIỂM & TIÊU CHÍ 9: 5 ĐIỂM)**
>
> * **Contract-first (Hợp đồng trước, Code sau):** Bắt buộc hoàn thiện và `git commit` toàn bộ hợp đồng API trong thư mục `docs/api/` trước. Tiếp theo, xây dựng và commit `mock/server.mjs` + `mock/data/`. Sau cùng mới tiến hành viết code React để kết nối API.
> * **Kiểm thử tự động bằng `contract-check.mjs`:** Tất cả ví dụ cấu trúc dữ liệu trong `docs/api/*.md` khi chạy kiểm thử qua công cụ `node tools/contract-check.mjs` trên mock server phải đạt kết quả tuyệt đối **100% PASS (0 FAIL)**.
> * **Lịch sử Git minh bạch & Chuẩn xác:** Cấu hình đúng `git config user.name` và `git config user.email` cá nhân trước khi thực thi. Các commit phải được tách bạch rõ ràng theo đúng tiến độ từng bước từ G1 đến G11. Nghiêm cấm hành vi gộp (`squash`) hoặc `rebase` làm sai lệch mốc thời gian commit thực tế.

Nguồn quyết định kỹ thuật được đối chiếu: `docs/pa3/ThongNhatKyThuatPA3.md`. Không chỉnh sửa file thống nhất kỹ thuật trong task này.

---

## Prompt 2 — PROMPT CHỈNH RESPONSE API NHẬN ẢNH (24/11/2026)

> Còn một khác biệt nhỏ về response: endpoint nhận ảnh hiện trả `{ booking, conversationStatus }`, trong khi `thống nhất kỹ thuật` mô tả trả về booking đã cập nhật. Về điều kiện nghiệp vụ thì khớp, nhưng nếu cần khớp cả response shape thật chặt thì phần này nên chỉnh thêm. này phải chỉnh sao

---

## Prompt 3 — PROMPT TRIỂN KHAI PHẦN CỦA TUẤN NGÀY 3 PA#3 (26/11/2026)

Yêu cầu nguyên văn:

> làm dùm tôi phần của Tuấn vào ngày 3

---

## Prompt 4 — PROMPT TÁI SỬ DỤNG GIAO DIỆN PA#2 CHO PA#3 (26/11/2026)

Yêu cầu thực tế, theo thứ tự:

> ủa mình ko sài lại dc file index của pa2 dc à
>
> sao không làm z á

---

## Prompt 5 — PROMPT BỔ SUNG NÚT HỎI VỀ GÓI TRÊN TRANG CHỦ PA#3 (26/11/2026)

Yêu cầu nguyên văn:

> sao ô dịch vụ không có nút hỏi về mấy hói này như indext pa2 cũ

---

## Prompt 6 — PROMPT TĂNG ĐỘ TƯƠNG PHẢN HOVER CHO NÚT HỎI GÓI (26/11/2026)

Yêu cầu nguyên văn:

> tui mún khi rê chuột vào nó phải thay đổi màu đậm hơn màu hiện giờ vẫn thay đổi nhưng hơi mờ nhạt

---

## Prompt 7 — PROMPT SẮP XẾP WORK TREE (26/11/2026)

Yêu cầu nguyên văn:

> tui cần bạn sắp xếp lại work tree cho nó hợp lý tại số file hay thư mục đều nằm ngoài thư mục gốc rất khó quản lý

---

## Prompt 8 — PROMPT DÙNG CHUNG ASSET GIỮA CÁC MILESTONE (26/11/2026)

Yêu cầu nguyên văn:

> ý là mỗi pa là 1 cột mốc á nếu và các cột móco sau sẽ kế thừa nếu như để file như vậy thì sợ càng làm về sau này nó sẽ bị lỗi khó làm hơn á

---

## Prompt 9 — PROMPT VÔ HIỆU HÓA TOKEN SAU ĐĂNG XUẤT (26/11/2026)

Yêu cầu thực tế:

> **Nhưng có một lỗi tôi tìm thấy cần sửa.**
>
> Cần sửa
>
> **Mock server chưa vô hiệu hóa token sau đăng xuất.**
>
> Tôi thực hiện thử nghiệm:
>
> 1. Đăng nhập bằng Customer.
> 2. Nhận token.
> 3. Gọi API cần đăng nhập: HTTP 200.
> 4. Gọi `POST /api/auth/logout`: HTTP 200.
> 5. Sử dụng lại chính token vừa đăng xuất để gọi API: vẫn HTTP 200.
>
> Nguyên nhân là endpoint logout trong `mock/server.mjs` hiện chỉ trả về `{ "ok": true }` nhưng không thực sự vô hiệu hóa token.
>
> Giao diện đã xóa phiên đăng nhập, nhưng phía mock server vẫn chấp nhận token cũ. Cần đồng bộ sửa logic logout và contract checker để kiểm tra lại trường hợp sử dụng token sau đăng xuất. Không nên chỉ sửa frontend.

---

## Prompt 10 — ĐỒNG BỘ PHÂN CÔNG PA#3 VỚI CẤU TRÚC CODE (26/11/2026)

Yêu cầu thực tế:

> **Một lỗi tài liệu cần sửa trước khi bàn giao**
>
> File `docs/pa3/PhanCongPA3.md` vẫn chưa đồng bộ hoàn toàn với code mới.
>
> Tài liệu hiện ghi `client/src/context/AuthContext.jsx`, `client/src/lib/api.js`, `client/src/components/ProtectedRoute.jsx`, `client/src/components/LoadingState.jsx` và `IndexPage()` trong `App.jsx`. Cấu trúc thực tế lần lượt là `client/src/auth/AuthContext.jsx`, `client/src/api/apiClient.js`, `client/src/auth/ProtectedRoute.jsx`, `client/src/components/AsyncStates.jsx` và `client/src/pages/HomePage.jsx`.
>
> Ngoài ra, phần mô tả ngày 3 vẫn ghi tách `IndexPage()` trong khi code hiện tại đã có `HomePage.jsx`.
>
> **Nên cập nhật tài liệu theo code thật, không nên đổi code chỉ để khớp với các đường dẫn cũ trong tài liệu.**

---

## Prompt 11 — KIỂM TRA AUTHENTICATION VÀ API PHÂN QUYỀN PA#3 (26/11/2026)

Yêu cầu thực tế (tóm lược task được gửi kèm):

> Đọc các API contract, mock server/data, contract checker, mã nguồn auth/API phía React và tài liệu phân công/thống nhất kỹ thuật PA#3. Thực sự kiểm tra đăng nhập, token riêng, logout/thu hồi token và đăng nhập lại cho đủ bốn role cùng cả hai tài khoản Staff; lập ma trận quyền cho 24 endpoint, thử token thiếu/sai và truy cập chéo role; kiểm tra cụ thể lỗi 404 của `POST /api/clash-check`, danh sách job và upload ảnh Staff. Chỉ sửa lỗi đã xác nhận trong contract/mock/checker theo thứ tự contract trước mock; không sửa frontend hoặc commit. Không ghi token vào log/báo cáo; nêu rõ phần nào không thể kiểm chứng.

---

## Prompt 12 — PROMPT DỰNG KHUNG UI CUSTOMER NGÀY 3 — LÊ CÔNG PHÚC (27/11/2026)

Yêu cầu nguyên văn:

> đây là yêu cầu task ngày 3 của Phúc
>  phần Ngày 3 theo phân công PA#3 là dựng khung UI trên React scaffold hiện tại của Tuấn nha.
> Phúc phụ trách chuẩn bị khung giao diện phía Customer, gồm:
> Customer Chat — chuẩn bị cho G3 và G6.
> Booking Page — chuẩn bị cho G7.
> Photo Gallery — chuẩn bị cho G9.
> Lưu ý kế thừa giao diện PA#2, không thiết kế lại từ đầu. Phần hôm nay chủ yếu là dựng component, bố cục, responsive và xác định các điểm tích hợp API. Chưa cần hoàn thành toàn bộ nghiệp vụ của G3, G6, G7, G9 vì sẽ triển khai theo lịch từ ngày 27–30/11.
> Phúc hạn chế chỉnh sửa AuthContext, apiClient, ProtectedRoute và các file Core của Tuấn để tránh xung đột. Nếu cần thay đổi App.jsx thì trao đổi trước nha.
> Cuối ngày bàn giao danh sách file đã tạo, ảnh giao diện và cách tích hợp để ngày mai bắt đầu G3. này tui chỉ làm rõ phần ngày 3 thôi á
>
> `PhanCongPA3.md` `ThongNhatKyThuatPA3.md` thực hiện các task trong ngày 3


---

## Prompt 13 — PROMPT TRIỂN KHAI PHẦN CỦA ĐẶNG HỒNG MINH PA#3 (27/11/2026)

Yêu cầu nguyên văn:

> Bạn truy cập repo https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo.git, bạn làm cho tôi phần việc của Minh trong file PhanCongPA3 đi

Trong lượt này không có prompt bổ sung. Phạm vi và ràng buộc được assistant đọc từ `docs/pa3/PhanCongPA3.md`, `docs/pa3/ThongNhatKyThuatPA3.md`, `docs/api/`, brief và rubric PA#3.

---

## Prompt 14 — PROMPT SỬA 3 LỖI REVIEW KHUNG UI CUSTOMER — LÊ CÔNG PHÚC (27/11/2026)

Yêu cầu nguyên văn, theo thứ tự:

> có 3 lỗi cần xem xét qua:
> CustomerChatSection.jsx – Logic chọn gói: activeShootType hiện luôn ưu tiên selectedPackageName hơn preferredShootType. Khi khách bấm “Hỏi về gói này” từ Catalogue, khách có thể không đổi được gói trong dropdown. Bạn sửa lại logic/state để khách có thể thay đổi lựa chọn bình thường nhé.
>
> BookingPage.jsx – Dữ liệu reminders: Khi tích hợp API, cần sử dụng đúng cấu trúc booking.reminders và trường reminder.scheduledAt theo API contract, thay vì phụ thuộc vào remindersSample và scheduledAtLabel.
>
> BookingPhotoGallery.jsx – Ảnh được chọn mặc định: Hiện component tự đánh dấu photo-1 là ảnh được chọn ngay từ đầu, trong khi dữ liệu API mẫu có selectedPhotoIds rỗng. Bạn bỏ lựa chọn mặc định này; khi triển khai G9, trạng thái ảnh được chọn cần lấy từ booking.selectedPhotoIds để giao diện phản ánh đúng dữ liệu thực tế.
> thực hiện phân tích và lên plan để sửa

Follow-up xác nhận thực thi:

> bắt đầu

---

## Prompt 15 — PROMPT TRIỂN KHAI TASK NGÀY 4 (G3) — LÊ CÔNG PHÚC (27/11/2026)

Yêu cầu nguyên văn:

> `docs/pa3/PhanCongPA3.md` thực hiện task ngày 4
>
> thực hiện task ngày 4 của Phúc


---

## Prompt 16 — PROMPT TRIỂN KHAI TASK NGÀY 7 (G9) — LÊ CÔNG PHÚC (30/11/2026)

Yêu cầu nguyên văn:

> `@[d:\Regular_School\N4\HK1\Web\gradstudio-pa2-repo\docs\pa3\PhanCongPA3.md]` thực hiện task ngày 7 sau đó push lên

---

## Prompt 17 — Final QA: negative business testing và W3C HTML validation (30/11/2026)

Yêu cầu thực tế (tóm lược task gửi kèm): Hoàn tất các kiểm thử nghiệp vụ thất bại ở G7–G10, xác nhận API và UI từ chối đúng, cô lập fixture, kiểm tra HTML React đã render trên các route PA#3 qua W3C Nu HTML Checker và lưu báo cáo/bằng chứng. Không làm lại 114 test hồi quy hoặc responsive testing đã có.

Follow-up thực tế: người dùng báo cả 11 snapshot cũ thiếu doctype và snapshot 08 có thêm lỗi aria-label trên div; sau khi cập nhật snapshot, người dùng kiểm tra thủ công lại cả 11 và xác nhận tất cả PASS. Không cần chụp thêm ảnh validator.

---

## Prompt 18 — Dọn brief và AI log để chỉ lưu PA#3 (30/11/2026)

Yêu cầu nguyên văn:

> bạn nhớ bổ sung những việc đã làm vào brief và ailog nhen nhớ doạn sạch sẽ những phần cũ của pa2 chỉ giữ các phần của pa3

---

## Prompt 19 — Audit và dọn cấu trúc repository trước khi nộp PA#3 (30/11/2026)

Yêu cầu nguyên văn:

> **TASK: REPOSITORY CLEANUP & FINAL STRUCTURE – GRADSTUDIO PA#3**
>
> Dọn repository trước khi đóng gói nộp PA#3. Audit cấu trúc, tracked/untracked files, HTML PA#2, `docs/pa2` và `docs/pa3`, tài liệu ở root, CSS/JavaScript/assets, cấu hình và dependency. Với từng file có dấu hiệu PA#2, kiểm tra import/reference, sự cần thiết để chứng minh kế thừa và yêu cầu nộp; không xóa chỉ dựa vào tên.
>
> Phân loại thành KEEP (đang dùng hoặc kế thừa), REMOVE (thừa đã xác minh), UPDATE (tài liệu cũ) hoặc REVIEW (chưa chắc), nêu lý do và đề xuất.
>
> Giữ `.git` và Git history; `client/src`, `client/public`, `client/dist` sau build; `mock/`, `tools/`, `docs/api/`, evidence G1–G11, mock-modes, responsive, negative-business và W3C; tài liệu PA#3 còn cần; rubric yêu cầu; assets PA#2 đang được React dùng; HTML gốc nếu còn là minh chứng PA#2/kế thừa.
>
> Đồng bộ `README.md`, `FRONTEND.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md` và `AGENTS.md`. Không để hướng dẫn PA#2 khiến người đọc hiểu nhầm PA#3 chạy bằng HTML tĩnh. Không xóa hàng loạt; không xóa trước khi rà reference/import; không xóa Git history, dữ liệu demo, evidence hợp lệ hoặc dependency chưa kiểm tra; không viết lại project hoặc đổi business logic G1–G11. Liệt kê file dự kiến xóa trong báo cáo trước khi xóa.
>
> Sau cleanup, chạy `git status`, `git diff --check`, `npm run lint`, `npm run build`, `node --check mock/server.mjs`, `node tools/contract-check.mjs`; kiểm tra route, assets, mock, test scripts, evidence và import. Không làm yếu test để đạt PASS.
>
> Tạo `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` với danh sách file giữ/cập nhật/xóa, lý do giữ prototype PA#2, kiểm tra sau cleanup và mục chưa xác định. Bắt đầu bằng audit/phân loại rồi mới cleanup an toàn.

---

## Prompt 20 — Cài môi trường và hướng dẫn chạy PA#3 (10/12/2026)

Yêu cầu nguyên văn:

> Đọc pj dùm tôi. Hiện tại nhóm tui đã xong giai đoạn pa3.
>
> Project milestone, teams of up to 3 (your PA#1 team), 7% of the course, 100 points. The rubric is attached — read it before you start; for PA#3 it is the brief.
>
> Build the whole main flow of GradStudio as a React app made with Vite, in client/: from the customer's first question to the photos delivered, all eleven steps G1–G11, for all four roles. Every piece of data comes from an API that is written down first: your team writes the endpoint contract in docs/api/, builds mock/server.mjs (Node's built-in modules only, four modes: normal, slow, error, empty) that answers exactly as the contract says, and only then has the assistant connect the screens to it. In PA#4 your Express server takes the mock's place without the front end changing. The flow and the Fix these list are in the GradStudio final project brief, attached.
>
> contract-check.mjs and its README are attached: it is the tool we run for criterion 5. Run it yourself on a freshly started mock before you hand in.
>
> Use your assistant. You are scored on what the app does in a browser, what the contract says, what you told the assistant, and how you checked what it wrote.
>
> Cài đặt dùm tui các môi trường và hướng dẫn tui chạy.
