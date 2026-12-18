# Census cuộc thi trên hustlyspace: lượt xem nhiều, ghép đội ít

Bộ dữ liệu: toàn bộ **216 cuộc thi** mà hustlyspace đang liệt kê công khai.
Thời điểm thu: **17/12/2026 23:36 (giờ Việt Nam)**, tức 2026-12-17T16:36:29Z. Ảnh bằng chứng chụp lúc **18/12/2026 09:05**.
File: [competitions.json](competitions.json) (mỗi dòng một bản ghi), [competitions.csv](competitions.csv). Script: [../scripts/census.mjs](../scripts/census.mjs).

Quy ước trong file này: **[Đo]** là số đếm trực tiếp từ dữ liệu công khai. **[Diễn giải]** là nhận định của đội, có thể sai.

---

## 0. Cách thu

- Chỉ dùng các endpoint JSON công khai, không cần đăng nhập. Đây cũng là những endpoint mà trang hustlyspace tự gọi khi khách mở trang:
  - `GET api.backend.hustlyspace.com/api/v1/competitions?limit=50&offset=<trang>`: danh sách và thông tin từng cuộc thi. Lưu ý: `offset` ở đây là số trang, không phải số dòng.
  - Cùng endpoint đó với `&status=Upcoming|Open|Ongoing|Completed`: nhãn trạng thái đúng như bộ lọc trên trang.
  - `GET .../competitions/<id>/pool/context`: số đội, số người trong pool ghép đội (trang "Team matching").
  - `GET .../competitions/<id>/teams`: thẻ đội trong pool. Chỉ giữ các thẻ "Looking for", sĩ số và sức chứa. **Không lưu** tên đội, mô tả đội, đội trưởng hay ảnh.
- Tổng cộng 303 request, cách nhau ít nhất 1,1 giây, User-Agent chung chung. `robots.txt` không có dòng `Disallow` nào và không đặt content-signal.
- Không lưu dữ liệu cá nhân: đã bỏ hẳn các trường `organizers`, `contacts` (tên, avatar người tổ chức) và toàn bộ thông tin đội.
- Không gọi endpoint chi tiết `/competitions/identifier/...`, vì mỗi lần mở trang chi tiết có thể làm tăng lượt xem.

**Lọc tin rác.** 9/216 tin là bản test hoặc rác, xác định thủ công qua tên và mô tả: HT Test 1, mega cooking, testing2, "cuộc thi ăn bánh cheese cake", Kick-off day, Just to test, testing, test hustly, và "Nhân sự Tài năng" (BTC ghi "a", mô tả dài 1 ký tự). **Mọi số bên dưới tính trên 207 tin thật**, trừ khi ghi rõ khác.

---

## 1. Lượt xem so với hoạt động ghép đội

### Số đo

| Chỉ số [Đo] | 207 tin thật | Bỏ thêm HACK@HUSTLY (206 tin) |
|---|---|---|
| Tổng lượt xem (`viewCount`) | **162.849** | 142.132 |
| Tổng số đội trong pool ghép đội | **333** | 260 |
| Tổng số người "in team matching" (`totalParticipants`) | **463** | 304 |
| Lượt xem / 1 đội trong pool | **489** | 547 |
| Lượt xem / 1 người trong pool | **352** | 468 |
| Số đội / 1.000 lượt xem | 2,04 | 1,83 |
| Trung vị số đội trong pool / cuộc thi | **0** | 0 |
| Tin có 0 đội trong pool | **135 / 207 (65,2%)** | 135 / 206 |

- `totalParticipants` khớp với số người trong pool (`pool/context.counts.participants`) ở 215/216 tin. Trên giao diện, trường này hiện là "N in team matching".
- **Ngay lúc thu, chỉ 12 tin thật đang mở đăng ký** (pha `matching`). 12 tin này có tổng **21.939 lượt xem nhưng chỉ 8 đội trong pool**, tức khoảng **1 đội trên 2.742 lượt xem**. 5/12 tin có 0 đội. [Đo]
- Phân bố số đội trong pool / tin: 0 đội ở 135 tin, 1 đội ở 27, 2 đội ở 20, 3 đội ở 9, 4 đội ở 6, từ 5 đội trở lên ở 10. [Đo]
- Các đội trong pool gần như chỉ có một người. Bỏ HACK@HUSTLY, 260 đội có tổng 304 thành viên, **trung bình 1,17 người/đội**. Tổng sức chứa 1.302 ghế, trong đó **998 ghế (76,7%) còn trống**. Cả 338/338 đội đều để "open to join". [Đo]

### Top 10 cuộc thi xem nhiều nhất (tin thật)

| # | Cuộc thi | Lượt xem | Đội trong pool | In team matching | Sĩ số đội | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | HACK@HUSTLY | 20.717 | 73 | 159 | 2–3 | Ongoing |
| 2 | F.I.R.E Business Case Competition 2026 | 9.300 | 14 | 17 | 3–5 | Completed |
| 3 | **MIT $50K Vietnam Entrepreneurship Competition** | **5.272** | **1** | **1** | 3–5 | **Open** |
| 4 | Marketing On Air 2026 | 3.736 | 14 | 18 | 3–3 | Completed |
| 5 | CBS Case Competition GLOBAL | 3.602 | 4 | 6 | 3–4 | Completed |
| 6 | E-Battlefield 2026 | 3.520 | 5 | 6 | 3–4 | Completed |
| 7 | Tầm Nhìn Thương Hiệu 2026 | 3.450 | 6 | 7 | 3–3 | Completed |
| 8 | VSIC 2026 | 3.279 | 2 | 2 | 2–5 | Completed |
| 9 | The Diamond Challenge 2026–2027 | 2.978 | 1 | 2 | 2–4 | Open |
| 10 | Đấu Trường Khởi Nghiệp 2026 | 2.581 | 1 | 1 | 3–5 | Completed |

- 9 tin còn lại ngoài HACK@HUSTLY: **37.718 lượt xem, 48 đội**. Cả 9 tin đều *bắt buộc* thi theo đội (tối thiểu 2–3 người). [Đo]
- MIT $50K bắt buộc đội 3–5 người. Lúc thu, cả nền tảng có đúng **1 đội** cho tin này: đội đó có 1 thành viên và còn 4 ghế trống. Sáng 18/12 trang pool vẫn hiện "1 of 1 teams", trong khi khối Trending ghi "5.4K views • 1 in team matching" (ảnh 01, 02). [Đo]

### Cuộc thi theo đội và cuộc thi cá nhân

- Cho phép thi theo đội (`maxTeamSize` ≥ 2): **148/207 (71,5%)**. Bắt buộc thi theo đội (`minTeamSize` ≥ 2): **94/207 (45,4%)**. Chỉ cho thi cá nhân (`maxTeamSize` = 1): 59/207 (28,5%). [Đo]
- **Tin theo đội có 0 đội trong pool: 87/148 (58,8%).** Riêng nhóm đang Open hoặc Ongoing là 19/37 (51,4%). [Đo]
- Nút "Find teammates" bật ở 206/207 tin, kể cả 59 tin chỉ cho thi cá nhân. Ví dụ: cuộc thi nghệ thuật "Đôi Cánh Của Trái Đất", sĩ số 1–1, có 2 "đội" trong pool. [Đo]

### Diễn giải

- Người dùng đã đến trang cuộc thi nhưng không bước sang ghép đội. Phễu gãy ở đoạn *xem → tìm đồng đội*, không phải ở đoạn *thu hút lượt xem*.
- Đội trong pool là đội một người, đúng như giả thuyết. Người ta tạo "team" để có chỗ đứng chứ không phải vì đã có đội. Thứ họ thiếu là người bổ sung vai.
- HACK@HUSTLY, nơi chính hustly giữ khâu đăng ký, có **7,7 người trong pool trên 1.000 lượt xem**. Với 204 tin đăng ký qua form bên ngoài, con số là **2,1**. Hai nhóm này không so trực tiếp được: thí sinh HACK@HUSTLY buộc phải đăng ký trên hustly. Dù vậy, khi pool là con đường bắt buộc thì nó đầy lên.

---

## 2. Chất lượng nhãn

### Số đo

- Hệ thống chỉ có **5 loại cuộc thi**: Hackathon 64, Case Competition 55, Pitch/Startup 45, Research/Paper 40, Debate/MUN 3. **Không có loại nào cho thi sáng tạo** (vẽ, ảnh, phim, thiết kế, viết). [Đo]
- 47 tin chỉ gắn danh mục "Creativity & Media". Trong đó **41 tin (87%) bị xếp vào Hackathon (20) hoặc Research/Paper (21)**. 6 tin còn lại là Case (3) và Pitch (3). [Đo]
- **29 tin bị gán nhãn sai rõ ràng.** Đội đã đọc mô tả công khai từng tin và chỉ tính những ca không còn tranh cãi; các ca lưng chừng đưa xuống mục "vùng xám". Gồm 20 tin dán "Hackathon", 8 tin "Research/Paper", 1 tin "Pitch/Startup". **5 trong 12 tin đang mở đăng ký** nằm trong nhóm này. Tổng lượt xem của 29 tin: 16.642. [Đo]

| Cuộc thi | Nhãn loại | Mô tả công khai nói gì | Sĩ số | Trạng thái | Link |
|---|---|---|---|---|---|
| Đôi Cánh Của Trái Đất (Bảo tồn ĐDSH 2026) | Hackathon | "sân chơi nghệ thuật trực tuyến" | 1–1 | Open | /c/rpUDVeRJFa |
| Animayo Gran Canaria 2027 Poster | Hackathon | thi áp phích | 1–5 | Open | /c/uTuXP4YYs8 |
| Illustration Challenge #17: Vẽ Con Dê | Hackathon | thi vẽ minh họa | 1–1 | Ongoing | /c/fjE2YiOERH |
| Concrete in Life 2026/27 | Hackathon | thi nhiếp ảnh | 1–1 | Completed | /c/RrzebKM5GX |
| FIBA Photo Contest 2026 | Hackathon | thi nhiếp ảnh | 1–1 | Completed | /c/TlwgXdmQoF |
| 43rd Chicago Latino Film Festival Poster | Hackathon | thi áp phích | 1–5 | Completed | /c/DQcZPcUpZT |
| 49th International Illustration Contest | Hackathon | thi minh họa | 1–1 | Completed | /c/gghaHFAaYb |
| Global Youth Poster Competition | Hackathon | thi áp phích | 1–1 | Completed | /c/XF5OkGrBbV |
| ZIG Inktober 2026 | Hackathon | thử thách vẽ tranh | 1–1 | Completed | /c/IbAxW7QczE |
| DESIGN YOUR DAHON – Hanoi (2 tin trùng) | Hackathon | phối màu xe đạp | 1–1 | Completed | /c/FSm5C5wfr7, /c/xlr2ngNxQK |
| Share Moments. Share Life. (Kodak) | Hackathon | thi ảnh | 1–1 | Completed | /c/CSeVlsZDm4 |
| Vlog Challenge Hành Trình Di Sản | Hackathon | thi vlog | 1–1 | Completed | /c/LaVD1Xn2Mj |
| China Through My Eyes lần 5 | Hackathon | thi video ngắn | 1–5 | Completed | /c/0dFHEbc9dU |
| Chinese Bridge Dubbing Show 2026 | Hackathon | thi lồng tiếng | 1–1 | Completed | /c/pfRYMjqrp3 |
| 2nd Global Healthcare Advertising Awards | Hackathon | giải quảng cáo | 1–10 | Completed | /c/rcLTqyICQz |
| Tái xinh bo mạch (FactorZ) | Hackathon | biến đồ điện tử cũ thành tác phẩm | 1–1 | Completed | /c/hUWRWzQX1D |
| Sáng Tạo Chất Vượt Thời Cùng 333 | Hackathon | sáng tạo nội dung | 1–1 | Completed | /c/MmEF0rqTTm |
| Thi trực tuyến tìm hiểu chuyển đổi số quốc gia | Hackathon | thi tìm hiểu, tuyên truyền | 1–1 | Completed | /c/aCaJHYNvZU |
| Marketing All-Star Challenge 2026 (tin thứ 2) | Hackathon, danh mục AI & ML | "cuộc thi Marketing" | 1–2 | Completed | /c/cOfSe4481Y |
| iF DESIGN STUDENT AWARD 2027 | Research/Paper | thi thiết kế | 1–4 | Open | /c/Xemgtjj59l |
| Embracing Our Differences 2028 | Research/Paper | triển lãm nghệ thuật | 1–1 | Open | /c/pm8dAGVkQt |
| Gửi Tương Lai Xanh 2050 – Mùa 3 | Research/Paper | thi sáng tác cho học sinh tiểu học, THCS | 1–3 | Open | /c/XmJOGyL6Sw |
| 2026 AKC Photo Contest | Research/Paper | thi nhiếp ảnh | 1–1 | Completed | /c/C1mq0gBZSp |
| Phim Ngắn 14 Ngày 2026 | Research/Paper | thi làm phim ngắn | 1–5 | Completed | /c/MByFkX8EMF |
| AI ART AWARD "NEXT ART AI" 2026 | Research/Paper | thi nghệ thuật AI | 1–3 | Completed | /c/dmmZ5bfksa |
| Cuộc thi Video "Kết nối Bản sắc" | Research/Paper | thi video | 1–1 | Completed | /c/OQmmJwSG5K |
| Vietnam Creative Advertising Awards 2026 | Research/Paper | giải quảng cáo | 1–5 | Ongoing | /c/jdGFBOfmxx |
| ELOQUENCE CONTEST 2026 | Pitch/Startup | thi hùng biện tiếng Anh | 1–1 | Completed | /c/KbBuu9BcdG |

**Vùng xám, không tính vào 29 tin:** các cuộc thi viết dán nhãn Research/Paper (Yonsei Writing, NYT Summer Reading, Sách Gối Đầu Giường, Paper·Mirror, Xuân Hương Thi Vận, Pulitzer Local Letters, Seeds of Tomorrow), ACSL (thi lập trình dạng bài kiểm tra, dán Hackathon), 24Filmathon, AIGC For Future, Stockwise (thi chứng khoán, dán Pitch/Startup).

### Các lỗi nhãn khác [Đo]

- **Loại BTC:** bộ lọc có mục "University" nhưng **0 tin** dùng nó. Trong khi đó có 57 tên BTC chứa "University / Đại học / Học viện / Trường / College / School"; các tin này bị gán StudentOrg (34) hoặc Company (23).
- **Tin trùng:** 3 cặp, gồm DESIGN YOUR DAHON ×2; Marketing All-Star Challenge 2026 ×2 (một tin dán Case, một tin dán Hackathon); Vietnam Impact Advocate/Advocacy Challenge 2026 ×2 (tên BTC lúc "Tra Da Mentor", lúc "Trà Đá Mentor").
- **Danh mục trống:** "Healthcare & Biotech" có 0 tin, dù có ít nhất 1 tin về y tế (GHAA) và 1 tin thiết kế protein. Cả hai đều bị xếp vào danh mục khác.

### Diễn giải

Bộ phân loại 5 loại buộc người nhập tin phải chọn bừa cho mọi cuộc thi sáng tạo. Vì vậy, lọc theo loại hay gợi ý theo nhãn đều không đáng tin. Role Match nên đọc chính văn bản mô tả và luật thi để suy ra vai cần có, thay vì dựa vào nhãn.

---

## 3. Ai được tham gia [Đo]

| Đối tượng | Số tin (trên 207) |
|---|---|
| Có nhận sinh viên đại học | **171 (82,6%)** |
| Nhận sinh viên, không nhận học sinh THPT | 102 (49,3%) |
| Chỉ học sinh THPT | 32 (15,5%) |
| Có nhận người đi làm | 84 (40,6%) |

- Trong 44 tin đang Open hoặc Ongoing: 34 tin nhận sinh viên, 9 tin chỉ nhận học sinh THPT.
- Trường "đối tượng" không để trống ở tin nào. Tuy vậy đây là nhãn do người nhập tin chọn, chưa đối chiếu với thể lệ gốc.

---

## 4. Những điểm khác có thể đổi cách founder nghĩ về sản phẩm

1. **Kho tin đang cũ đi.** [Đo] 163/207 tin thật (78,7%) đã Completed. Chỉ 12 tin đang mở đăng ký. 2 tin "Upcoming" trên bộ lọc đều là tin test. Số tin thật được tạo theo tháng: T5: 5, T6: 45, T7: 29, T8: 28, T9: 32, **T10: 62, T11: 4, T12: 2**. 58,6% tổng lượt xem rơi vào tin đã kết thúc. [Diễn giải] Nguồn cung tin gần như dừng sau tháng 10. Role Match chỉ có ích khi có cuộc thi đang mở để ghép.
2. **Lượt xem dồn vào ít tin.** [Đo] 20 tin nhiều lượt xem nhất (10%) chiếm **48,1%** tổng lượt xem. Riêng HACK@HUSTLY chiếm 12,7%. 76/207 tin (36,7%) có dưới 250 lượt xem. Tin có ít nhất 1 đội trong pool có trung vị 677 lượt xem; tin không có đội nào có trung vị 309.
3. **BTC là đuôi dài.** [Đo] Có 199 BTC khác nhau cho 207 tin. Chỉ 7 BTC đăng từ 2 tin trở lên. 204/207 tin (98,6%) đăng ký qua form bên ngoài; chỉ 3 tin đăng ký trên hustly (HACK@HUSTLY, The Conqueror – NEU English Olympiad, NEO-UP 2026). [Diễn giải] Với gần như mọi cuộc thi, hustly không thấy được khâu đăng ký. Pool ghép đội là tín hiệu tham gia duy nhất mà hustly tự sở hữu.
4. **Ô "Looking for" mô tả tính cách, không mô tả vai.** [Đo] 338 đội gắn 732 thẻ, lấy từ bộ 28 giá trị cố định. Năm thẻ nhiều nhất: Teamwork 96, Leadership 86, Communication 64, Strategic Thinking 57, Problem Solving 51. Đội tự xếp 13 thẻ vào nhóm kỹ năng mềm (Teamwork, Leadership, Communication, Strategic Thinking, Problem Solving, Creativity, Planning, Time Management, Decision Making, Adaptability, Ownership, Organizing, Execution). Nhóm này chiếm **66,1%** số thẻ. Thẻ chỉ một vai cụ thể thì ít: Coding 18, Financial Planning 11, Copywriting 7, Wireframing 3, Fundraising 2, và không có thẻ nào cho Design. [Diễn giải] Một đội cần người làm tài chính và người thiết kế hiện không có cách nói ra điều đó. Đây chính là khoảng trống Role Match lấp vào.
5. **Hạn đăng ký dồn theo mùa.** [Đo] Hạn đăng ký của 207 tin dồn vào T7 (35), T9 (30), T10 (45), T11 (30). 12 tin đang mở có hạn T12/2026 (4), T1/2027 (3), T2 (3), T3 (1), T6 (1). [Diễn giải] Nhu cầu ghép đội có mùa cao điểm. Tính năng nên sẵn sàng trước tháng 6 và tháng 9.
6. **Tin test lộ ra ngoài trang công khai.** [Đo] Trong dữ liệu có 9 tin test, tổng 2.280 lượt xem. Lúc thu, 2/14 tin "Open" là tin test. Sáng 18/12, ba thẻ đầu danh sách trang chủ đều là tin test (HT Test 1, testing2, mega cooking), và 2/3 mục "Upcoming Deadlines" cũng là tin test (ảnh 01).
7. **Văn bản cho AI đọc khá ngắn.** [Đo] Mô tả dài trung vị 511 ký tự. Phần luật (mô tả vòng thi, luật, điều khoản) dài trung vị 613 ký tự. Tin nào cũng có ít nhất một ít văn bản. [Diễn giải] AI phải suy vai từ khoảng 100–200 từ. Thể lệ đầy đủ thường nằm ở link ngoài, nên gợi ý cần ghi rõ mức độ tự tin.

### Quan sát phụ, chưa đủ để kết luận

- **Bộ lọc CATEGORIES hiện 0.** Ảnh chụp riêng của đội lúc 17/12 23:35 cho thấy mọi danh mục đều hiện 0, trong khi API `/competitions/count` trả về 111, 129, 16, 29… Đến 18/12 09:05 thì không tái hiện được: bộ lọc hiện đúng số (ảnh 01). Có thể chỉ là lỗi thứ tự tải; mức ưu tiên thấp.
- **Link rút gọn `/c/<mã>`.** Thử 4 link: 2 link của cuộc thi nằm ở trang 1 danh sách thì mở được bảng chi tiết; 2 link của cuộc thi nằm ngoài trang 1 (F.I.R.E và iF DESIGN) chỉ đưa về trang chủ, không mở chi tiết. Mẫu quá nhỏ để kết luận nhưng nên kiểm tra, vì đây là link BTC hay chia sẻ.

---

## 5. Giới hạn của số liệu

- **Lượt xem** là bộ đếm của nền tảng. Không rõ có loại lượt trùng hay bot hay không. Lượt xem của MIT $50K tăng từ 5.234 lên 5.272 trong lúc đội khảo sát (17/12, 23:28 → 23:36). Một phần trong đó có thể do chính các lần mở trang của đội; script census không gọi endpoint chi tiết.
- **Đội trong pool** chỉ đo việc ghép đội *trên hustly*. Sinh viên có thể tìm đồng đội qua nhóm Facebook hoặc form của BTC, nên con số này đo mức dùng tính năng, không đo nhu cầu.
- Ý nghĩa của `totalParticipants` là do đội suy ra: nó khớp số người trong pool ở 215/216 tin và trùng nhãn "in team matching" trên giao diện.
- Đây là ảnh chụp tại một thời điểm. Pool của tin đã kết thúc vẫn giữ số đội, nhưng không biết những đội đó tạo lúc nào. Dữ liệu đã đổi qua đêm: sáng 18/12 bộ lọc hiện Upcoming 1, Open 15, vì testing2 chuyển sang Open.
- Danh sách tin test và danh sách 29 nhãn sai là kết quả rà thủ công, có thể còn sót. Cách phân nhóm "kỹ năng mềm" ở mục 4.4 là của đội.

---

## 6. Ảnh bằng chứng (1440×900, chụp 18/12/2026 09:05)

Ảnh có người đã được làm mờ: ảnh bìa có khuôn mặt, ảnh sự kiện, avatar, tên đội.

| File | Nội dung |
|---|---|
| [public-01-home-trending-and-test-listings.png](../evidence/public-01-home-trending-and-test-listings.png) | Trang chủ: Trending "MIT $50K · 5.4K views • 1 in team matching"; ba thẻ đầu danh sách là tin test; 2/3 mục Upcoming Deadlines là tin test; cuộc thi nghệ thuật mang chip "Hackathon". |
| [public-02-mit-50k-pool-1-team.png](../evidence/public-02-mit-50k-pool-1-team.png) | Pool ghép đội MIT $50K (đội 3–5 người): "1 of 1 teams", đội duy nhất còn "4 open", thẻ Looking for là Data Analysis, Coding, Execution. |
| [public-03-art-contest-labelled-hackathon.png](../evidence/public-03-art-contest-labelled-hackathon.png) | Cuộc thi nghệ thuật "Đôi Cánh Của Trái Đất", "Team 1 (solo)", mang nhãn Hackathon và vẫn có nút "Find teammates". |
| [public-04-if-design-labelled-research-paper.png](../evidence/public-04-if-design-labelled-research-paper.png) | iF DESIGN STUDENT AWARD 2027, một giải thiết kế, mang nhãn "Research / Paper". |
| [public-05-earth-prize-pool-empty.png](../evidence/public-05-earth-prize-pool-empty.png) | The Earth Prize 2027 (đội 1–5 người, 1.267 lượt xem, đang mở đăng ký): pool "0 of 0 teams". |
