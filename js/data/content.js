// 3D 디지털 독도 전시관 — 전시 콘텐츠 (7개국어)
// · 모든 문구는 {ko, en, ja, zh, vi, id, es} 7개 언어로 제공합니다.
// · 공식 로고·지회 사진은 무단 복제하지 않으며, 관리자 페이지의 [승인본 교체] 슬롯으로만 반영됩니다.
const T = (ko, en, ja, zh, vi, id, es) => ({ ko, en, ja, zh, vi, id, es });

export const EXHIBIT_TITLE = T(
  '3D 디지털 독도 전시관',
  '3D Digital Dokdo Exhibition Hall',
  '3Dデジタル独島展示館',
  '3D数字独岛展览馆',
  'Phòng trưng bày số 3D Dokdo',
  'Galeri Pameran Digital 3D Dokdo',
  'Sala de Exposición Digital 3D de Dokdo'
);
export const ORG_NAME = T(
  '(사)영토지킴이 독도사랑회 의왕지회',
  'Dokdo Love Association, Uiwang Branch',
  '社団法人 領土守り隊 独島愛好会 義王支部',
  '(社)领土守护者 独岛热爱会 义王分会',
  'Hội Yêu Dokdo — Chi hội Uiwang',
  'Asosiasi Cinta Dokdo — Cabang Uiwang',
  'Asociación Amor por Dokdo — Sucursal Uiwang'
);

export const ZONES = [
  {
    id: 'history', icon: '📜', color: '#9a6a2f', floor: '#c79a5b',
    travel: [-13.0, 0.0], look: [-16.8, 3.0, 0.0],
    title: T('독도 역사관', 'Dokdo History Hall', '独島歴史館', '独岛历史馆', 'Lịch sử Dokdo', 'Sejarah Dokdo', 'Sala de Historia de Dokdo'),
    desc: T(
      '신라 이사부부터 대한제국 칙령 제41호, 광복, 오늘까지 — 고지도와 1차 사료로 독도의 역사를 따라갑니다.',
      'From Silla’s Isabu and Imperial Decree No. 41 to liberation and today — follow Dokdo’s history through old maps and primary sources.',
      '新羅の異斯夫から大韓帝国勅令第41号、光復、今日まで — 古地図と一次史料で独島の歴史をたどります。',
      '从新罗异斯夫到大韩帝国第41号敕令、光复乃至今天——用古地图和一手史料追溯独岛的历史。',
      'Từ tướng Isabu thời Tân La, Sắc lệnh số 41, giải phóng đến hôm nay — theo dấu lịch sử Dokdo qua bản đồ cổ và tư liệu gốc.',
      'Dari Isabu di Silla, Dekrit No. 41, kemerdekaan, hingga kini — telusuri sejarah Dokdo lewat peta kuno dan sumber primer.',
      'Desde Isabu de Silla y el Decreto N.º 41 hasta la liberación y hoy: recorre la historia de Dokdo con mapas antiguos y fuentes primarias.'
    ),
  },
  {
    id: 'eco', icon: '🌊', color: '#0e6ba8', floor: '#5fb2e0',
    travel: [13.0, 0.0], look: [16.8, 3.0, 0.0],
    title: T('생태·지리관', 'Ecology & Geography Hall', '生態・地理館', '生态·地理馆', 'Sinh thái & Địa lý', 'Ekologi & Geografi', 'Sala de Ecología y Geografía'),
    desc: T(
      '동도·서도 89개 바위섬, 등대, 강치, 괭이갈매기와 독도 식물 — 살아 숨 쉬는 독도의 자연을 만납니다.',
      'Dongdo, Seodo and 89 rocky islets, the lighthouse, sea lions, gulls and Dokdo plants — meet the living nature of Dokdo.',
      '東島・西島と89の岩島、灯台、ニホンアシカ、ウミネコと独島の植物 — 息づく独島の自然に出会います。',
      '东岛、西岛与89座岩礁，灯塔、海狮、黑尾鸥与独岛植物——遇见生机勃勃的独岛自然。',
      'Đông đảo, Tây đảo và 89 đảo đá, hải đăng, sư tử biển, mòng biển và thực vật Dokdo — khám phá thiên nhiên sống động của Dokdo.',
      'Dongdo, Seodo dan 89 pulau batu, mercusuar, singa laut, camar, dan tanaman Dokdo — temui alam Dokdo yang hidup.',
      'Dongdo, Seodo y 89 islotes rocosos, el faro, leones marinos, gaviotas y plantas de Dokdo: conoce la naturaleza viva de Dokdo.'
    ),
  },
  {
    id: 'uiwang', icon: '🤝', color: '#b8860b', floor: '#e2b84f',
    travel: [-8.0, 10.2], look: [-8.0, 3.0, 12.9],
    title: T('의왕지회 활동 갤러리', 'Uiwang Branch Gallery', '義王支部 活動ギャラリー', '义王分会活动画廊', 'Phòng trưng bày Chi hội Uiwang', 'Galeri Cabang Uiwang', 'Galería de la Sucursal Uiwang'),
    desc: T(
      '2022년 출범, 2025년 독도 탐방, 찾아가는 독도 디지털 체험관, 독도수호 최우수지자체 수상, 장학금 전달식까지.',
      'Founded in 2022, the 2025 Dokdo visit, the visiting digital experience center, the top local government award, and scholarship ceremonies.',
      '2022年の発足、2025年の独島訪問、「出前 独島デジタル体験館」、独島守護優秀自治体受賞、奨学金伝達式まで。',
      '2022年成立、2025年独岛探访、流动独岛数字体验馆、独岛守护最优自治团体获奖、奖学金颁发仪式。',
      'Thành lập năm 2022, chuyến thăm Dokdo năm 2025, phòng trải nghiệm số lưu động, giải thưởng địa phương xuất sắc và trao học bổng.',
      'Berdiri 2022, kunjungan Dokdo 2025, pusat pengalaman digital keliling, penghargaan daerah terbaik, hingga penyerahan beasiswa.',
      'Fundación en 2022, visita a Dokdo en 2025, centro digital itinerante, premio al mejor gobierno local y entrega de becas.'
    ),
  },
  {
    id: 'cert', icon: '🎓', color: '#6b46a8', floor: '#a98be0',
    travel: [8.6, 10.2], look: [8.6, 3.0, 12.9],
    title: T('명예 관람 인증서 & 방명록', 'Certificate & Guestbook', '名誉観覧証・芳名録', '名誉参观证书·留言簿', 'Chứng nhận & Sổ lưu bút', 'Sertifikat & Buku Tamu', 'Certificado y Libro de Visitas'),
    desc: T(
      '이름과 소속을 넣어 명예 관람 인증서를 그림 파일로 저장하고, 독도에 대한 응원 한마디를 방명록에 남겨 보세요.',
      'Enter your name and organization to save a Certificate of Honorary Visit as an image file, and leave a cheer for Dokdo in the guestbook.',
      '名前と所属を入れて名誉観覧証を画像ファイルで保存し、独島への応援メッセージを芳名録に残しましょう。',
      '输入姓名和所属，即可将荣誉参观证书保存为图片文件，并在留言簿上留下对独岛的应援。',
      'Nhập tên và đơn vị để lưu Chứng nhận Danh dự thành tệp hình ảnh, và để lại lời cổ vũ cho Dokdo trong sổ lưu bút.',
      'Masukkan nama dan instansi untuk menyimpan Sertifikat Kunjungan Kehormatan sebagai berkas gambar, dan tinggalkan pesan dukungan untuk Dokdo di buku tamu.',
      'Ingresa tu nombre y entidad para guardar un Certificado de Visita Honorífica como archivo de imagen y deja un mensaje de apoyo a Dokdo en el libro de visitas.'
    ),
  },
];
export const ZONE_MAP = Object.fromEntries(ZONES.map((z) => [z.id, z]));

// ---------------- 독도 역사관 (8개 타임라인 패널) ----------------
export const HISTORY = [
  {
    id: 'h512', era: '512', accent: '#9a6a2f', img: './assets/photos/east-isle.jpg',
    title: T('512년 이사부, 우산국을 복속하다', '512 — Isabu brings Usan-guk under Silla', '512年 異斯夫、于山国を服属させる', '512年 异斯夫收复于山国', 'Năm 512 — Isabu thu phục Usan-guk', '512 — Isabu menundukkan Usan-guk', '512 — Isabu somete a Usan-guk'),
    body: T(
      '《삼국사기》에는 신라 지증왕 13년(512) 이사부가 우산국을 정벌해 항복을 받았다고 기록합니다. 우산국은 울릉도와 독도를 아우른 해상 세력으로, 독도가 우리 역사에 처음 등장하는 기록입니다.',
      'The Samguk Sagi records that in 512 (the 13th year of King Jijeung of Silla), Isabu conquered Usan-guk. Usan-guk was a maritime state covering Ulleungdo and Dokdo — the earliest record of Dokdo in Korean history.',
      '「三国史記」には、新羅の智証王13年（512年）に異斯夫が于山国を征伐し降伏させたと記されています。于山国は鬱陵島と独島を治めた海上勢力で、独島が韓国の歴史に初めて登場する記録です。',
      '《三国史记》记载，新罗智证王十三年（512年），异斯夫征伐于山国并使其归降。于山国是统辖郁陵岛与独岛的海上势力，这是独岛在韩国历史上最早的记录。',
      'Sử liệu Samguk Sagi ghi rằng năm 512 (năm thứ 13 đời vua Jijeung của Tân La), tướng Isabu đã chinh phục Usan-guk. Usan-guk là một thế lực hàng hải gồm Ulleungdo và Dokdo — ghi chép sớm nhất về Dokdo trong lịch sử Hàn Quốc.',
      'Samguk Sagi mencatat bahwa pada tahun 512 (tahun ke-13 Raja Jijeung dari Silla), Jenderal Isabu menaklukkan Usan-guk. Usan-guk adalah kekuatan maritim yang mencakup Ulleungdo dan Dokdo — catatan paling awal tentang Dokdo dalam sejarah Korea.',
      'El Samguk Sagi registra que en el año 512 (año 13 del rey Jijeung de Silla), el general Isabu conquistó Usan-guk. Usan-guk era un poder marítimo que abarcaba Ulleungdo y Dokdo: el registro más antiguo de Dokdo en la historia de Corea.'
    ),
  },
  {
    id: 'h1530', era: '1530', accent: '#9a6a2f', img: './assets/photos/old-map.jpg', creditKey: 'old-map',
    title: T('조선 지도에 그려진 우산도', 'Usando drawn on a Joseon map', '朝鮮の地図に描かれた于山島', '朝鲜地图上绘制的于山岛', 'Đảo Usando trên bản đồ triều Joseon', 'Usando tergambar di peta Dinasti Joseon', 'Usando dibujado en un mapa de Joseon'),
    body: T(
      '1432년 《세종실록지리지》는 울릉도와 우산도가 서로 멀지 않아 바라볼 수 있다고 적었고, 1530년 《신증동국여지승람》의 팔도총도에는 울릉도 곁에 우산도(于山島)가 그려져 있습니다. 조선 정부가 독도를 줄곧 우리 영토로 인식했음을 보여 줍니다.',
      'The 1432 Sejong Sillok Jiriji notes that Ulleungdo and Usando are close enough to see each other, and the 1530 Paldochongdo map in the Sinjeung Dongguk Yeoji Seungnam shows Usando beside Ulleungdo — evidence that Joseon consistently regarded Dokdo as Korean territory.',
      '1432年の「世宗実録地理志」は鬱陵島と于山島が互いに見えるほど近いと記し、1530年の「新増東国輿地勝覧」八道総図には鬱陵島のそばに于山島が描かれています。朝鮮政府が独島を一貫して自国の領土と認識していたことを示します。',
      '1432年《世宗实录地理志》记载郁陵岛与于山岛相距不远、可以相望；1530年《新增东国舆地胜览》的八道总图在郁陵岛旁绘有于山岛，表明朝鲜政府一贯将独岛视为本国领土。',
      'Sách Sejong Sillok Jiriji (1432) ghi rằng Ulleungdo và Usando gần nhau đến mức nhìn thấy nhau; bản đồ Paldochongdo trong Sinjeung Dongguk Yeoji Seungnam (1530) vẽ Usando bên cạnh Ulleungdo — cho thấy triều Joseon luôn coi Dokdo là lãnh thổ của mình.',
      'Sejong Sillok Jiriji (1432) mencatat Ulleungdo dan Usando cukup dekat untuk saling terlihat, dan peta Paldochongdo dalam Sinjeung Dongguk Yeoji Seungnam (1530) menggambarkan Usando di samping Ulleungdo — bukti bahwa Joseon selalu menganggap Dokdo sebagai wilayahnya.',
      'El Sejong Sillok Jiriji (1432) señala que Ulleungdo y Usando están lo bastante cerca para verse, y el mapa Paldochongdo del Sinjeung Dongguk Yeoji Seungnam (1530) dibuja Usando junto a Ulleungdo: prueba de que Joseon consideró siempre a Dokdo como territorio propio.'
    ),
  },
  {
    id: 'h1900', era: '1900', accent: '#9a6a2f', img: './assets/photos/seodo.jpg',
    title: T('대한제국 칙령 제41호', 'Imperial Decree No. 41', '大韓帝国 勅令第41号', '大韩帝国 敕令第41号', 'Sắc lệnh Hoàng gia số 41', 'Dekrit Kekaisaran No. 41', 'Decreto Imperial N.º 41'),
    body: T(
      '1900년 10월 25일, 고종 황제는 칙령 제41호로 울도군(울릉도)을 설치하고 그 관할 구역을 ‘울릉전도·죽도·석도’로 정했습니다. 여기서 석도가 바로 독도이며, 10월 25일 ‘독도의 날’의 기원이기도 합니다.',
      'On 25 October 1900, Emperor Gojong issued Imperial Decree No. 41, establishing Uldo-gun (Ulleungdo) and placing ‘Ulleungdo, Jukdo and Seokdo’ under its jurisdiction. Seokdo is Dokdo — the origin of Dokdo Day, 25 October.',
      '1900年10月25日、高宗皇帝は勅令第41号で鬱島郡（鬱陵島）を設置し、管轄区域を「鬱陵全島・竹島・石島」と定めました。この石島が独島であり、10月25日「独島の日」の由来でもあります。',
      '1900年10月25日，高宗皇帝颁布第41号敕令，设立郁岛郡（郁陵岛），规定其管辖区域为“郁陵全岛、竹岛、石岛”。这里的石岛就是独岛，也是10月25日“独岛日”的由来。',
      'Ngày 25 tháng 10 năm 1900, Hoàng đế Gojong ban Sắc lệnh số 41, lập huyện Uldo (Ulleungdo) và quy định khu vực quản lý gồm ‘Ulleungdo, Jukdo và Seokdo’. Seokdo chính là Dokdo — nguồn gốc của Ngày Dokdo 25/10.',
      'Pada 25 Oktober 1900, Kaisar Gojong mengeluarkan Dekrit No. 41, membentuk Uldo-gun (Ulleungdo) dengan wilayah hukum ‘Ulleungdo, Jukdo, dan Seokdo’. Seokdo adalah Dokdo — asal Hari Dokdo 25 Oktober.',
      'El 25 de octubre de 1900, el emperador Gojong promulgó el Decreto Imperial N.º 41, que creó Uldo-gun (Ulleungdo) y puso bajo su jurisdicción ‘Ulleungdo, Jukdo y Seokdo’. Seokdo es Dokdo: el origen del Día de Dokdo, el 25 de octubre.'
    ),
  },
  {
    id: 'h1906', era: '1906', accent: '#9a6a2f', img: './assets/photos/doc-1906.jpg', creditKey: 'doc-1906',
    title: T('울릉군수 심흥택의 보고', 'Magistrate Sim Heung-taek’s report', '鬱陵郡守 沈興澤の報告', '郁陵郡守沈兴泽的报告', 'Báo cáo của Huyện trưởng Sim Heung-taek', 'Laporan Bupati Sim Heung-taek', 'Informe del gobernador Sim Heung-taek'),
    body: T(
      '1905년 일본이 시마네현 고시로 독도를 불법 편입한 뒤, 이듬해 울릉군수 심흥택은 ‘본군 소속 독도’라는 내용의 보고서를 올렸습니다. 대한제국 정부가 독도를 자기 땅으로 알고 있었음을 보여 주는 1차 사료입니다.',
      'After Japan illegally incorporated Dokdo by a Shimane Prefecture notice in 1905, Ulleung magistrate Sim Heung-taek reported the following year on ‘Dokdo, belonging to this county’. It is primary evidence that the Korean Empire knew Dokdo as its own territory.',
      '1905年に日本が島根県告示で独島を不法に編入した翌年、鬱陵郡守・沈興澤は「本郡所属の独島」と記した報告書を提出しました。大韓帝国政府が独島を自国の領土と認識していたことを示す一次史料です。',
      '1905年日本以岛根县告示非法将独岛编入后，次年郁陵郡守沈兴泽上呈了写有“本郡所属独岛”的报告书，是证明大韩帝国政府视独岛为本国领土的一手史料。',
      'Sau khi Nhật Bản bất hợp pháp sáp nhập Dokdo bằng thông báo của tỉnh Shimane năm 1905, năm sau Huyện trưởng Ulleung Sim Heung-taek đã báo cáo về ‘Dokdo thuộc huyện này’. Đây là tư liệu gốc cho thấy triều đại Đại Hàn đế quốc biết Dokdo là đất của mình.',
      'Setelah Jepang secara ilegal memasukkan Dokdo melalui pemberitahuan Prefektur Shimane tahun 1905, Bupati Ulleung Sim Heung-taek melaporkan pada tahun berikutnya tentang ‘Dokdo, milik distrik ini’. Ini bukti primer bahwa Kekaisaran Korea mengenal Dokdo sebagai wilayahnya.',
      'Tras la incorporación ilegal de Dokdo por Japón mediante un aviso de la prefectura de Shimane en 1905, el gobernador de Ulleung, Sim Heung-taek, informó al año siguiente sobre ‘Dokdo, perteneciente a este condado’: prueba primaria de que el Imperio de Corea sabía que Dokdo era suyo.'
    ),
  },
  {
    id: 'h1946', era: '1946', accent: '#9a6a2f', img: './assets/photos/flag-sea.jpg',
    title: T('광복과 SCAPIN-677', 'Liberation and SCAPIN-677', '光復とSCAPIN-677', '光复与SCAPIN-677', 'Giải phóng và SCAPIN-677', 'Kemerdekaan dan SCAPIN-677', 'Liberación y SCAPIN-677'),
    body: T(
      '1945년 광복으로 일제의 지배에서 벗어났고, 1946년 1월 29일 연합국 최고사령관 지령 제677호(SCAPIN-677)는 독도를 한국의 행정 관할에서 제외할 섬들에 넣지 않았습니다. 독도가 대한민국 영토임을 다시 확인한 국제 문서입니다.',
      'Liberation came in 1945, and on 29 January 1946, SCAPIN-677 (Supreme Commander for the Allied Powers Instruction Note No. 677) did not include Dokdo among the islands excluded from Korean administrative jurisdiction — an international document reaffirming Dokdo as Korean territory.',
      '1945年の光復で日本の支配から脱し、1946年1月29日の連合国最高司令官指令第677号（SCAPIN-677）は独島を韓国の行政管轄から除外する島に含めませんでした。独島が大韓民国の領土であることを再確認した国際文書です。',
      '1945年光复后，1946年1月29日盟军最高司令官指令第677号（SCAPIN-677）没有把独岛列入排除在韩国行政管辖之外的岛屿之中，是再次确认独岛为大韩民国领土的国际文件。',
      'Năm 1945 đất nước giải phóng; ngày 29/1/1946, Chỉ thị số 677 của Tổng Tư lệnh Đồng minh (SCAPIN-677) đã không đưa Dokdo vào danh sách các đảo bị loại khỏi quyền quản lý hành chính của Hàn Quốc — văn kiện quốc tế khẳng định Dokdo là lãnh thổ Hàn Quốc.',
      'Kemerdekaan diraih pada 1945, dan pada 29 Januari 1946 SCAPIN-677 (Instruksi Panglima Tertinggi Sekutu No. 677) tidak memasukkan Dokdo ke dalam pulau-pulau yang dikecualikan dari yurisdiksi administratif Korea — dokumen internasional yang menegaskan Dokdo sebagai wilayah Korea.',
      'La liberación llegó en 1945 y, el 29 de enero de 1946, la SCAPIN-677 (Nota de Instrucción N.º 677 del Comandante Supremo de las Potencias Aliadas) no incluyó a Dokdo entre las islas excluidas de la jurisdicción administrativa de Corea: un documento internacional que reafirma a Dokdo como territorio coreano.'
    ),
  },
  {
    id: 'h1954', era: '1954', accent: '#9a6a2f', img: './assets/photos/sunrise-ship.jpg',
    title: T('독도경비대 상주 시작', 'Dokdo Guard Station established', '独島警備隊の常駐開始', '独岛警备队常驻开始', 'Đội Cảnh vệ Dokdo thường trực', 'Pasukan Penjaga Dokdo bermukim', 'Se establece la guardia de Dokdo'),
    body: T(
      '1954년 독도경비대가 상주하면서 독도의 우리 영토 수호가 오늘까지 이어지고 있습니다. 같은 해 독도 등대도 첫 불을 밝혀 대한민국 동쪽 끝 바다를 비추기 시작했습니다.',
      'In 1954 the Dokdo Guard began staying on the island, and Korea’s protection of Dokdo has continued ever since. The same year, Dokdo Lighthouse was first lit, shining over Korea’s easternmost sea.',
      '1954年に独島警備隊が常駐を始め、独島の領土守護は今日まで続いています。同じ年、独島灯台も初めて灯りをともし、大韓民国の東端の海を照らし始めました。',
      '1954年独岛警备队开始常驻，守护独岛领土的努力延续至今。同年独岛灯塔首次点亮，照亮了大韩民国最东端的海域。',
      'Năm 1954, Đội Cảnh vệ Dokdo bắt đầu đóng quân thường trực và việc bảo vệ Dokdo kéo dài đến ngày nay. Cùng năm, Hải đăng Dokdo cũng thắp sáng lần đầu, soi rọi vùng biển cực đông của Hàn Quốc.',
      'Pada 1954, Pasukan Penjaga Dokdo mulai bermukim dan penjagaan Dokdo berlanjut hingga kini. Pada tahun yang sama, Mercusuar Dokdo pertama kali dinyalakan, menerangi laut paling timur Korea.',
      'En 1954 se estableció la guardia permanente de Dokdo y la defensa coreana de la isla continúa hasta hoy. Ese mismo año, el faro de Dokdo se encendió por primera vez, iluminando el mar más oriental de Corea.'
    ),
  },
  {
    id: 'h1982', era: '1982', accent: '#9a6a2f', img: './assets/photos/seagull.jpg',
    title: T('천연기념물 제336호 독도', 'Natural Monument No. 336', '天然記念物第336号 独島', '天然纪念物第336号 独岛', 'Di tích Thiên nhiên số 336', 'Monumen Alam No. 336', 'Monumento Natural N.º 336'),
    body: T(
      '1982년 독도는 천연기념물 제336호로 지정되어 자연 생태계와 경관, 지질을 함께 보호받고 있습니다. 괭이갈매기 번식지와 독도해국·땅채송화 같은 식물이 함께 살아갑니다.',
      'In 1982 Dokdo was designated Natural Monument No. 336, protecting its ecosystem, landscape and geology together. Black-tailed gull colonies and plants such as Dokdo asters and sedum thrive here.',
      '1982年、独島は天然記念物第336号に指定され、生態系・景観・地質が一体で保護されています。ウミネコの繁殖地や独島ハギク・マツナ類などの植物が暮らしています。',
      '1982年独岛被指定为天然纪念物第336号，其自然生态、景观与地质一并得到保护。黑尾鸥繁殖地以及独立海菊、佛甲草等植物在这里生长。',
      'Năm 1982, Dokdo được công nhận Di tích Thiên nhiên số 336, bảo vệ hệ sinh thái, cảnh quan và địa chất. Nơi đây có các đàn mòng biển đuôi đen và thực vật như cúc Dokdo, cỏ sedum.',
      'Pada 1982 Dokdo ditetapkan sebagai Monumen Alam No. 336, melindungi ekosistem, lanskap, dan geologinya. Koloni camar ekor-hitam dan tanaman seperti aster Dokdo serta sedum tumbuh di sini.',
      'En 1982 Dokdo fue declarado Monumento Natural N.º 336, protegiendo su ecosistema, paisaje y geología. Aquí viven colonias de gaviotas y plantas como los ásteres de Dokdo y el sedum.'
    ),
  },
  {
    id: 'h2010', era: '2010', accent: '#9a6a2f', img: './assets/photos/satellite.jpg',
    title: T('독도 영토주권 수호 법률 제정', 'Law on Dokdo Sovereignty enacted', '独島領土主権守護法の制定', '独岛领土主权守护法制定', 'Ban hành Luật bảo vệ chủ quyền Dokdo', 'Undang-undang Kedaulatan Dokdo', 'Ley de soberanía sobre Dokdo'),
    body: T(
      '2010년 「독도 등 영토주권 수호 및 생태계 보전에 관한 법률」이 제정되어 독도의 영토 주권과 생태계를 국가 차원에서 지키는 제도적 기반이 마련되었습니다. 오늘날 독도는 2,000여 종의 생물이 살아가는 대한민국 영토 최동단의 섬입니다.',
      'In 2010, the Act on the Protection of Territorial Sovereignty and Ecosystem of Dokdo was enacted, giving national legal ground to protect Dokdo’s sovereignty and ecology. Today Dokdo is Korea’s easternmost island, home to some 2,000 species.',
      '2010年に「独島等の領土主権守護及び生態系保全に関する法律」が制定され、独島の主権と生態系を国レベルで守る制度基盤が整いました。今、独島は約2,000種の生き物が暮らす韓国最東端の島です。',
      '2010年《独岛等领土主权守护及生态系保全相关法律》制定，为国家层面守护独岛主权与生态提供了制度基础。如今独岛是约2000种生物栖息的韩国最东端岛屿。',
      'Năm 2010, Luật về bảo vệ chủ quyền lãnh thổ và hệ sinh thái Dokdo được ban hành, tạo cơ sở pháp lý quốc gia bảo vệ chủ quyền và sinh thái Dokdo. Ngày nay Dokdo là đảo cực đông của Hàn Quốc với khoảng 2.000 loài sinh vật.',
      'Pada 2010, Undang-Undang tentang Perlindungan Kedaulatan Wilayah dan Ekosistem Dokdo disahkan, memberikan dasar hukum nasional untuk menjaga kedaulatan dan ekologi Dokdo. Kini Dokdo adalah pulau paling timur Korea dengan sekitar 2.000 spesies.',
      'En 2010 se promulgó la Ley sobre la Protección de la Soberanía Territorial y el Ecosistema de Dokdo, base jurídica nacional para proteger su soberanía y ecología. Hoy Dokdo es la isla más oriental de Corea y alberga unas 2.000 especies.'
    ),
  },
];

// ---------------- 생태 · 지리관 (6개 패널) ----------------
export const ECOLOGY = [
  {
    id: 'e_dongseo', accent: '#0e6ba8', img: './assets/photos/dongdo.jpg', extra: './assets/photos/seodo.jpg',
    tag: T('지리', 'Geography', '地理', '地理', 'Địa lý', 'Geografi', 'Geografía'),
    title: T('동도와 서도, 89개의 바위섬', 'Dongdo, Seodo and 89 rocky islets', '東島・西島と89の岩島', '东岛、西岛与89座岩礁', 'Đông đảo, Tây đảo và 89 đảo đá', 'Dongdo, Seodo, dan 89 pulau batu', 'Dongdo, Seodo y 89 islotes'),
    body: T(
      '독도는 동쪽의 동도와 서쪽의 서도, 그리고 89개의 부속 도서로 이루어져 있습니다. 행정구역은 경상북도 울릉군 울릉읍 독도리이며, 울릉도에서 동남쪽으로 87.4km 떨어진 대한민국 영토 최동단입니다.',
      'Dokdo consists of Dongdo in the east, Seodo in the west, and 89 attached islets. Administratively it belongs to Dokdo-ri, Ulleung-eup, Ulleung-gun, Gyeongsangbuk-do — Korea’s easternmost territory, 87.4 km southeast of Ulleungdo.',
      '独島は東の東島、西の西島、そして89の付属島嶼からなります。行政区域は慶尚北道鬱陵郡鬱陵邑独島里で、鬱陵島から南東へ87.4km離れた大韓民国最東端の領土です。',
      '独岛由东侧的东岛、西侧的西岛以及89座附属岛屿组成。行政区域为庆尚北道郁陵郡郁陵邑独岛里，是距郁陵岛东南87.4公里的大韩民国最东端领土。',
      'Dokdo gồm Đông đảo ở phía đông, Tây đảo ở phía tây và 89 đảo phụ cận. Về hành chính, đảo thuộc Dokdo-ri, Ulleung-eup, Ulleung-gun, Gyeongsangbuk-do — lãnh thổ cực đông của Hàn Quốc, cách Ulleungdo 87,4 km về phía đông nam.',
      'Dokdo terdiri dari Dongdo di timur, Seodo di barat, dan 89 pulau kecil di sekitarnya. Secara administratif termasuk Dokdo-ri, Ulleung-eup, Ulleung-gun, Gyeongsangbuk-do — wilayah paling timur Korea, 87,4 km tenggara Ulleungdo.',
      'Dokdo está formado por Dongdo al este, Seodo al oeste y 89 islotes anexos. Administrativamente pertenece a Dokdo-ri, Ulleung-eup, Ulleung-gun, Gyeongsangbuk-do: el territorio más oriental de Corea, a 87,4 km al sureste de Ulleungdo.'
    ),
  },
  {
    id: 'e_lighthouse', accent: '#0e6ba8', img: './assets/photos/lighthouse.jpg', extra: './assets/photos/facilities.jpg',
    tag: T('지리', 'Geography', '地理', '地理', 'Địa lý', 'Geografi', 'Geografía'),
    title: T('독도 등대와 해양 시설', 'Dokdo Lighthouse and facilities', '独島灯台と海洋施設', '独岛灯塔与海洋设施', 'Hải đăng Dokdo và các công trình', 'Mercusuar dan fasilitas Dokdo', 'Faro de Dokdo y sus instalaciones'),
    body: T(
      '동도 정상에는 1954년 첫 불을 밝힌 독도 등대가 서 있고, 경비대 숙소·헬기장·선착장 등이 자리합니다. 독도 등대는 대한민국 동쪽 끝 바다를 비추는 이정표입니다.',
      'On top of Dongdo stands Dokdo Lighthouse, first lit in 1954, together with the guard post, helipad and docking facilities. The lighthouse is the beacon of Korea’s easternmost sea.',
      '東島の頂上には1954年に初めて灯りをともした独島灯台が立ち、警備隊宿舎・ヘリポート・船着場などがあります。独島灯台は大韓民国の東端の海を照らす道しるべです。',
      '东岛顶部矗立着1954年首次点亮的独岛灯塔，还有警备队宿舍、直升机坪和码头等设施。独岛灯塔照亮大韩民国最东端的海域。',
      'Trên đỉnh Đông đảo là Hải đăng Dokdo được thắp sáng lần đầu năm 1954, cùng doanh trại cảnh vệ, sân bay trực thăng và bến tàu. Hải đăng là cột mốc soi sáng vùng biển cực đông của Hàn Quốc.',
      'Di puncak Dongdo berdiri Mercusuar Dokdo yang pertama kali dinyalakan pada 1954, bersama barak penjaga, helipad, dan dermaga. Mercusuar ini menjadi penanda laut paling timur Korea.',
      'En la cima de Dongdo se alza el faro de Dokdo, encendido por primera vez en 1954, junto con el cuartel de la guardia, el helipuerto y el embarcadero. El faro guía el mar más oriental de Corea.'
    ),
  },
  {
    id: 'e_rock', accent: '#0e6ba8', img: './assets/photos/sea-stack.jpg', extra: './assets/photos/sea-cave.jpg',
    tag: T('지질', 'Geology', '地質', '地质', 'Địa chất', 'Geologi', 'Geología'),
    title: T('촛대바위·코끼리바위, 신비의 바위섬', 'Candlestick Rock, Elephant Rock and sea caves', '燭台岩・象岩、神秘の岩島', '烛台岩、大象岩与神秘岩岛', 'Đá Chân nến, Đá Voi và các hang biển', 'Batu Candlestick, Batu Gajah, dan gua laut', 'Roca del Candelabro, Roca del Elefante y cuevas marinas'),
    body: T(
      '독도는 약 460만 년 전 동해 해저 화산활동으로 태어난 섬입니다. 파도와 바람이 빚어낸 촛대바위, 코끼리바위, 천장굴 같은 기암절벽이 섬을 감싸고 동도(98.6m)와 서도(168.5m)가 서로 마주 봅니다.',
      'Dokdo was born from undersea volcanic activity in the East Sea some 4.6 million years ago. Wave-carved cliffs such as Candlestick Rock, Elephant Rock and the sea cave surround the island, with Dongdo (98.6 m) and Seodo (168.5 m) facing each other.',
      '独島は約460万年前、東海の海底火山活動によって生まれた島です。波と風が刻んだ燭台岩・象岩・天井窟などの奇岩絶壁が島を囲み、東島（98.6m）と西島（168.5m）が向かい合っています。',
      '独岛约在460万年前因东海海底火山活动而诞生。海浪与风雕琢出的烛台岩、大象岩、天井窟等奇岩绝壁环绕全岛，东岛（98.6米）与西岛（168.5米）隔海相望。',
      'Dokdo ra đời từ hoạt động núi lửa dưới đáy Biển Đông khoảng 4,6 triệu năm trước. Các vách đá kỳ ảo như Đá Chân nến, Đá Voi, hang biển bao quanh đảo; Đông đảo (98,6 m) và Tây đảo (168,5 m) nhìn nhau qua eo biển nhỏ.',
      'Dokdo lahir dari aktivitas gunung berapi bawah laut di Laut Timur sekitar 4,6 juta tahun lalu. Tebing unik seperti Batu Candlestick, Batu Gajah, dan gua laut mengelilingi pulau; Dongdo (98,6 m) dan Seodo (168,5 m) saling berhadapan.',
      'Dokdo nació de la actividad volcánica submarina en el mar del Este hace unos 4,6 millones de años. Acantilados esculpidos por olas y viento, como la Roca del Candelabro, la Roca del Elefante y la cueva marina, rodean la isla, con Dongdo (98,6 m) y Seodo (168,5 m) frente a frente.'
    ),
  },
  {
    id: 'e_sealion', accent: '#0e6ba8', img: './assets/photos/sealion.jpg', creditKey: 'sealion',
    tag: T('해양 생태', 'Marine life', '海洋生態', '海洋生态', 'Sinh vật biển', 'Kehidupan laut', 'Vida marina'),
    title: T('사라진 독도 강치', 'The vanished Dokdo sea lion', '消えた独島ニホンアシカ', '消失的独岛海狮', 'Loài sư tử biển Dokdo đã biến mất', 'Singa laut Dokdo yang telah hilang', 'El león marino de Dokdo que desapareció'),
    body: T(
      '강치는 독도 바다에 무리 지어 살던 바다사자입니다. ‘가지도’라는 옛 이름은 강치(가제)가 많이 사는 섬이라는 뜻에서 비롯했지만, 20세기 초 남획으로 자취를 감췄습니다. 지금은 기억과 기록으로만 만나는 독도의 상징입니다.',
      'The gangchi was a sea lion that lived in herds around Dokdo. The old name Gajido came from the island’s abundance of gangchi, but overhunting in the early 20th century drove it away. Today it lives on as a symbol of Dokdo in memory and records.',
      'ニホンアシカは独島の海に群れで暮らしていたアシカです。「可支島」という昔の名はアシカが多く住む島に由来しますが、20世紀初頭の乱獲で姿を消しました。今は記憶と記録の中に生きる独島の象徴です。',
      '海狮是曾成群生活在独岛海域的海狮。旧名“可支岛”源于这里是海狮（加支）众多的岛屿，但20世纪初的滥捕使其销声匿迹。如今它只存在于记忆与史料中，是独岛的象征。',
      'Sư tử biển gangchi từng sống thành đàn quanh Dokdo. Tên cũ ‘Gajido’ có nghĩa là đảo có nhiều gangchi, nhưng nạn săn bắt quá mức đầu thế kỷ 20 đã khiến chúng biến mất. Ngày nay chúng chỉ còn trong ký ức và tư liệu.',
      'Singa laut gangchi hidup berkelompok di sekitar Dokdo. Nama lama Gajido berarti pulau dengan banyak gangchi, tetapi perburuan berlebihan pada awal abad ke-20 membuatnya lenyap. Kini ia hidup sebagai simbol Dokdo dalam ingatan dan catatan.',
      'El gangchi era un león marino que vivía en manadas alrededor de Dokdo. El antiguo nombre Gajido significaba isla de abundantes gangchi, pero la caza excesiva a principios del siglo XX acabó con ellos. Hoy es un símbolo de Dokdo que vive en la memoria y los registros.'
    ),
  },
  {
    id: 'e_birds', accent: '#0e6ba8', img: './assets/photos/seagull.jpg', extra: './assets/photos/plant-aster.jpg',
    tag: T('육상 생태', 'Land life', '陸上生態', '陆地生态', 'Sinh vật trên cạn', 'Kehidupan darat', 'Vida terrestre'),
    title: T('괭이갈매기와 독도 식물', 'Black-tailed gulls and Dokdo plants', 'ウミネコと独島の植物', '黑尾鸥与独岛植物', 'Mòng biển đuôi đen và thực vật Dokdo', 'Camar ekor-hitam dan tanaman Dokdo', 'Gaviotas y plantas de Dokdo'),
    body: T(
      '독도는 괭이갈매기·바다제비·슴새가 번식하는 바다새들의 보금자리이자 천연기념물 제336호입니다. 바위틈에는 독도해국과 땅채송화, 천연기념물 제538호 독도 사철나무가 꿋꿋이 자랍니다.',
      'Dokdo is a breeding ground for black-tailed gulls, fork-tailed storm petrels and streaked shearwaters, and a Natural Monument (No. 336). In rock crevices grow Dokdo asters, sedum and the Dokdo spindle tree, Natural Monument No. 538.',
      '独島はウミネコ・コシジロウミツバメ・オオミズナギドリが繁殖する海鳥の楽園で、天然記念物第336号です。岩の隙間には独島ハギクやマツナ類、天然記念物第538号の独島マサキが力強く育ちます。',
      '独岛是黑尾鸥、白额鹱和海燕繁殖的海鸟家园，也是天然纪念物第336号。岩缝间生长着独立海菊、佛甲草，以及天然纪念物第538号独岛冬青卫矛。',
      'Dokdo là nơi sinh sản của mòng biển đuôi đen, hải âu bão và chim yến biển, đồng thời là Di tích Thiên nhiên số 336. Trong kẽ đá mọc cúc Dokdo, cỏ sedum và cây vệ mao Dokdo (Di tích Thiên nhiên số 538).',
      'Dokdo adalah tempat berkembang biak camar ekor-hitam, petrel badai, dan shearwater, sekaligus Monumen Alam No. 336. Di celah bebatuan tumbuh aster Dokdo, sedum, dan pohon spindle Dokdo (Monumen Alam No. 538).',
      'Dokdo es hogar de cría de gaviotas de cola negra, petreles y pardelas, y Monumento Natural N.º 336. En las grietas de la roca crecen ásteres de Dokdo, sedum y el evónimo de Dokdo, Monumento Natural N.º 538.'
    ),
  },
  {
    id: 'e_sat', accent: '#0e6ba8', img: './assets/photos/satellite.jpg', creditKey: 'satellite',
    tag: T('위성', 'Satellite', '衛星', '卫星', 'Vệ tinh', 'Satelit', 'Satélite'),
    title: T('인공위성 아리랑 3호가 본 독도', 'Dokdo seen by the Arirang 3 satellite', '人工衛星アリラン3号が見た独島', '人造卫星阿里郎3号眼中的独岛', 'Dokdo qua vệ tinh Arirang 3', 'Dokdo dari satelit Arirang 3', 'Dokdo visto por el satélite Arirang 3'),
    body: T(
      '위성 사진에서도 동도와 서도의 두 바위섬과 주변 89개의 작은 섬이 뚜렷하게 보입니다. 독도 주변은 동한난류와 북한한류가 만나는 풍요로운 바다로, 약 2,000여 종의 생물이 살아갑니다.',
      'Even from orbit, the two rocky islands of Dongdo and Seodo and 89 tiny islets stand out clearly. The sea around Dokdo, where warm and cold currents meet, is home to some 2,000 species.',
      '衛星写真でも東島・西島の二つの岩島と周囲89の小さな島がはっきり見えます。独島周辺は暖流と寒流が出会う豊かな海で、約2,000種の生き物が暮らしています。',
      '从卫星照片中也能清晰看到东岛、西岛两座岩岛和周围89座小岛。独岛周边是暖流与寒流交汇的丰饶海域，栖息着约2000种生物。',
      'Từ ảnh vệ tinh vẫn thấy rõ hai đảo đá Đông đảo, Tây đảo và 89 đảo nhỏ xung quanh. Vùng biển Dokdo, nơi dòng biển nóng và lạnh gặp nhau, là nơi sinh sống của khoảng 2.000 loài sinh vật.',
      'Dari citra satelit pun dua pulau batu Dongdo dan Seodo serta 89 pulau kecil di sekitarnya terlihat jelas. Laut di sekitar Dokdo, pertemuan arus hangat dan dingin, dihuni sekitar 2.000 spesies.',
      'Incluso desde el satélite se distinguen con claridad las dos islas rocosas, Dongdo y Seodo, y 89 islotes menores. El mar de Dokdo, donde se encuentran corrientes cálidas y frías, alberga unas 2.000 especies.'
    ),
  },
];

// ---------------- 의왕지회 활동 갤러리 (승인본 교체 슬롯) ----------------
export const UIWANG = [
  {
    id: 'u1', slot: 'uiwang_1', num: '01', icon: '🌱', accent: '#b8860b', year: '2022',
    title: T('2022년, 의왕지회 출범', '2022 — Uiwang Branch founded', '2022年、義王支部が発足', '2022年，义王分会成立', 'Năm 2022 — Thành lập Chi hội Uiwang', '2022 — Cabang Uiwang berdiri', '2022 — Nace la Sucursal Uiwang'),
    body: T(
      '(사)영토지킴이 독도사랑회 의왕지회가 2022년 출범했습니다. 의왕시민과 함께 독도 사랑과 올바른 역사 알리기에 나섭니다.',
      'The Uiwang Branch of the Dokdo Love Association was founded in 2022, joining citizens of Uiwang to share love for Dokdo and sound history.',
      '(社)領土守り隊 独島愛好会 義王支部が2022年に発足しました。義王市民とともに独島愛と正しい歴史を伝えていきます。',
      '(社)领土守护者 独岛热爱会 义王分会于2022年成立，与义王市民一起传播对独岛的热爱和正确的历史。',
      'Chi hội Uiwang của Hội Yêu Dokdo thành lập năm 2022, cùng người dân Uiwang lan tỏa tình yêu Dokdo và lịch sử đúng đắn.',
      'Cabang Uiwang dari Asosiasi Cinta Dokdo berdiri pada 2022, bersama warga Uiwang menyebarkan cinta pada Dokdo dan sejarah yang benar.',
      'La Sucursal Uiwang de la Asociación Amor por Dokdo nació en 2022 para difundir, junto a los ciudadanos de Uiwang, el amor por Dokdo y la historia correcta.'
    ),
  },
  {
    id: 'u2', slot: 'uiwang_2', num: '02', icon: '🚢', accent: '#b8860b', year: '2025',
    title: T('2025년, 회원 41명 독도 탐방', '2025 — 41 members visit Dokdo', '2025年、会員41名が独島を訪問', '2025年，41名会员探访独岛', 'Năm 2025 — 41 hội viên thăm Dokdo', '2025 — 41 anggota berkunjung ke Dokdo', '2025 — 41 miembros visitan Dokdo'),
    body: T(
      '2025년 의왕지회 회원 41명이 직접 독도를 찾아 동도와 서도, 등대와 독도박물관을 둘러보며 독도 사랑의 마음을 새겼습니다.',
      'In 2025, 41 members of the Uiwang Branch traveled to Dokdo, exploring Dongdo, Seodo, the lighthouse and the Dokdo Museum and renewing their devotion to the island.',
      '2025年、義王支部の会員41名が独島を直接訪れ、東島・西島・灯台・独島博物館を見学し、独島への思いを新たにしました。',
      '2025年，义王分会41名会员亲赴独岛，参观东岛、西岛、灯塔与独岛博物馆，再次铭刻对独岛的热爱。',
      'Năm 2025, 41 hội viên Chi hội Uiwang đã đến thăm Dokdo, tham quan Đông đảo, Tây đảo, hải đăng và Bảo tàng Dokdo.',
      'Pada 2025, 41 anggota Cabang Uiwang berkunjung langsung ke Dokdo, menjelajahi Dongdo, Seodo, mercusuar, dan Museum Dokdo.',
      'En 2025, 41 miembros de la Sucursal Uiwang viajaron a Dokdo y recorrieron Dongdo, Seodo, el faro y el Museo de Dokdo.'
    ),
  },
  {
    id: 'u3', slot: 'uiwang_3', num: '03', icon: '📺', accent: '#b8860b', year: '2025–2026',
    title: T('찾아가는 독도 디지털 체험관', 'The visiting Dokdo Digital Experience Center', '出前 独島デジタル体験館', '流动独岛数字体验馆', 'Phòng trải nghiệm số Dokdo lưu động', 'Pusat Pengalaman Digital Dokdo keliling', 'Centro Digital de Dokdo itinerante'),
    body: T(
      '2025~2026년 「찾아가는 독도 디지털 체험관」을 운영합니다. 학교와 기관을 직접 찾아가 누구나 쉽게 독도를 체험하고 배우는 프로그램입니다.',
      'In 2025–2026 the branch runs the “Visiting Dokdo Digital Experience Center”, bringing an easy, hands-on Dokdo experience to schools and organizations.',
      '2025〜2026年、「出前 独島デジタル体験館」を運営しています。学校や機関を直接訪れ、誰もが気軽に独島を体験・学習できるプログラムです。',
      '2025~2026年运营“流动独岛数字体验馆”，走进学校和机构，让每个人都能轻松体验和学习独岛。',
      'Năm 2025–2026, chi hội vận hành “Phòng trải nghiệm số Dokdo lưu động”, đến tận trường học và cơ quan để mọi người dễ dàng trải nghiệm, học về Dokdo.',
      'Pada 2025–2026 cabang menjalankan “Pusat Pengalaman Digital Dokdo Keliling”, mendatangi sekolah dan instansi agar siapa pun mudah mengenal Dokdo.',
      'En 2025–2026 la sucursal opera el “Centro Digital de Dokdo itinerante”, que lleva la experiencia y el aprendizaje sobre Dokdo a escuelas e instituciones.'
    ),
  },
  {
    id: 'u4', slot: 'uiwang_4', num: '04', icon: '🏆', accent: '#b8860b', year: 'AWARD',
    title: T('의왕시, 독도수호 최우수지자체 수상', 'Uiwang awarded Top Local Government for Dokdo Protection', '義王市、独島守護最優秀自治体を受賞', '义王市荣获“独岛守护最优自治团体”', 'Uiwang được vinh danh là địa phương xuất sắc bảo vệ Dokdo', 'Uiwang meraih penghargaan daerah terbaik penjaga Dokdo', 'Uiwang, mejor gobierno local en defensa de Dokdo'),
    body: T(
      '의왕시가 ‘독도수호 최우수지자체’로 선정·수상했습니다. 의왕지회의 꾸준한 독도 사랑 활동이 함께 빛낸 값진 결실입니다.',
      'Uiwang was selected and awarded as the “Top Local Government for Dokdo Protection” — a proud result built together with the branch’s steady efforts for Dokdo.',
      '義王市が「独島守護最優秀自治体」に選定・受賞しました。義王支部のたゆまぬ独島愛の活動がともに輝かせた貴重な成果です。',
      '义王市被评为“独岛守护最优自治团体”并获奖，这是义王分会持之以恒的独岛热爱活动共同铸就的珍贵成果。',
      'Thành phố Uiwang được chọn và trao giải “Địa phương xuất sắc nhất trong bảo vệ Dokdo” — kết quả đáng tự hào từ những hoạt động bền bỉ của chi hội.',
      'Kota Uiwang terpilih dan meraih penghargaan “Pemerintah Daerah Terbaik Penjaga Dokdo” — hasil berharga dari kerja keras cabang selama ini.',
      'La ciudad de Uiwang fue distinguida como “Mejor gobierno local en la defensa de Dokdo”, un logro fruto del trabajo constante de la sucursal.'
    ),
  },
  {
    id: 'u5', slot: 'uiwang_5', num: '05', icon: '🎓', accent: '#b8860b', year: 'SCHOLARSHIP',
    title: T('장학금 전달식', 'Scholarship award ceremony', '奨学金伝達式', '奖学金颁发仪式', 'Lễ trao học bổng', 'Upacara penyerahan beasiswa', 'Ceremonia de entrega de becas'),
    body: T(
      '독도 사랑의 마음을 이어 가는 학생들을 위해 장학금을 전하는 뜻깊은 시간을 가졌습니다.',
      'A meaningful ceremony was held to present scholarships to students who carry on the love for Dokdo.',
      '独島を愛する心を受け継ぐ学生たちに奨学金を贈る、意義深い時間を持ちました。',
      '为延续独岛热爱之心的学生们颁发奖学金，度过了意义深远的时刻。',
      'Chi hội đã tổ chức lễ trao học bổng ý nghĩa cho các học sinh tiếp nối tình yêu Dokdo.',
      'Cabang menggelar upacara bermakna untuk memberikan beasiswa kepada siswa yang meneruskan cinta pada Dokdo.',
      'Se celebró una significativa ceremonia de entrega de becas a estudiantes que continúan el amor por Dokdo.'
    ),
  },
];

// ---------------- 사진 출처 (ⓘ 출처 모달 · 라이선스) ----------------
export const SOURCES = [
  { key: 'hero', file: 'hero.jpg', title: 'Koreanet Honorary Reporters Dokdo 01', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_01_(29851741801).jpg' },
  { key: 'dongdo', file: 'dongdo.jpg', title: 'KOCIS Dokdo Islands (4925397371)', author: 'Korea.net / Korean Culture and Information Service', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:KOCIS_Dokdo_Islands_(4925397371).jpg' },
  { key: 'dongdo-harbor', file: 'dongdo-harbor.jpg', title: 'Koreanet Honorary Reporters Dokdo 06', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_06_(29641092200).jpg' },
  { key: 'seodo', file: 'seodo.jpg', title: 'Dokdo-West-Isle', author: 'Ulleungdont', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Dokdo-West-Isle.JPG' },
  { key: 'seodo-cliffs', file: 'seodo-cliffs.jpg', title: 'Koreanet Honorary Reporters Dokdo 07', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_07_(29308543973).jpg' },
  { key: 'lighthouse', file: 'lighthouse.jpg', title: 'Dokdo-Watchtower-2', author: 'Ulleungdont', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Dokdo-Watchtower-2.JPG' },
  { key: 'sea-stack', file: 'sea-stack.jpg', title: 'Koreanet Honorary Reporters Dokdo 02', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_02_(29935054925).jpg' },
  { key: 'cliffs', file: 'cliffs.jpg', title: 'Koreanet Honorary Reporters Dokdo 04', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_04_(29935049225).jpg' },
  { key: 'sea-cave', file: 'sea-cave.jpg', title: 'Koreanet Honorary Reporters Dokdo 05', author: 'Republic of Korea (Korea.net Honorary Reporters)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Koreanet_Honorary_Reporters_Dokdo_05_(29307770254).jpg' },
  { key: 'east-isle', file: 'east-isle.jpg', title: 'Dok-do (Dong(East)-do)', author: 'Seonghan Lee', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Dok-do(Dong(East)-do).jpg' },
  { key: 'flag-sea', file: 'flag-sea.jpg', title: 'KOCIS Dokdo Islands (4925991582)', author: 'Korea.net / Korean Culture and Information Service', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:KOCIS_Dokdo_Islands_(4925991582).jpg' },
  { key: 'sunrise', file: 'sunrise.jpg', title: '독도 일출 및 일몰 (13)', author: '대한민국 국군 Republic of Korea Armed Forces', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:%EB%8F%85%EB%8F%84_%EC%9D%BC%EC%B6%9C_%EB%B0%8F_%EC%9D%BC%EB%AA%B0_(13)_(20541841839).jpg' },
  { key: 'sunrise-ship', file: 'sunrise-ship.jpg', title: '독도 일출 및 일몰 (10)', author: '대한민국 국군 Republic of Korea Armed Forces', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:%EB%8F%85%EB%8F%84_%EC%9D%BC%EC%B6%9C_%EB%B0%8F_%EC%9D%BC%EB%AA%B0_(10)_(20541842809).jpg' },
  { key: 'satellite', file: 'satellite.jpg', title: '독도(아리랑 3호) (686)', author: 'Korea Aerospace Research Institute (KARI)', license: 'KOGL Type 1 (공공누리 제1유형)', licenseUrl: 'http://www.kogl.or.kr/info/licenseType1.do', page: 'https://commons.wikimedia.org/wiki/File:%EB%8F%85%EB%8F%84(%EC%95%84%EB%A6%AC%EB%9E%91_3%ED%98%B8)_(686).jpeg' },
  { key: 'seagull', file: 'seagull.jpg', title: 'Dokdo (seagull on the rocks)', author: 'Sokyo Park', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Dokdo.jpg' },
  { key: 'plant-sedum', file: 'plant-sedum.jpg', title: '독도 땅채송화', author: 'Jocelyndurrey', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:%EB%8F%85%EB%8F%84_%EB%95%85%EC%B1%84%EC%86%A1%ED%99%94.JPG' },
  { key: 'plant-aster', file: 'plant-aster.jpg', title: '독도해국', author: 'Eunyoung seung', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:%EB%8F%85%EB%8F%84%ED%95%B4%EA%B5%AD.jpg' },
  { key: 'sealion', file: 'sealion.jpg', title: 'Live catching of Sealion in Takeshima, by Japanese fishermans', author: 'Unknown author (1934)', license: 'Public domain', licenseUrl: '', page: 'https://commons.wikimedia.org/wiki/File:Live_catching_of_Sealion_in_Takeshima,_by_Japanese_fishermans.jpg' },
  { key: 'old-map', file: 'old-map.jpg', title: 'Paldochongdo (팔도총도) — 우산도', author: '조선 시대 지도 (《신증동국여지승람》)', license: 'Public domain', licenseUrl: '', page: 'https://commons.wikimedia.org/wiki/File:Paldochongdo_dokdo.jpg' },
  { key: 'doc-1906', file: 'doc-1906.jpg', title: "Liancourt Rocks Report by Yi Myeong-nae (1906) and Bak Je-sun's Directive No. 3", author: 'Governor of Gangwon Province Yi Myeong-nae (1906)', license: 'Public domain', licenseUrl: '', page: 'https://commons.wikimedia.org/wiki/File:Liancourt_Rocks_Report_by_Yi_Myeong-nae_(1906-04-29)_and_Bak_Je-sun%27s_Directive_No._3_(1906-05-20).jpg' },
  { key: 'dokdo-1981', file: 'dokdo-1981.jpg', title: 'Dokdo (1) 1981-09-28', author: '전민조 촬영 / National Museum of Korean Contemporary History', license: 'KOGL Type 1 (공공누리 제1유형)', licenseUrl: 'http://www.kogl.or.kr/info/licenseType1.do', page: 'https://commons.wikimedia.org/wiki/File:Dokdo_(1)_1981-09-28.png' },
  { key: 'dokdo-sunset', file: 'dokdo-sunset.jpg', title: 'Dokdo in 2018', author: 'Garam', license: 'Attribution (CC BY)', licenseUrl: '', page: 'https://commons.wikimedia.org/wiki/File:Dokdo_in_2018.jpg' },
  { key: 'visitors', file: 'visitors.jpg', title: 'Dokdo-Tourists', author: 'Ulleungdont', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Dokdo-Tourists.JPG' },
  { key: 'facilities', file: 'facilities.jpg', title: 'Dokdo-Facilities', author: 'Ulleungdont', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Dokdo-Facilities.jpg' },
];
export const SOURCE_MAP = Object.fromEntries(SOURCES.map((s) => [s.key, s]));

// ---------------- 이미지 파일 경로 ----------------
export const PHOTO = {
  hero: './assets/photos/hero.jpg',
  sunset: './assets/photos/dokdo-sunset.jpg',
  dongdo: './assets/photos/dongdo.jpg',
  dongdoHarbor: './assets/photos/dongdo-harbor.jpg',
  seodo: './assets/photos/seodo.jpg',
  seodoCliffs: './assets/photos/seodo-cliffs.jpg',
  lighthouse: './assets/photos/lighthouse.jpg',
  seaStack: './assets/photos/sea-stack.jpg',
  cliffs: './assets/photos/cliffs.jpg',
  seaCave: './assets/photos/sea-cave.jpg',
  eastIsle: './assets/photos/east-isle.jpg',
  flagSea: './assets/photos/flag-sea.jpg',
  sunrise: './assets/photos/sunrise.jpg',
  sunriseShip: './assets/photos/sunrise-ship.jpg',
  satellite: './assets/photos/satellite.jpg',
  seagull: './assets/photos/seagull.jpg',
  plantSedum: './assets/photos/plant-sedum.jpg',
  plantAster: './assets/photos/plant-aster.jpg',
  sealion: './assets/photos/sealion.jpg',
  oldMap: './assets/photos/old-map.jpg',
  doc1906: './assets/photos/doc-1906.jpg',
  dokdo1981: './assets/photos/dokdo-1981.jpg',
  visitors: './assets/photos/visitors.jpg',
  facilities: './assets/photos/facilities.jpg',
};
