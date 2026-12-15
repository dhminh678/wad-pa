# Brief — GradStudio PA#5 (Harness and AI dossier)

Đúng những gì nhóm gửi cho trợ lý AI trong PA#5, theo thứ tự thời gian. Brief PA#4 nằm ở `docs/pa4/brief.md`. Mỗi mục: số thứ tự, người gửi, ngày, công cụ, lời nhắn nguyên văn.

---

## Prompt 1 — Tuấn — Dựng khung PA#5 (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5. Kèm file `PA5-rubric-harness-and-ai-dossier (1).pdf`.

Yêu cầu nguyên văn (dán kèm thông báo của thầy về hạn nộp 30/12):

> đọc đề bài và dọn dẹp phần PA5 soạn phần pa5 cho repo để nhóm làm cho thuận tiện bỏ rubik pa5 vào doc/pa5 oke bạn hiểu chưa

---

## Prompt 2 — Tuấn — Dời hồ sơ PA#4 vào `docs/pa4/` (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> dời mấy file pa4 cũ vào doc/pa4 đi

---

## Prompt 3 — Tuấn — Phần PA#5 của Tuấn (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> Làm những phần của pa5 của Tuấn

---

## Prompt 4 — Tuấn — Lý do các commit `AGENTS.md` cũ (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn (theo thứ tự):

> này lâu quá rồi sao nhớ ko làm có bị gì ko

> sửa lun đi


---

## Prompt 5 — Minh — Khảo sát và chốt phạm vi PA#5 (15/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu nguyên văn:

> Đối chiếu yêu cầu PA#5 với HEAD mới nhất, xác định phần Minh đã có, còn thiếu và các file cần phối hợp với Tuấn/Phúc. Chốt phạm vi trước khi thêm gate hoặc sửa tài liệu.

Phạm vi áp dụng:

```text
Nguồn phải đọc: AGENTS.md; docs/pa5/PA5-rubric-harness-and-ai-dossier.pdf; docs/pa5/PhanCongPA5.md; HARNESS.md; checks/README.md; docs/pa5/brief.md; AI-LOG.md; .github/workflows/ci.yml; package.json/lockfile và cấu hình lint hiện có; TN PA#4 ở các phần liên quan. Làm trên HEAD mới nhất khi được duyệt, kiểm lại thay đổi của các thành viên trước khi sửa; không làm lại phần đã có.

Hiện trạng cần giữ đúng: CI đã có hai job server/client, chạy push và pull_request; không dựng lại CI theo bảng hiện trạng cũ trong PhanCongPA5.md. Server chưa có script/config linter. Formatter là phần của Phúc. Các câu chuyện trong HARNESS.md §5 mới là ứng viên, không mặc nhiên coi mọi chi tiết là đã được Git chứng minh.

Nhiệm vụ: phân loại phần linter server, sửa cảnh báo, tích hợp CI và bằng chứng sự cố; không làm lại phần CI/timeline của Tuấn hoặc formatter của Phúc. Kiểm lại các thay đổi mới trước khi triển khai Prompt 6–8.

Phạm vi: chỉ đọc tài liệu, lịch sử và code liên quan để xác định yêu cầu; cập nhật dự thảo trong docs/pa5/brief.md và mục chuẩn bị dưới ## PA#5 của AI-LOG.md. Không tạo brief mới ở gốc.

Phối hợp: dự kiến xử lý cơ học server/src/http/errorHandler.js và server/src/jobs/service.js, thuộc Tuấn/Phúc; nêu đúng phạm vi cần duyệt, không tự ghi rằng chủ file đã chấp thuận.

Kiểm tra và bàn giao: chỉ rõ hiện trạng, việc còn thiếu, phạm vi của từng prompt và phần bằng chứng chưa đủ. Không nhận công việc chưa triển khai là đã hoàn tất, không tự tạo commit/push/tag.
```

---

## Prompt 6 — Minh — Thêm linter server và xử lý cảnh báo (15/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu nguyên văn:

> Bổ sung linter server chạy bằng một lệnh, ghi lại lỗi thật trước khi sửa, rồi xử lý tối thiểu mà không tắt luật hay thay đổi hành vi ứng dụng.

Phạm vi áp dụng:

```text
Điều kiện: làm trong phạm vi Prompt 5 đã thống nhất; đọc lại package/lockfile và code hiện tại để không dùng khảo sát cũ thay cho kết quả vừa chạy.

Nhiệm vụ 1 — Linter server: ưu tiên Oxlint như client, kiểm phiên bản từ lockfile và scripts/engines của gói trước khi chọn. Thêm devDependency vào server với package-lock.json tương ứng, cài được bằng npm ci --ignore-scripts, không thêm gói cần preinstall/install/postinstall. Đề xuất một lệnh npm run lint trong server, ví dụ oxlint --deny-warnings src test; chọn cấu hình Node/ES modules phù hợp, không mang các plugin React của client sang server. Kiểm cả src và test bằng đường dẫn rõ ràng; không bỏ qua thư mục đang có lỗi để làm gate xanh. Cảnh báo phải làm lệnh này thoát khác 0 nếu dùng --deny-warnings. Không đổi server/test/*, không tắt luật hoặc thêm suppression.

Nhiệm vụ 2 — Sửa cảnh báo thật: chạy linter trên code chưa sửa, lưu lệnh, phiên bản, output và exit code; xác nhận đỏ do lỗi thật rồi mới sửa code tối thiểu. Khảo sát ban đầu bằng Oxlint 1.94.0 thấy next ở server/src/http/errorHandler.js và db/bookingId ở server/src/jobs/service.js không dùng. Kiểm lại khi cài gate chính thức, không coi khảo sát này là gate đã được thêm. Hai file thuộc Tuấn/Phúc: chỉ đề xuất sửa cơ học trong phạm vi được duyệt, không suy diễn rằng chủ file đã chấp thuận. Giữ error handler đủ bốn tham số để Express nhận đúng middleware xử lý lỗi; không xóa next. Với lockForBooking, giữ số tham số và cách gọi đã bàn giao, không thêm UPDATE hoặc đổi cách khóa jobs. Có thể dùng tên bắt đầu bằng dấu gạch dưới theo quy ước tham số không dùng sẵn có của linter; không đổi cấu hình bỏ kiểm tra unused-vars để che lỗi. Nếu phát sinh sửa nghiệp vụ hoặc file ngoài phạm vi này, báo cụ thể trước khi mở rộng.

Phạm vi: server/package.json, server/package-lock.json, cấu hình lint server nếu cần và sửa cơ học hai file nêu trên trong phạm vi được duyệt. Không sửa server/test/* hoặc helper test, không thay schema/seed, contract, chữ ký helper hay logic nghiệp vụ.

Kiểm tra: Node 22 và PostgreSQL 17; npm ci --ignore-scripts rồi npm run lint từ server, ghi output/exit code trước và sau sửa. Chạy npm test với DB test trống riêng; kiểm git diff -- server/test và git diff --check. Không xóa hoặc skip test, đổi assert hay cấu hình bỏ qua file để làm gate xanh.

Bàn giao: phân biệt diff thêm gate và diff sửa cảnh báo, ghi lệnh/phiên bản/kết quả thực tế dưới ## PA#5. Chưa tạo commit hay run CI thì không điền hash hoặc nhận đã có bằng chứng đó. Không tự chạy git commit/push/tag; việc tích hợp gate ở Prompt 7 phải hoàn tất trước khi coi toàn bộ linter đã bàn giao.
```

---

## Prompt 7 — Minh — Đồng bộ gate server với CI và tài liệu (15/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu nguyên văn:

> Đưa linter server đã kiểm tra vào CI và đồng bộ các lệnh hướng dẫn. Giữ nguyên gate hiện có và khả năng làm CI đỏ khi có lỗi.

Phạm vi áp dụng:

```text
Điều kiện: dùng đúng lệnh linter đã được kiểm tra ở Prompt 6; phối hợp các thay đổi mới của Tuấn/Phúc, không dựng lại workflow từ đầu.

Nhiệm vụ 3 — Nối gate vào bộ lệnh chung: thêm npm run lint vào job server sau npm ci --ignore-scripts và trước npm test, giữ triggers push/pull_request, Node 22, postgres:17 và các gate client hiện có. Không dùng continue-on-error, || true hoặc điều kiện khiến lỗi lint không thể làm CI đỏ. Đồng bộ chính xác lệnh giữa AGENTS.md, HARNESS.md §2–3 và ci.yml; cập nhật dòng timeline §4 nếu AGENTS.md có thay đổi thật, ghi đúng lý do. Đây là phần tích hợp server linter được giao, không viết lại §2–4 đã hoàn thành của Tuấn và không tự thêm formatter/hook của Phúc. Không coi run CI cũ là bằng chứng cho gate server lint mới.

Phạm vi: .github/workflows/ci.yml, phần lệnh gate/ghi nhận thay đổi trong AGENTS.md, HARNESS.md §2–4 tương ứng với gate mới. Không tự thêm formatter/hook, không sửa phần self-review hay Human gates của thành viên khác.

Kiểm tra sau triển khai: Node 22/PostgreSQL 17; npm ci --ignore-scripts cho server/client. Từ từng thư mục tương ứng, chạy server npm run lint và npm test; client npm run lint, npm run build, npm run test:pa4. Database phải trống và dành riêng cho test; không chạy hai suite cùng reset một DB. Đối chiếu lệnh local với workflow và HARNESS.md, kiểm git diff --check, kiểm server/test và các gate để chứng minh không bị nới. Xác minh chạy được trên bản sao sạch có đầy đủ thay đổi dự kiến; mô tả đúng cách tạo bản sao, không gọi nó là clone của HEAD nếu thay đổi chưa nằm trong HEAD. Nếu ảnh/ID run CI mới chưa có thì ghi chưa có, không dựng ảnh hay cố ý tạo push lỗi. checks/gates-final.txt và checks/ci-runs.png chỉ chốt ở bước final do Tuấn thực hiện; không tạo bằng chứng cuối hoặc tag final thay nhóm.

Ghi nhận và bàn giao: báo riêng trạng thái thêm gate, sửa cảnh báo, cập nhật CI, các sự cố đủ chứng cứ và phần còn thiếu. Không tự chấm đủ điểm history/CI nếu chỉ có thay đổi chưa commit/chưa push. Phân tách rõ các diff của gate, sửa code, workflow, rules file và nhật ký để người dùng có thể kiểm tra độc lập; không gộp lỗi lint với thay đổi tính năng. Theo chỉ định hiện tại, không chạy git commit/push/tag, không tạo hay đổi thời gian/tác giả commit và không tự tạo hash để điền tài liệu. Yêu cầu này được ưu tiên so với hướng dẫn tạo commit tự động trong tài liệu; rubric vẫn đòi lịch sử riêng nên chỉ được ghi đã có bằng chứng đó sau khi người dùng thực sự thực hiện.

Trạng thái bằng chứng: chỉ nhận run CI đỏ/xanh, commit thêm gate hoặc dòng timeline đã có bằng chứng thực tế. Không dùng run CI cũ chứng minh cho linter mới; không tạo push lỗi giả, tag final hoặc ảnh bằng chứng thay Tuấn.
```

---

## Prompt 8 — Minh — Đối chiếu sự cố và hoàn thiện self-review (15/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu nguyên văn:

> Hoàn thiện phần tự đánh giá sự cố của Minh trong HARNESS.md: A, D, F và một sự cố PA#3. Mọi chi tiết phải có bằng chứng hoặc được ghi rõ giới hạn; không dựng lại lịch sử để làm đẹp hồ sơ.

Phạm vi áp dụng:

```text
Nhiệm vụ 4 — HARNESS.md §5 của Minh: kiểm từng sự cố A, D, F và thêm một sự cố PA#3, đủ phần: milestone, code sai, cách phát hiện cụ thể, thay đổi sửa thực tế, bằng chứng trong nhật ký/test/lịch sử, luật thêm sau đó hoặc lý do không thêm luật. Dùng git log/show/cat-file và quan hệ tổ tiên để xác minh từng hash trước khi điền. Không chỉ kiểm hash tồn tại; diff phải khớp lời kể. Không lấy hash từ nhánh thử hoặc patch cũ không thuộc lịch sử dự án làm bằng chứng đã nộp.

Đối với A: đối chiếu mục Nu Checker ngày 04/11 và các minh chứng HTML/ảnh thật. Trạng thái lỗi ba ARIA có thể chỉ được kể trong nhật ký; nếu commit cha chỉ là placeholder thì phải nêu giới hạn, không nói diff đã gỡ ba lỗi. Có thể đối chiếu thêm lỗi aria-label trên paragraph của booking.html ngày 06/11 có thay đổi sửa trực tiếp, nhưng phải kể là sự cố riêng hoặc phương án bổ sung, không ghép hai lần kiểm thành một.

Đối với D: kiểm sendRequest, test R2-request-revision và mục PA#4 liên quan. Nếu contract/test/implementation cùng xuất hiện trong một commit thì ghi đúng điều đó; không tuyên bố có commit test đỏ riêng hoặc một bản lỗi đã commit khi lịch sử không có. Phân biệt kết quả ghi trong AI-LOG với bằng chứng có thể chạy lại từ Git; không sửa mục PA#4 để làm lời kể trông khớp hơn.

Đối với F: kiểm cặp test concurrent chat/create và bản sửa khóa users tương thích KEY SHARE. Nếu chạy lại commit test cũ để kiểm chứng, dùng checkout/worktree riêng và DB test riêng, giữ nguyên test; log rõ đây là chạy kiểm lại hôm nay. Không đổi lịch sử để dựng lần đỏ cũ và không nhầm các bản patch có hash khác nhau.

Sự cố PA#3: ưu tiên lỗi rules-of-hooks do helper useSlot, sau đó đổi thành fillProposal, vì có kiểm tự động được ghi trong nhật ký. Mở commit chứa code cuối và đối chiếu nhật ký ngày 27/11; nếu code lỗi chưa từng được commit hoặc thiếu output gốc thì nói rõ. Không kể đó là lần CI đỏ nếu khi ấy chưa có CI. Không gán nguyên nhân một dòng AGENTS.md cho sự cố chỉ vì chúng gần ngày; chỉ liên kết khi có bằng chứng hoặc ghi rằng không có luật mới được ghi nhận. Nếu thiếu bằng chứng để dùng sự cố này, chọn sự cố PA#3 khác có chứng cứ tốt hơn và giải thích lựa chọn.

Phạm vi: HARNESS.md §5 ở các sự cố của Minh; đọc lại dòng Minh tại §1 và đề xuất đóng góp ngắn cho §7, không ghi quyết định thay cả nhóm. Giữ các sự cố của Tuấn/Phúc và §6 Human gates. Nếu cần đính chính nhật ký thì chỉ thêm mục mới có ngày dưới ## PA#5, không sửa chữ cũ.

Kiểm tra: mở từng commit, đối chiếu diff, nhật ký, test và quan hệ tổ tiên; phân biệt lỗi chỉ được kể lại với code lỗi đã lưu. Đối chiếu các luật với timeline có thật, không suy đoán quan hệ nhân quả. Bảo đảm câu chuyện có ít nhất hai milestone và nêu rõ sự cố được gate tự động bắt; thiếu bằng chứng thì ghi chưa đủ, không tự chấm đạt.

Bàn giao: báo riêng từng sự cố, thay đổi sửa đã xác minh và điểm còn thiếu; ghi việc kiểm chứng thật vào AI-LOG.md. Không đổi test cũ, dựng commit, sửa tác giả/ngày hoặc push. Không tự tạo commit/hash; chỉ nói đã có bằng chứng lịch sử riêng sau khi nhóm thực sự thực hiện.
```


---

## Prompt 9 — Minh — Chuyển bản bàn giao PA#5 sang git am (15/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu cập nhật:

> Xuất các thay đổi đã kiểm tra thành patch dùng với git am. Tách gate, sửa cảnh báo, workflow, rules file, bằng chứng, HARNESS và AI-LOG thành các commit riêng; dùng tên và email đã thống nhất, không thêm Co-authored-by và không push.

```text
Phạm vi: chuyển cách bàn giao của phần Minh đã làm, không thay đổi chức năng hoặc nới gate/test. Chỉ đạo mới cho phép tạo các commit phục vụ git am, thay cho chỉ đạo không tạo commit ở lượt trước; các yêu cầu cũ được giữ nguyên như lịch sử lời giao việc.
Ghi nhận: các thay đổi đã được triển khai và kiểm thử trong working tree trước khi chuẩn bị chuỗi bàn giao này. Ghi rõ thời điểm tạo commit hiện tại, không nhận đó là lịch sử phát triển đã được ghi từ trước, không sửa ngày/tác giả hoặc viết lại các commit đã chia sẻ.
Kiểm tra: áp dụng toàn bộ chuỗi bằng git am trên nền sạch; so sánh tree với bản đã kiểm thử, xác minh test/rule không đổi và metadata tác giả đúng. Bằng chứng chạy local trước đó vẫn là bằng chứng local; không bịa run CI, tag final hay điểm lịch sử.
```
