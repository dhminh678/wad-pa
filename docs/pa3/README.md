# Hồ sơ PA#3

Tài liệu PA#3 được nhóm tại đây để tách khỏi tài liệu và prototype PA#2.

## Brief và quy định môn học

- [GradStudio — final project brief](GradStudio-final-project-brief.pdf)
- [Rubric PA#3 React front end](PA3-rubric-react-front-end.pdf)
- [Tài liệu contract-check](contract-check-README.pdf)
- [Ví dụ contract-check](contract-check.pdf)

## Tài liệu nhóm

- [Phân công và lịch triển khai PA#3](PhanCongPA3.md)
- [Bản PDF phân công PA#3](PhanCongPA3.pdf)
- [Thống nhất kỹ thuật PA#3](ThongNhatKyThuatPA3.md)

## Bằng chứng kiểm thử

- [Báo cáo tích hợp E2E theo role](evidence/integration/INTEGRATION_TEST_REPORT.md)
- Các báo cáo theo luồng trong `evidence/g1/`, `g2/`, `g3/`, `g9/` và `g11/`, cùng integration, [mock-mode regression](evidence/mock-modes/MOCK_MODE_TEST_REPORT.md), [responsive](evidence/responsive/RESPONSIVE_TEST_REPORT.md), [negative business](evidence/negative-business/NEGATIVE_BUSINESS_TEST_REPORT.md) và W3C là minh chứng bổ sung.
- Theo rubric PA#3, hồ sơ nộp cần một [file `SELF_ASSESSMENT_REPORT.md`](../../SELF_ASSESSMENT_REPORT.md) ở root, mỗi dòng ứng với một trong 9 tiêu chí, có điểm tự chấm, minh chứng và phần ngắn nêu việc chưa hoàn thành. Không có yêu cầu tạo báo cáo kiểm thử riêng cho từng G hoặc một báo cáo tổng hợp G1–G11.
- Báo cáo QA tổng kết: [FINAL_QA_SUMMARY.md](evidence/FINAL_QA_SUMMARY.md); audit trước đóng gói: [REPOSITORY_CLEANUP_REPORT.md](REPOSITORY_CLEANUP_REPORT.md).

Hợp đồng API nằm riêng trong [`../api/`](../api/). Hướng dẫn chạy ứng dụng và trạng thái triển khai nằm trong [`../../README.md`](../../README.md) và [`../../FRONTEND.md`](../../FRONTEND.md).

Ảnh giao diện dùng chung được lưu một lần trong [`../../client/public/assets/images/`](../../client/public/assets/images/). Trong ứng dụng Vite, chúng có URL dạng `/assets/images/<tên-tệp>`. Các file HTML/CSS ở root và tài liệu PA#2 được giữ làm hồ sơ nguồn kế thừa; ứng dụng PA#3 chạy từ `client/`.
