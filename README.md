# Role Match: đội thi cần đủ vai, không cần cùng trường

Prototype của đội **Go Tech** cho HACK@HUSTLY 2026, hướng **Enhance** cho hustlyspace.

- **Prototype có AI thật** (cần đăng nhập claude.ai): https://claude.ai/artifact/DzCuiwdVptQFSRNHKAVkbY
- **Bản dự phòng** (không cần tài khoản, hiện kết quả Claude chạy sẵn cho dữ liệu mẫu): https://ray-pilgrimage.github.io/hustly-role-match/

## Vấn đề

Số liệu công khai của 216 cuộc thi trên hustlyspace, lấy ngày 17/12/2026 (chi tiết và phương pháp: [research/census.md](research/census.md)):

- 12 cuộc thi thật đang mở đăng ký có tổng 21.939 lượt xem nhưng chỉ có 8 đội trong pool ghép đội. MIT $50K Vietnam có 5.272 lượt xem và 1 người trong pool.
- 87 trên 148 cuộc thi cho phép thi theo đội có pool trống.
- 66% trong 732 tag "Looking for" là kỹ năng mềm (Teamwork, Leadership). Coding xuất hiện 18 lần, Financial Planning 11 lần.

Người xem nhiều, người tìm đội ít. Muốn vào pool phải điền form rồi tự chọn tag, mà tag tự khai thì không cho biết ai làm được việc gì. Pool lại chỉ gồm những người đã mở đúng cuộc thi đó.

## Role Match làm gì

AI đọc thứ người dùng đã có sẵn (CV, đoạn giới thiệu) và thứ ban tổ chức đã viết sẵn (thể lệ), rồi điền vào đúng các trường hustlyspace đang có: trường, ngành, tối đa 5 trong 28 tag kỹ năng, vai đội cần. Mỗi tag kèm câu trích nguyên văn làm bằng chứng. Sau đó việc ghép đội chạy trên toàn bộ người dùng đang bật "Sẵn sàng được mời", không chỉ trong pool của một cuộc thi.

Luồng sinh viên (màn 1–8): hồ sơ từ CV → cuộc thi hợp vai → đội cần vai gì → nhóm nhỏ nhất lấp đủ vai còn thiếu → lời mời viết riêng → góc nhìn người được mời → đội đủ vai, đăng ký trên hustly → sau cuộc thi.

Luồng ban tổ chức (màn 9–10): dán thể lệ để AI điền form đăng cuộc thi và chỉ ra chỗ sai trước khi đăng → dashboard tuyển đội: phễu, vai khan hiếm, gợi ý tới người giữ vai khan hiếm, gói Team Fill (giá đề xuất).

## AI làm gì, không làm gì

| Việc | Ai làm |
|---|---|
| Đọc CV thành tag kỹ năng kèm câu trích | Claude |
| Đọc thể lệ thành vai đội cần, trường form và cảnh báo | Claude |
| Viết lời mời, giải thích "vì sao bạn được gợi ý" | Claude |
| Chấm điểm hợp vai, chọn nhóm nhỏ nhất phủ đủ vai (greedy set cover) | JavaScript, tất định |

Kết quả của Claude bị kiểm tra trước khi hiện: tag phải nằm trong 28 tag của hustlyspace, câu trích phải có nguyên văn trong văn bản gốc. Claude chỉ được gọi khi người dùng bấm, không tự gọi lại.

Khi trang chạy ngoài claude.ai (GitHub Pages, mở file trực tiếp), dữ liệu mẫu hiện kết quả Claude chạy sẵn và có nhãn ghi rõ. Văn bản người dùng tự sửa thì chạy bản dự phòng theo từ khóa, cũng có nhãn.

## Thật và giả lập

- Thật: danh sách cuộc thi, lượt xem, số người trong pool, thể lệ công khai, các con số toàn nền tảng.
- Giả lập, có ghi trên trang: mọi người dùng và đội (nhân vật hư cấu), phễu sau bước lượt xem, tỉ lệ vai khan hiếm.
- Đề xuất, chưa kiểm chứng: giá gói Team Fill, chi phí Claude ước tính.

Không dùng dữ liệu cá nhân của người dùng hustlyspace.

## Chạy thử

Mở `app/index.html` bằng trình duyệt. Kiểm thử tự động (Playwright, dùng Chrome có sẵn trên máy):

```
npm install
node scripts/proto-test.mjs
```

Script đi qua cả 10 màn ở 1440×900 và 390×844, nền tối và nền sáng, báo lỗi console hoặc tràn ngang.

## Trong repo

- `app/index.html`: prototype, một file.
- `research/census.md`, `research/competitions.csv|json`, `scripts/census.mjs`: khảo sát dữ liệu công khai (chỉ endpoint công khai, ≤1 request/giây, không lưu tên người dùng, tổ chức liên hệ hay tên đội).
- `research/spec.md`: đặc tả luồng.
- `design/hustly-design.md`: ngôn ngữ thiết kế của hustlyspace mà prototype bám theo.
- `scripts/video-record.mjs`, `scripts/video-mux.mjs`, `video/`: công cụ quay video demo.

Toàn bộ code viết trong thời gian cuộc thi (16–19/12/2026), có dùng Claude Code.
